import {
  createSlice,
  createAsyncThunk,
  createSelector,
} from "@reduxjs/toolkit";
import { supabase } from "../utils/supabaseClient";
import { isDemoUserId } from "../utils/demoMode";

const TIMEFRAME_DAYS = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
  all: 3650,
};

export const fetchAnalyticsData = createAsyncThunk(
  "analytics/fetchAnalyticsData",
  async ({ userId, timeframe = "30d" }, { rejectWithValue }) => {
    if (!userId || isDemoUserId(userId)) {
      return { reviewEvents: [], characterEvents: [] };
    }
    try {
      const days = TIMEFRAME_DAYS[timeframe] || 30;
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - days);
      const cutoffIso = cutoff.toISOString();

      const [
        { data: reviewEvents, error: reviewErr },
        { data: characterEvents, error: charErr },
      ] = await Promise.all([
        supabase
          .from("card_review_events")
          .select(
            "card_id, deck_id, study_mode, session_type, rating, reviewed_at",
          )
          .eq("user_id", userId)
          .gte("reviewed_at", cutoffIso),
        supabase
          .from("character_practice_events")
          .select(
            "card_id, character, mistake_count, session_type, practiced_at",
          )
          .eq("user_id", userId)
          .gte("practiced_at", cutoffIso),
      ]);

      if (reviewErr) throw reviewErr;
      if (charErr) throw charErr;

      return {
        reviewEvents: reviewEvents || [],
        characterEvents: characterEvents || [],
      };
    } catch (err) {
      return rejectWithValue(err.message || "Failed to fetch analytics events");
    }
  },
);

const analyticsSlice = createSlice({
  name: "analytics",
  initialState: {
    timeframe: "30d",
    reviewEvents: [],
    characterEvents: [],
    retentionData: [],
    lastFetched: null,
    status: "idle",
    error: null,
  },
  reducers: {
    setTimeframe: (state, action) => {
      state.timeframe = action.payload;
    },
    resetAnalytics: (state) => {
      state.reviewEvents = [];
      state.characterEvents = [];
      state.retentionData = [];
      state.status = "idle";
      state.error = null;
      state.lastFetched = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAnalyticsData.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchAnalyticsData.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.reviewEvents = action.payload.reviewEvents;
        state.characterEvents = action.payload.characterEvents;
        state.lastFetched = new Date().toISOString();
      })
      .addCase(fetchAnalyticsData.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Failed to fetch analytics events";
      });
  },
});

// Primary Redux Actions & Reducer Export
export const { setTimeframe, resetAnalytics } = analyticsSlice.actions;
export default analyticsSlice.reducer;

/* -------------------------------------------
   Exported Redux Selectors
-------------------------------------------- */

export const selectAnalyticsState = (state) => state.analytics || {};
export const selectIsAnalyticsLoading = (state) =>
  state.analytics?.status === "loading";
export const selectAnalyticsError = (state) => state.analytics?.error;

// Compute rating distribution object: { 1: count, 2: count, 3: count, 4: count }
export const selectRatingDistribution = createSelector(
  [(state) => state.analytics?.reviewEvents || []],
  (reviewEvents) => {
    return reviewEvents.reduce(
      (acc, event) => {
        const rating = event.rating;
        if (rating) acc[rating] = (acc[rating] || 0) + 1;
        return acc;
      },
      { 1: 0, 2: 0, 3: 0, 4: 0 },
    );
  },
);

// Compute aggregate summary metrics
export const selectAnalyticsSummary = createSelector(
  [(state) => state.analytics?.reviewEvents || []],
  (reviewEvents) => {
    const totalReviews = reviewEvents.length;
    // Estimated average of 12 seconds spent per review event
    const totalPracticeTimeSeconds = totalReviews * 12;

    return {
      totalReviews,
      totalPracticeTimeSeconds,
    };
  },
);

// Compute character accuracy metrics array
export const selectCharacterAccuracyList = createSelector(
  [(state) => state.analytics?.characterEvents || []],
  (characterEvents) => {
    const charMap = {};

    characterEvents.forEach((event) => {
      const char = event.character;
      if (!char) return;
      if (!charMap[char]) {
        charMap[char] = { totalAttempts: 0, totalMistakes: 0 };
      }
      charMap[char].totalAttempts += 1;
      charMap[char].totalMistakes += event.mistake_count || 0;
    });

    return Object.keys(charMap).map((char) => {
      const { totalAttempts, totalMistakes } = charMap[char];
      const avgMistakes = Number((totalMistakes / totalAttempts).toFixed(2));
      const accuracyPercentage = Math.max(
        0,
        Math.round(((totalAttempts - totalMistakes) / totalAttempts) * 100),
      );

      return {
        character: char,
        avgMistakes,
        accuracyPercentage,
        totalAttempts,
      };
    });
  },
);
