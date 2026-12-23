/**
 * What a user can do with a marketplace deck, given the decks they already have.
 * Same matching rules as ImportPublicDeck.jsx: an official deck counts as added only through its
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
  if (mine.is_linked && (mine.cards_count ?? 0) < (deck.cards_count ?? 0)) {
    return { type: "addMore", to: importPath };
  }
  return { type: "open", to: `/decks/${mine.id}` };
}
