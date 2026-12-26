import { useDispatch, useSelector } from "react-redux";
import { supabase } from "../utils/supabaseClient";
import { isDemoUserId } from "../utils/demoMode";
import { updateDeckLocally } from "../slices/deckSlice";
import { selectSettings } from "../slices/settingsSlice";
import { selectUserProfile } from "../slices/userSlice";

// Whether cards of this deck speak on their own. deck.auto_play_audio is the
// deck's exception; null or missing follows the general setting.
export function useDeckAutoPlay(deck) {
  const dispatch = useDispatch();
  const { autoPlayAudio } = useSelector(selectSettings);
  const userId = useSelector(selectUserProfile)?.id;
  const autoPlay = deck?.auto_play_audio ?? autoPlayAudio;

  const toggleAutoPlay = async () => {
    if (!deck) return;
    const next = !autoPlay;
    // Back to the general setting: no exception to keep
    const auto_play_audio = next === autoPlayAudio ? null : next;
    dispatch(updateDeckLocally({ id: deck.id, auto_play_audio }));
    if (isDemoUserId(userId)) return;
    const { error } = await supabase
      .from("decks")
      .update({ auto_play_audio })
      .eq("id", deck.id);
    // Not undone on failure: a muted deck must not start talking again
    if (error) console.error("Saving deck audio setting failed", error);
  };

  return [autoPlay, toggleAutoPlay];
}
