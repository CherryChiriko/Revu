import React from "react";
import { createRoot } from "react-dom/client";
import { act } from "react-dom/test-utils";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";
import useStudySession from "./useStudySession";
import { canUseFreeWeak } from "../../../utils/weakTaster";

jest.mock("../../../utils/supabaseClient", () => ({ supabase: {} }));

// 12 hard, already studied cards for a demo user, so nothing is sent to a server.
const mockUser = "demo-user";
jest.mock("../../../utils/demoMode", () => ({
  ...jest.requireActual("../../../utils/demoMode"),
  isDemoUserId: () => true,
  demoCards: Array.from({ length: 12 }, (_, i) => ({
    id: `c${i}`, card_id: `c${i}`, deck_id: "d", user_id: "demo-user",
    front: "f", back: "b", status: "waiting", repetitions: 2,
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
