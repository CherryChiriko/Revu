import { removeDeck, setOfficialDeckHidden } from "./removeDeck";
import { supabase } from "./supabaseClient";

jest.mock("./supabaseClient", () => ({ supabase: { from: jest.fn() } }));

let calls;
let result;
beforeEach(() => {
  calls = [];
  result = { data: [{ id: "d1" }], error: null };
  supabase.from.mockImplementation((table) => {
    const query = {
      update: (values) => (calls.push(["update", table, values]), query),
      delete: () => (calls.push(["delete", table]), query),
      eq: () => query,
      select: () => query,
      then: (resolve) => resolve(result),
    };
    return query;
  });
});

test("an official deck is hidden, nothing is deleted", async () => {
  await removeDeck({ id: "d1", study_mode: "C", is_official: true });
  expect(calls).toEqual([["update", "decks", { hidden_by_owner: true }]]);
});

test("a linked deck loses only the user's progress", async () => {
  await removeDeck({ id: "d1", study_mode: "C", is_linked: true });
  expect(calls).toEqual([["delete", "card_c_progress"], ["delete", "decks"]]);
});

test("a normal deck is deleted with its cards", async () => {
  await removeDeck({ id: "d1", study_mode: "A" });
  expect(calls).toEqual([["delete", "cards_a"], ["delete", "decks"]]);
});

test("failures are reported, and stop before the deck itself is deleted", async () => {
  result = { data: null, error: new Error("refused") };
  await expect(removeDeck({ id: "d1", study_mode: "A" })).rejects.toThrow("refused");
  expect(calls).toEqual([["delete", "cards_a"]]);
  result = { data: [], error: null };
  await expect(setOfficialDeckHidden("d1", false)).rejects.toThrow("Deck not found");
});
