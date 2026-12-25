import {
  createSlice,
  createAsyncThunk,
  createSelector,
} from "@reduxjs/toolkit";
import { supabase } from "../utils/supabaseClient";
import { isDemoUserId } from "../utils/demoMode";
import { addDaysToDateKey, getLocalDateKey } from "../utils/dateHelper";
import { selectDecks } from "./deckSlice";
import { clearUser } from "./userSlice";

// Days per range → days per point of the recall trend. Events are purged after 90 days.
const TREND_STEP = { 7: 1, 30: 3, 90: 10 };
export const RANGES = Object.keys(TREND_STEP).map(Number);

// A deck is ranked only from this many review answers.
export const MIN_DECK_REVIEWS = 10;

const PAGE_SIZE = 1000; // PostgREST returns at most 1000 rows per request
const DAY_MS = 24 * 60 * 60 * 1000;

const fetchAllRows = async (buildQuery) => {
  const rows = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await buildQuery().range(
      from,
      from + PAGE_SIZE - 1,
    );
    if (error) throw error;
    rows.push(...data);
    if (data.length < PAGE_SIZE) return rows;
  }
};

export const fetchAnalyticsData = createAsyncThunk(
  "analytics/fetchAnalyticsData",
  async ({ userId, days, withCharacters }, { rejectWithValue }) => {
    // Local midnight, so the range covers `days` whole days including today
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - (days - 1));
    const since = start.toISOString();

    if (isDemoUserId(userId)) {
      return { since, reviewEvents: [], characterEvents: [] };
    }
    try {
      const [reviewEvents, characterEvents] = await Promise.all([
        fetchAllRows(() =>
          supabase
            .from("card_review_events")
            .select("deck_id, rating, reviewed_at")
            .eq("user_id", userId)
            // Weak, text, quiz and freehand sessions are logged as "review" too.
            // "learn" is a first contact with the card, so it says nothing about recall.
            .eq("session_type", "review")
            .gte("reviewed_at", since)
            .order("id"),
        ),
        withCharacters
          ? fetchAllRows(() =>
              supabase
                .from("character_practice_events")
                .select("character, mistake_count")
                .eq("user_id", userId)
                .gte("practiced_at", since)
                .order("id"),
            )
          : [],
      ]);
      return { since, reviewEvents, characterEvents };
    } catch (err) {
      return rejectWithValue(err.message || "Failed to fetch analytics events");
    }
  },
);

const initialState = {
  days: 30,
  since: null,
  reviewEvents: [],
  characterEvents: [],
  status: "idle",
  error: null,
  requestId: null,
};

const analyticsSlice = createSlice({
  name: "analytics",
  initialState,
  reducers: {
    setDays: (state, action) => {
      state.days = action.payload;
      state.status = "loading"; // hides the previous range until the new one arrives
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(clearUser, () => initialState)
      .addCase(fetchAnalyticsData.pending, (state, action) => {
        state.status = "loading";
        state.error = null;
        state.requestId = action.meta.requestId;
      })
      // Only the latest request counts: a slower, older one must not overwrite it.
      .addCase(fetchAnalyticsData.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.status = "succeeded";
        Object.assign(state, action.payload);
      })
      .addCase(fetchAnalyticsData.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.status = "failed";
        state.error = action.payload || "Failed to fetch analytics events";
      });
  },
});

export const { setDays } = analyticsSlice.actions;
export default analyticsSlice.reducer;

/* -------------------------------------------
   Exported Redux Selectors
-------------------------------------------- */

export const selectAnalyticsState = (state) => state.analytics;
const selectReviewEvents = (state) => state.analytics.reviewEvents;

const addAnswer = (tally, event) => {
  tally.total += 1;
  if (Number(event.rating) > 1) tally.recalled += 1;
};

const recallRate = ({ total, recalled }) => (total ? recalled / total : null);

// Review answers: how many, share not rated Again, and count per rating (1 = again … 4 = easy)
export const selectRecallSummary = createSelector(
  [selectReviewEvents],
  (reviewEvents) => {
    const tally = { total: 0, recalled: 0 };
    const ratings = { 1: 0, 2: 0, 3: 0, 4: 0 };
    reviewEvents.forEach((event) => {
      addAnswer(tally, event);
      ratings[Number(event.rating)] += 1;
    });
    return { total: tally.total, recallRate: recallRate(tally), ratings };
  },
);

export const selectRecallTrend = createSelector(
  [
    selectReviewEvents,
    (state) => state.analytics.since,
    (state) => state.analytics.days,
  ],
  (reviewEvents, since, days) => {
    if (!since) return [];
    const step = TREND_STEP[days];
    const start = new Date(since);
    const startKey = getLocalDateKey(start);
    const points = Array.from({ length: days / step }, (_, i) => ({
      from: addDaysToDateKey(startKey, i * step),
      to: addDaysToDateKey(startKey, (i + 1) * step - 1),
      total: 0,
      recalled: 0,
    }));
    reviewEvents.forEach((event) => {
      const midnight = new Date(event.reviewed_at).setHours(0, 0, 0, 0);
      // round, because a day is 23 or 25 hours long when the clocks change
      const day = Math.round((midnight - start) / DAY_MS);
      const point = points[Math.floor(day / step)];
      if (point) addAnswer(point, event);
    });
    return points.map((point) => ({ ...point, recallRate: recallRate(point) }));
  },
);

export const selectWeakestDecks = createSelector(
  [selectReviewEvents, selectDecks],
  (reviewEvents, decks) => {
    const tallies = {};
    reviewEvents.forEach((event) => {
      tallies[event.deck_id] ??= { total: 0, recalled: 0 };
      addAnswer(tallies[event.deck_id], event);
    });
    return decks
      .filter((deck) => tallies[deck.deck_id]?.total >= MIN_DECK_REVIEWS)
      .map((deck) => ({
        id: deck.deck_id,
        name: deck.name,
        total: tallies[deck.deck_id].total,
        recallRate: recallRate(tallies[deck.deck_id]),
      }))
      .sort((a, b) => a.recallRate - b.recallRate)
      .slice(0, 5);
  },
);

// Characters with the most mistakes. accuracy = share of attempts written without any mistake.
export const selectTroubleCharacters = createSelector(
  [(state) => state.analytics.characterEvents],
  (characterEvents) => {
    const tallies = {};
    characterEvents.forEach(({ character, mistake_count }) => {
      const mistakes = Number(mistake_count);
      tallies[character] ??= { attempts: 0, mistakes: 0, clean: 0 };
      tallies[character].attempts += 1;
      tallies[character].mistakes += mistakes;
      if (mistakes === 0) tallies[character].clean += 1;
    });
    return Object.entries(tallies)
      .map(([character, { attempts, mistakes, clean }]) => ({
        character,
        avgMistakes: mistakes / attempts,
        accuracy: clean / attempts,
      }))
      .filter((char) => char.avgMistakes > 0.5)
      .sort((a, b) => b.avgMistakes - a.avgMistakes)
      .slice(0, 5);
  },
);
