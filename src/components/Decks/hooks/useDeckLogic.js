import { useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchDecks, setActiveDeck } from "../../../slices/deckSlice";
import { selectDeckStreakById } from "../../../slices/streakSlice";
import { supabase } from "../../../utils/supabaseClient";
import { ANSWER_SESSION_MODES, PROGRESS, TABLES } from "../../../utils/constants";
import { useTranslation } from "react-i18next";

const DEFAULT_COUNTS = {
  new: 0,
  due: 0,
  mastered: 0,
  waiting: 0,
  suspended: 0,
};

export default function useDeckLogic(id, cards_count, { toast, activeTheme }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [pendingDeleteDeck, setPendingDeleteDeck] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const counts = useSelector(
    (state) => state.decks.deckCounts[id] ?? DEFAULT_COUNTS,
  );

  const streakData = useSelector(selectDeckStreakById(id));
  const { streak, maxStreak, isStreakActive, streakState } = streakData || {
    streak: 0,
    maxStreak: 0,
    isStreakActive: false,
    streakState: "inactive",
  };

  const showLearn = counts.new > 0;
  const showReview = counts.due > 0;

  const handleCardClick = useCallback(() => {
    if (!isEditing) navigate(`/decks/${id}`);
  }, [isEditing, id, navigate]);

  const deleteDeck = useCallback(
    async (deckData) => {
      try {
        if (!deckData || !deckData.study_mode) {
          throw new Error(t("decks.delete.invalid"));
        }
        // Shared decks: remove only this user's progress, the cards belong to everyone
        const table = deckData.is_linked
          ? PROGRESS[deckData.study_mode]
          : TABLES[deckData.study_mode];
        const { error: cardsError } = await supabase
          .from(table)
          .delete()
          .eq("deck_id", id);
        if (cardsError) throw cardsError;
        const { error: decksError } = await supabase
          .from("decks")
          .delete()
          .eq("id", id);
        if (decksError) throw decksError;
        setPendingDeleteDeck(null);
        await dispatch(fetchDecks());
        toast?.current?.show({
          severity: "success",
          summary: t("decks.delete.deleted"),
          detail: t("decks.delete.removed", { name: deckData?.name || t("decks.delete.fallbackName") }),
          life: 3000,
        });
      } catch (err) {
        console.error("Delete failed", err);
        setPendingDeleteDeck(null);
        toast?.current?.show({
          severity: "error",
          summary: t("decks.delete.failed"),
          detail: err.message || t("decks.delete.failedDetail"),
          life: 4000,
        });
      }
    },
    [dispatch, id, toast, t],
  );

  const handleAction = useCallback(
    (e, type, deckData = null) => {
      if (e && e.stopPropagation) e.stopPropagation();
      dispatch(setActiveDeck(id));

      if (
        ["learn", "review", "weak", ...ANSWER_SESSION_MODES].includes(type)
      ) {
        navigate(`/study?mode=${type}`);
        return;
      }

      if (type === "edit") {
        setIsEditing(true);
        return;
      }

      if (type === "delete") {
        if (!deckData) return;
        setPendingDeleteDeck(deckData);
      }
    },
    [dispatch, id, navigate],
  );

  return useMemo(
    () => ({
      showLearn,
      showReview,
      counts,
      cards_count,
      handleCardClick,
      handleAction,
      streak,
      maxStreak,
      isStreakActive,
      streakState,
      pendingDeleteDeck,
      onConfirmDelete: () => deleteDeck(pendingDeleteDeck),
      onCancelDelete: () => setPendingDeleteDeck(null),
      isEditing,
      setIsEditing,
      dispatch,
    }),
    [
      showLearn,
      showReview,
      counts,
      cards_count,
      handleCardClick,
      handleAction,
      streak,
      maxStreak,
      isStreakActive,
      streakState,
      pendingDeleteDeck,
      deleteDeck,
      isEditing,
      dispatch,
    ],
  );
}
