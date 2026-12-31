import React from "react";
import { createRoot } from "react-dom/client";
import { act } from "react-dom/test-utils";
import { Provider, useSelector } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";
import useStudySession from "./useStudySession";
import { selectActiveDeck } from "../../../slices/deckSlice";
import {
  logStudySession,
  selectHasPracticedCharacterToday,
  selectTodayActivity,
} from "../../../slices/activitySlice";
import { supabase } from "../../../utils/supabaseClient";
import { canUseFreeWeak } from "../../../utils/weakTaster";

jest.mock("../../../utils/supabaseClient", () => ({
  supabase: { rpc: jest.fn(), from: jest.fn() },
}));

// 12 hard, already studied cards (deck "d") and 7 new ones (deck "n") for a demo user, so nothing is sent to a server.
const mockUser = "demo-user";
let mockIsDemo = true;
jest.mock("../../../utils/demoMode", () => ({
  ...jest.requireActual("../../../utils/demoMode"),
  isDemoUserId: () => mockIsDemo,
  demoCards: Array.from({ length: 19 }, (_, i) => ({
    id: `c${i}`, card_id: `c${i}`, deck_id: i < 12 ? "d" : "n",
    user_id: "demo-user", front: "f", back: "b",
    status: i < 12 ? "waiting" : "new", repetitions: i < 12 ? 2 : 0,
    review_interval: 1, ease_factor: 1.3, suspended: false,
  })),
}));

global.IS_REACT_ACT_ENVIRONMENT = true;

test("free Weak Cards session: 10 cards at most, used up only when finished", async () => {
  localStorage.clear();
  const store = configureStore({
    reducer: {
      users: require("../../../slices/userSlice").default,
      cards: require("../../../slices/cardSlice").default,
      decks: require("../../../slices/deckSlice").default,
      settings: () => ({ reviewLimit: 30, learnLimit: 5 }),
    },
    middleware: (d) => d({ serializableCheck: false, immutableCheck: false }),
  });
  let session;
  const deck = { id: "d", study_mode: "A" };
  const Probe = () => {
    session = useStudySession({ deck, navMode: "weak", userId: mockUser });
    return null;
  };
  const root = createRoot(document.createElement("div"));
  await act(async () =>
    root.render(
      <Provider store={store}>
        <MemoryRouter><Probe /></MemoryRouter>
      </Provider>,
    ),
  );
  expect(session.cards).toHaveLength(10);
  expect(canUseFreeWeak(mockUser)).toBe(true);
  for (let i = 0; i < 10; i++) await act(async () => session.handleRate("good"));
  expect(session.sessionFinished).toBe(true);
  expect(canUseFreeWeak(mockUser)).toBe(false);
  await act(async () => root.unmount());
});

test("finishing character learn sets the daily limit and counts the session once", async () => {
  const deck = { id: "n", deck_id: "n", study_mode: "C" };
  const store = configureStore({
    reducer: {
      users: require("../../../slices/userSlice").default,
      cards: require("../../../slices/cardSlice").default,
      decks: require("../../../slices/deckSlice").default,
      activity: require("../../../slices/activitySlice").default,
      settings: () => ({ reviewLimit: 30, learnLimit: 5 }),
    },
    preloadedState: {
      decks: { decks: [deck], deckCounts: {}, activeDeckId: "n" },
    },
    middleware: (d) => d({ serializableCheck: false, immutableCheck: false }),
  });
  store.dispatch(logStudySession({ cardsReviewed: 3 }));
  let session;
  const Probe = () => {
    // From the store, because saving a session replaces the deck object.
    const activeDeck = useSelector(selectActiveDeck);
    session = useStudySession({
      deck: activeDeck,
      navMode: "learn",
      userId: mockUser,
    });
    return null;
  };
  const root = createRoot(document.createElement("div"));
  await act(async () =>
    root.render(
      <Provider store={store}>
        <MemoryRouter><Probe /></MemoryRouter>
      </Provider>,
    ),
  );
  expect(session.cards).toHaveLength(5);
  expect(selectHasPracticedCharacterToday(store.getState())).toBe(false);
  while (!session.sessionFinished) {
    await act(async () =>
      session.currentPhase.allowRating
        ? session.handleRate("good")
        : session.handlePassComplete(),
    );
  }
  expect(selectHasPracticedCharacterToday(store.getState())).toBe(true);
  expect(selectTodayActivity(store.getState()).cardsStudied).toBe(8);
  await act(async () => root.unmount());
});

