import { getDeckAction } from "./publicDecks";

const official = { id: "o", is_official: true, cards_count: 500 };
const community = { id: "c", is_official: false, cards_count: 50 };

test("a deck the user doesn't have can be added", () => {
  expect(getDeckAction(official, [])).toEqual({ type: "add", to: "/import/deck/o" });
});

test("the user's own or already imported deck opens", () => {
  expect(getDeckAction(community, [{ id: "c" }]).to).toBe("/decks/c");
  expect(getDeckAction(community, [{ id: "x", source_deck_id: "c", cards_count: 50 }])).toEqual({
    type: "open",
    to: "/decks/x",
  });
});

test("a partly unlocked official deck offers the rest", () => {
  const link = { id: "x", source_deck_id: "o", is_linked: true };
  expect(getDeckAction(official, [{ ...link, cards_count: 200 }]).type).toBe("addMore");
  expect(getDeckAction(official, [{ ...link, cards_count: 500 }]).type).toBe("open");
});

test("a partly imported community deck offers the rest", () => {
  const copy = { id: "x", source_deck_id: "c", cards_count: 20 };
  expect(getDeckAction(community, [copy])).toEqual({ type: "addMore", to: "/import/deck/c" });
});

test("an editable copy of an official deck doesn't count as having it", () => {
  expect(getDeckAction(official, [{ id: "x", source_deck_id: "o", is_linked: false }]).type).toBe("add");
});
