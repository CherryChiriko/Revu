/**
 * What a user can do with a marketplace deck, given the decks they already have.
 * An official deck counts as added only through its
 * linked deck, because an editable copy of it also carries source_deck_id.
 */
export function getDeckAction(deck, myDecks) {
  const mine = myDecks.find(
    (d) =>
      d.id === deck.id ||
      (d.source_deck_id === deck.id && (!deck.is_official || d.is_linked)),
  );
  const importPath = `/import/deck/${deck.id}`;
  if (!mine) return { type: "add", to: importPath };
  // shortcut: compares counts, so cards added to or deleted from a copy skew it; the import page
  // checks card by card
  if (mine.id !== deck.id && (mine.cards_count ?? 0) < (deck.cards_count ?? 0)) {
    return { type: "addMore", to: importPath };
  }
  return { type: "open", to: `/decks/${mine.id}` };
}
