import { supabase } from "./supabaseClient";
import { PROGRESS, TABLES } from "./constants";

const run = async (query) => {
  const { data, error } = await query;
  if (error) throw error;
  return data;
};

/** Hides an official deck from its owner's profile, or shows it again. It stays on the marketplace. */
export async function setOfficialDeckHidden(deckId, hidden) {
  const rows = await run(
    supabase
      .from("decks")
      .update({ hidden_by_owner: hidden })
      .eq("id", deckId)
      .eq("is_official", true)
      .select("id"),
  );
  if (!rows?.length) throw new Error("Deck not found");
}

/** Removes a deck from the user's profile. Throws if it could not be removed. */
export async function removeDeck(deck) {
  // Official decks hold the only copy of the cards every learner uses: hide, never delete
  if (deck.is_official) return setOfficialDeckHidden(deck.id, true);

  // Linked decks: remove only this user's progress, the cards belong to everyone
  const table = (deck.is_linked ? PROGRESS : TABLES)[deck.study_mode ?? "A"];
  await run(supabase.from(table).delete().eq("deck_id", deck.id));
  await run(supabase.from("decks").delete().eq("id", deck.id));
}
