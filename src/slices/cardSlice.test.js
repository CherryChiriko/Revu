import { configureStore } from "@reduxjs/toolkit";
import cards, { fetchCards } from "./cardSlice";
import { supabase } from "../utils/supabaseClient";

jest.mock("../utils/supabaseClient", () => ({ supabase: { from: jest.fn() } }));

test("a learner's own edits show on top of the official card", async () => {
  const rows = [
    { id: "1", front: "a", back: "old", progress: [{ status: "new", card_edits: { back: "mine" } }] },
    { id: "2", front: "b", back: "same", progress: [{ status: "new", card_edits: null }] },
  ];
  const query = { then: (done) => done({ data: rows, error: null }) };
  for (const m of ["select", "eq", "order", "not", "range"]) query[m] = () => query;
  supabase.from.mockReturnValue(query);
  const store = configureStore({
    reducer: { cards, decks: () => ({ decks: [{ deck_id: "d", is_linked: true }] }) },
  });
  await store.dispatch(fetchCards({ deck_id: "d", study_mode: "A", user_id: "u", sessionMode: "learn" }));
  expect(store.getState().cards.cards.map((c) => c.back)).toEqual(["mine", "same"]);
});
