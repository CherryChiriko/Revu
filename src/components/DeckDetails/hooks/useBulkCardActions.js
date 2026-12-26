// src/components/DeckDetails/hooks/useBulkCardActions.js
import { useState } from "react";
import { useDispatch } from "react-redux";
import { supabase } from "../../../utils/supabaseClient";
import { getTodayISO, getUserTimezone } from "../../../utils/dateHelper";
import { fetchDeckCounts } from "../../../slices/deckSlice";
import { fetchDailyActivity } from "../../../slices/activitySlice";
import { canMarkKnown, knownProgress } from "../../../utils/srs";
import { useTranslation } from "react-i18next";
import { scheduleStatus } from "../../../utils/cardUtils";

export const useBulkCardActions = ({
  deckId,
  userId,
  studyMode,
  progressTable,
}) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);

  const cardTable = `cards_${studyMode.toLowerCase()}`;

  // cards: array of full card objects (need their current suspended flag etc.)
  // onUpdate: same callback passed to CardDetails (state.handleCardUpdate)
  const resetMany = async (cards, onUpdate) => {
    if (!userId || !cards?.length) return;
    setIsProcessing(true);
    setError(null);

    try {
      const resetPayloads = cards.map((card) => ({
        user_id: userId,
        deck_id: deckId,
        card_id: card.id || card.card_id,
        ease_factor: 2.5,
        stability: null,
        difficulty: null,
        fsrs_state: null,
        lapses: 0,
        review_interval: 0,
        repetitions: 0,
        due_date: null,
        last_studied: null,
        status: "new",
        suspended: card?.suspended ?? false,
      }));

      const { error: progressError } = await supabase
        .from(progressTable)
        .upsert(resetPayloads, { onConflict: "user_id,card_id" });

      if (progressError) throw progressError;

      // One RPC call covers the whole batch since it recalculates from the deck
      const { error: rpcError } = await supabase.rpc("refresh_deck_counts", {
        p_deck_id: deckId,
        p_user_timezone: getUserTimezone(),
      });

      if (rpcError) throw rpcError;

      // Adjust today's daily stats once for the whole batch
      const userTimezone = getUserTimezone();
      const today = getTodayISO(userTimezone);

      const { data: currentStats } = await supabase
        .from("daily_user_stats")
        .select("cards_learned, cards_reviewed")
        .eq("user_id", userId)
        .eq("date", today)
        .maybeSingle();

      if (currentStats) {
        let learnedDelta = 0;
        let reviewedDelta = 0;

        cards.forEach((card) => {
          const previousStatus = card?.status || "new";
          const isLearned =
            previousStatus === "learned" ||
            (card?.repetitions > 0 &&
              card?.last_studied && // null = marked as known, never studied
              previousStatus === "waiting");
          const isReviewed =
            previousStatus === "review" || previousStatus === "reviewing";
          if (isLearned) learnedDelta += 1;
          if (isReviewed) reviewedDelta += 1;
        });

        if (learnedDelta > 0 || reviewedDelta > 0) {
          await supabase
            .from("daily_user_stats")
            .update({
              cards_learned: Math.max(
                0,
                currentStats.cards_learned - learnedDelta,
              ),
              cards_reviewed: Math.max(
                0,
                currentStats.cards_reviewed - reviewedDelta,
              ),
            })
            .eq("user_id", userId)
            .eq("date", today);
        }
      }

      dispatch(fetchDeckCounts({ user_id: userId }));
      dispatch(fetchDailyActivity({ user_id: userId }));

      // Sync local list state, one call per card (same shape CardDetails already uses)
      for (const card of cards) {
        const targetId = card.id || card.card_id;
        await onUpdate?.({
          ...card,
          ...resetPayloads.find((p) => p.card_id === targetId),
          id: targetId,
          card_id: targetId,
        });
      }
    } catch (err) {
      console.error("Bulk reset failed:", err);
      setError(t("deckDetails.bulkResetFailed"));
    } finally {
      setIsProcessing(false);
    }
  };

  // "I already know this": gives cards a head start (see knownProgress). Paused and solid
  // ones are skipped.
  // Resolves to true when saved.
  const markKnownMany = async (cards, onUpdate) => {
    const eligible = (cards ?? []).filter(canMarkKnown);
    if (!userId || !eligible.length) return false;
    setIsProcessing(true);
    setError(null);

    try {
      const updates = eligible.map((card) => ({
        user_id: userId,
        deck_id: deckId,
        card_id: card.id || card.card_id,
        suspended: false,
        ...knownProgress(card),
      }));

      // Deck counts are refreshed by the progress table's trigger
      const { error: progressError } = await supabase
        .from(progressTable)
        .upsert(updates, { onConflict: "user_id,card_id" });

      if (progressError) throw progressError;

      for (const [i, card] of eligible.entries()) {
        await onUpdate?.({ ...card, ...updates[i], id: updates[i].card_id });
      }
      return true;
    } catch (err) {
      console.error("Mark as known failed:", err);
      setError(t("deckDetails.markKnownFailed"));
      return false;
    } finally {
      setIsProcessing(false);
    }
  };

  // Same payload as the single-card toggle in useCardDetails. Resolves to true when saved.
  const suspendMany = async (cards, onUpdate, suspended) => {
    if (!userId || !cards?.length) return false;
    setIsProcessing(true);
    setError(null);

    try {
      const updates = cards.map((card) => ({
        user_id: userId,
        deck_id: deckId,
        card_id: card.id || card.card_id,
        ease_factor: card.ease_factor ?? 2.5,
        review_interval: card.review_interval ?? 0,
        repetitions: card.repetitions ?? 0,
        due_date: card.due_date ?? null,
        last_studied: card.last_studied ?? null,
        status: scheduleStatus(card),
        suspended,
      }));

      const { error: progressError } = await supabase
        .from(progressTable)
        .upsert(updates, { onConflict: "user_id,card_id" });

      if (progressError) throw progressError;

      for (const [i, card] of cards.entries()) {
        await onUpdate?.({ ...card, ...updates[i], id: updates[i].card_id });
      }
      return true;
    } catch (err) {
      console.error("Bulk pause failed:", err);
      setError(t("deckDetails.bulkPauseFailed"));
      return false;
    } finally {
      setIsProcessing(false);
    }
  };

  const deleteMany = async (cards, onUpdate) => {
    if (!userId || !cards?.length) return;
    setIsProcessing(true);
    setError(null);

    try {
      const ids = cards.map((card) => card.id || card.card_id);

      const { error: progressDeleteError } = await supabase
        .from(progressTable)
        .delete()
        .in("card_id", ids)
        .eq("user_id", userId);

      if (progressDeleteError) throw progressDeleteError;

      const { error: cardDeleteError } = await supabase
        .from(cardTable)
        .delete()
        .in("id", ids);

      if (cardDeleteError) throw cardDeleteError;

      for (const id of ids) {
        await onUpdate?.({ id, card_id: id, isDeleted: true });
      }
    } catch (err) {
      console.error("Bulk delete failed:", err);
      setError(t("deckDetails.bulkDeleteFailed"));
    } finally {
      setIsProcessing(false);
    }
  };

  return { resetMany, deleteMany, markKnownMany, suspendMany, isProcessing, error };
};