test("review events carry an integer rating, and a failed log does not stop the save", async () => {
  localStorage.clear();
  const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});
  supabase.rpc.mockImplementation(async (name) => ({
    error: name.startsWith("log_") ? new Error("rejected") : null,
  }));
  const deck = { id: "d", deck_id: "d", study_mode: "C" };
  const store = configureStore({
    reducer: {
      users: require("../../../slices/userSlice").default,
      cards: require("../../../slices/cardSlice").default,
      decks: require("../../../slices/deckSlice").default,
      activity: require("../../../slices/activitySlice").default,
      settings: () => ({ reviewLimit: 4, learnLimit: 5 }),
    },
    middleware: (d) => d({ serializableCheck: false, immutableCheck: false }),
  });
  let session;
  const Probe = () => {
    session = useStudySession({ deck, navMode: "weak", userId: mockUser });
    return null;
  };
  const root = createRoot(document.createElement("div"));
  await act(async () =>
    root.render(
      <Provider store={store}>
        <MemoryRouter><Probe /></MemoryRouter>
      </Provider>,
    ),
  );
  expect(session.cards).toHaveLength(4);
  // Cards are loaded from the demo data; from here on the hook sees a real user.
  mockIsDemo = false;
  supabase.from.mockReturnValue({ upsert: async () => ({ error: null }) });
  await act(async () => session.handleCharacterComplete("难", 2));
  for (const rating of ["again", "hard", "good", "easy"]) {
    await act(async () => session.handleRate(rating));
  }
  mockIsDemo = true;

  const calls = Object.fromEntries(supabase.rpc.mock.calls);
  expect(calls.log_card_review_events.p_events.map((e) => e.rating)).toEqual([1, 2, 3, 4]);
  expect(calls.log_character_practice_events.p_events).toMatchObject([
    { character: "难", mistake_count: 2, session_type: "review" },
  ]);
  expect(calls).toHaveProperty("update_streaks_after_session");
  expect(consoleError).toHaveBeenCalledWith(
    "Failed to batch log card review events:",
    expect.any(Error),
  );
  consoleError.mockRestore();
  await act(async () => root.unmount());
});

// Without act(), React applies updates in the same order as in a browser: the store
// changes made while saving re-render before the cleared session updates do.
test("finishing a demo session saves it once", async () => {
  const deck = { id: "n", deck_id: "n", study_mode: "A" };
  let saves = 0;
  const countSaves = () => (next) => (action) => {
    if (action.type === logStudySession.type && ++saves > 20)
      throw new Error("Session is saved over and over");
    return next(action);
  };
  const store = configureStore({
    reducer: {
      users: require("../../../slices/userSlice").default,
      cards: require("../../../slices/cardSlice").default,
      decks: require("../../../slices/deckSlice").default,
      activity: require("../../../slices/activitySlice").default,
      settings: () => ({ reviewLimit: 30, learnLimit: 1 }),
    },
    preloadedState: {
      decks: { decks: [deck], deckCounts: {}, activeDeckId: "n" },
    },
    middleware: (d) =>
      d({ serializableCheck: false, immutableCheck: false }).concat(countSaves),
  });
  let session;
  const Probe = () => {
    const activeDeck = useSelector(selectActiveDeck);
    session = useStudySession({
      deck: activeDeck,
      navMode: "learn",
      userId: mockUser,
    });
    useSelector(selectTodayActivity); // the summary screen shows today's total
    const answer = () =>
      session.currentPhase.allowRating
        ? session.handleRate("good")
        : session.handlePassComplete();
    return <button onClick={answer} />;
  };
  const settle = () => new Promise((resolve) => setTimeout(resolve, 50));
  jest.spyOn(console, "error").mockImplementation(() => {});
  global.IS_REACT_ACT_ENVIRONMENT = false;
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  try {
    root.render(
      <Provider store={store}>
        <MemoryRouter><Probe /></MemoryRouter>
      </Provider>,
    );
    await settle();
    for (let i = 0; i < 5 && !session.sessionFinished; i++) {
      container.querySelector("button").click();
      await settle();
    }
    expect(session.sessionFinished).toBe(true);
    expect(saves).toBe(1);
  } finally {
    root.unmount();
    container.remove();
    global.IS_REACT_ACT_ENVIRONMENT = true;
    console.error.mockRestore();
  }
});
