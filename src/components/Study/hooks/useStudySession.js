import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { createSelector } from "@reduxjs/toolkit";
import {
  selectCards,
  selectCardsStatus,
  fetchCards,
} from "../../../slices/cardSlice";
import { fetchDeckCounts, updateDeckLocally } from "../../../slices/deckSlice";
import {
  logStudySession,
  fetchDailyActivity,
} from "../../../slices/activitySlice";
import { updateProgress } from "../../../slices/progressSlice";
import { fetchDailyStreakStats } from "../../../slices/streakSlice";
import {
  selectReviewLimit,
  selectLearnLimit,
} from "../../../slices/settingsSlice";
import {
  computeReview,
  cardDifficulty,
  WEAK_DIFFICULTY_THRESHOLD,
} from "../../../utils/srs";
import { getMasteryStage } from "../../../utils/cardMastery";
import { getReviewXP } from "../../../utils/xp";
import { supabase } from "../../../utils/supabaseClient";
import { getTodayISO, getUserTimezone } from "../../../utils/dateHelper";
import { PHASES, ANSWER_SESSION_MODES } from "../../../utils/constants";
import { fetchUserProfile, selectIsProUser } from "../../../slices/userSlice";
import { isDemoUserId } from "../../../utils/demoMode";
import { TIER_LIMITS } from "../../../utils/tierLimits";
import { canUseFreeWeak, markFreeWeakUsed } from "../../../utils/weakTaster";

// Ratings as stored in card_review_events (INT column)
const RATING_VALUE = { again: 1, hard: 2, good: 3, easy: 4 };

const REVIEW_PHASE = [{ displayState: "quiz", allowRating: true }];

const shuffleArray = (array) => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

// "Weak cards" session (free: a short one per week, Pro: unlimited): studied, unsuspended cards with the highest FSRS difficulty, weakest first.
export const selectWeakCards = (cards) =>
  cards
    .filter(
      (c) =>
        c.repetitions > 0 &&
        !c.suspended &&
        cardDifficulty(c) >= WEAK_DIFFICULTY_THRESHOLD,
    )
    .sort((a, b) => cardDifficulty(b) - cardDifficulty(a));

const selectFilteredCardsForDeck = createSelector(
  [selectCards, (_, deckId) => deckId, (_, __, sessionMode) => sessionMode],
  (allCards, deckId, sessionMode) => {
    const deckCards = allCards.filter((c) => c.deck_id === deckId);
    if (sessionMode === "weak") return selectWeakCards(deckCards);
    if (sessionMode === "learn") {
      return deckCards.filter(
        (c) => c.repetitions === 0 || c.status === "new" || !c.last_reviewed,
      );
    }
    return deckCards.filter(
      (c) => c.status === "waiting" || (c.repetitions && c.repetitions > 0),
    );
  },
);

export default function useStudySession({ deck, navMode, userId }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const isPro = useSelector(selectIsProUser);
  // Read once per user, so finishing the free session does not switch modes on the summary screen.
  const hasFreeWeak = useMemo(() => canUseFreeWeak(userId), [userId]);
  const isWeakMode = navMode === "weak" && (isPro || hasFreeWeak);
  // weak sessions behave like reviews (quiz phase, logged as review)
  // freehand / text / quiz sessions are reviews answered a different way
  const isReviewMode =
    navMode === "review" ||
    isWeakMode ||
    ANSWER_SESSION_MODES.includes(navMode);
  const sessionMode = isReviewMode ? "review" : "learn";

  const [startIndex, setStartIndex] = useState(0);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [cardIndex, setCardIndex] = useState(0);
  const [sessionFinished, setSessionFinished] = useState(false);
  const [sessionUpdates, setSessionUpdates] = useState([]);
  const [shuffledPhaseCards, setShuffledPhaseCards] = useState([]);

  // Analytics Event Queues
  const reviewEventsRef = useRef([]);
  const characterEventsRef = useRef([]);

  const sessionStartedAtRef = useRef(Date.now());
  const userIdRef = useRef(userId || null);
  const fetchedKeyRef = useRef(null);
  const savedUpdatesRef = useRef(null); // the sessionUpdates array already sent to be saved

  const reviewLimit = useSelector(selectReviewLimit);
  const learnLimit = useSelector(selectLearnLimit);

  const isCharacterPractice = deck?.study_mode === "C";
  const isCharacterLearn = isCharacterPractice && !isReviewMode;

  const chunkSize = isReviewMode ? reviewLimit : learnLimit;
  const effectiveChunkSize =
    isCharacterLearn && !isPro
      ? Math.min(chunkSize, TIER_LIMITS.FREE.MAX_CHARACTER_PRACTICE_CARDS)
      : isWeakMode && !isPro
      ? Math.min(chunkSize, TIER_LIMITS.FREE.MAX_WEAK_CARDS)
      : chunkSize;

  useEffect(() => {
    if (userId) userIdRef.current = userId;
  }, [userId]);

  useEffect(() => {
    if (!deck?.id || !userId) return;

    const fetchKey = `${deck.id}:${navMode}`;
    if (fetchedKeyRef.current === fetchKey) return;
    fetchedKeyRef.current = fetchKey;

    dispatch(
      fetchCards({
        deck_id: deck.id,
        study_mode: deck.study_mode,
        user_id: userId,
        // weak: load every card (not just due ones); page null skips pagination
        sessionMode: isWeakMode ? undefined : sessionMode,
        page: isWeakMode ? null : 0,
      }),
    );
  }, [deck?.id, sessionMode, isWeakMode, navMode, userId, dispatch]);

  const allFilteredCards = useSelector((state) =>
    selectFilteredCardsForDeck(
      state,
      deck?.id || -1,
      isWeakMode ? "weak" : sessionMode,
    ),
  );
  const cardsStatus = useSelector(selectCardsStatus);

  useEffect(() => {
    if (allFilteredCards[0]?.user_id) {
      userIdRef.current = allFilteredCards[0].user_id;
    }
  }, [allFilteredCards]);

  const rawCards = useMemo(() => {
    return allFilteredCards.slice(startIndex, startIndex + effectiveChunkSize);
  }, [allFilteredCards, startIndex, effectiveChunkSize]);

  useEffect(() => {
    if (rawCards.length > 0) {
      setShuffledPhaseCards(shuffleArray(rawCards));
    } else {
      setShuffledPhaseCards([]);
    }
  }, [phaseIndex, rawCards]);

  const limit = shuffledPhaseCards.length;
  const status = cardsStatus === "idle" ? "loading" : cardsStatus;

  const phases = useMemo(
    () => (isReviewMode ? REVIEW_PHASE : PHASES[deck?.study_mode] ?? PHASES.A),
    [isReviewMode, deck?.study_mode],
  );

  const totalPhases = phases.length;
  const currentPhase = useMemo(() => phases[phaseIndex], [phases, phaseIndex]);
  const currentCard = shuffledPhaseCards[cardIndex];

  const totalSteps = totalPhases * limit || 1;
  const currentStep = phaseIndex * limit + cardIndex;
  const progressPercentage = (currentStep / totalSteps) * 100;

  // Track per-character attempt events during character practice sessions
  const handleCharacterComplete = useCallback(
    (character, mistakes) => {
      const resolvedUserId = userIdRef.current;
      if (!isCharacterPractice || !currentCard || !resolvedUserId) return;

      characterEventsRef.current.push({
        user_id: resolvedUserId,
        card_id: currentCard.card_id || currentCard.id,
        character,
        mistake_count: mistakes,
        session_type: sessionMode,
        practiced_at: new Date().toISOString(),
      });
    },
    [isCharacterPractice, currentCard, sessionMode],
  );

  const restartSession = useCallback(() => {
    setSessionFinished(false);
    setPhaseIndex(0);
    setCardIndex(0);
    setSessionUpdates([]);
    reviewEventsRef.current = [];
    characterEventsRef.current = [];
    setStartIndex((prev) => prev + effectiveChunkSize);
    sessionStartedAtRef.current = Date.now();
  }, [effectiveChunkSize]);

  const prevDeckIdRef = useRef(null);
  useEffect(() => {
    if (!deck?.id || deck.id === prevDeckIdRef.current) return;
    prevDeckIdRef.current = deck.id;
    setStartIndex(0);
    setSessionFinished(false);
    setPhaseIndex(0);
    setCardIndex(0);
    setSessionUpdates([]);
    reviewEventsRef.current = [];
    characterEventsRef.current = [];
  }, [deck?.id]);

  const exitStudy = useCallback(() => {
    navigate("/decks");
  }, [navigate]);

  const advanceCard = useCallback(() => {
    if (cardIndex + 1 < limit) {
      setCardIndex((i) => i + 1);
      return;
    }
    if (phaseIndex + 1 < totalPhases) {
      setPhaseIndex((p) => p + 1);
      setCardIndex(0);
      return;
    }
    setSessionFinished(true);
  }, [cardIndex, limit, phaseIndex, totalPhases]);

  const handleRate = useCallback(
    (rating) => {
      if (!currentCard || !currentPhase?.allowRating) return;

      const resolvedUserId = userIdRef.current;
      if (resolvedUserId && !isDemoUserId(resolvedUserId)) {
        // Queue review event for analytics logging
        reviewEventsRef.current.push({
          user_id: resolvedUserId,
          card_id: currentCard.card_id || currentCard.id,
          deck_id: currentCard.deck_id || deck?.id,
          study_mode: deck?.study_mode || "A",
          session_type: sessionMode,
          rating: RATING_VALUE[rating],
          reviewed_at: new Date().toISOString(),
        });
      }

      const updates = computeReview(currentCard, rating);
      const prevStage = getMasteryStage(currentCard);
      const newStage = getMasteryStage({ ...currentCard, ...updates });
      const updatedCard = {
        user_id: currentCard.user_id,
        deck_id: currentCard.deck_id,
        card_id: currentCard.card_id,
        status: "waiting",
        suspended: false,
        xp_earned: getReviewXP(rating, prevStage, newStage),
        ...updates,
      };

      setSessionUpdates((prev) => [...prev, updatedCard]);
      advanceCard();
    },
    [
      currentCard,
      currentPhase?.allowRating,
      deck?.id,
      deck?.study_mode,
      sessionMode,
      advanceCard,
    ],
  );

  useEffect(() => {
    if (!sessionFinished || sessionUpdates.length === 0) return;

    const resolvedUserId = userIdRef.current;
    if (!resolvedUserId) return;

    // Saving changes `deck`, which re-runs this effect, and store changes can render before
    // setSessionUpdates([]) below does. Without this, a demo session is saved forever.
    if (savedUpdatesRef.current === sessionUpdates) return;
    savedUpdatesRef.current = sessionUpdates;

    if (isWeakMode && !isPro) markFreeWeakUsed(resolvedUserId);

    const updatesSnapshot = [...sessionUpdates];
    const deckSnapshot = deck;
    const reviewEventsSnapshot = [...reviewEventsRef.current];
    const characterEventsSnapshot = [...characterEventsRef.current];

    // Clear before saving, or a late clear would drop events of the next session.
    setSessionUpdates([]);
    reviewEventsRef.current = [];
    characterEventsRef.current = [];

    const runUpdates = async () => {
      try {
        const cardsStudied = updatesSnapshot.length;
        const cardsReviewed = isReviewMode ? cardsStudied : 0;
        const cardsLearned = isReviewMode ? 0 : cardsStudied;

        const userTimezone = getUserTimezone();
        const today = getTodayISO(userTimezone);

        // Before any request, so the total and the free character limit apply at once.
        // fetchDailyActivity below replaces this with the server's numbers.
        dispatch(
          logStudySession({ cardsReviewed, cardsLearned, isCharacterLearn }),
        );

        await dispatch(
          updateProgress({
            sessionUpdates: updatesSnapshot,
            study_mode: deckSnapshot.study_mode,
          }),
        ).unwrap();

        if (isDemoUserId(resolvedUserId)) {
          await Promise.all([
            dispatch(fetchDeckCounts({ user_id: resolvedUserId })).unwrap(),
            dispatch(
              updateDeckLocally({
                id: deckSnapshot.id,
                last_reviewed: new Date().toISOString().split("T")[0],
              }),
            ),
            dispatch(
              fetchDailyStreakStats({ user_id: resolvedUserId }),
            ).unwrap(),
            // No profile refetch: the demo one is fixed, and resetting it restarts the tours.
          ]);

          return;
        }

        // 1. Flush fine-grained card review events
        if (reviewEventsSnapshot.length > 0) {
          try {
            // rpc() reports a failure in `error`, it does not throw
            const { error } = await supabase.rpc("log_card_review_events", {
              p_events: reviewEventsSnapshot,
            });
            if (error) throw error;
          } catch (eventErr) {
            console.error("Failed to batch log card review events:", eventErr);
          }
        }

        // 2. Flush character practice events
        if (characterEventsSnapshot.length > 0) {
          try {
            const { error } = await supabase.rpc(
              "log_character_practice_events",
              { p_events: characterEventsSnapshot },
            );
            if (error) throw error;
          } catch (eventErr) {
            console.error(
              "Failed to batch log character practice events:",
              eventErr,
            );
          }
        }

        // 3. Update streaks and core session analytics
        await supabase.rpc("update_streaks_after_session", {
          p_user_id: resolvedUserId,
          p_deck_results: [
            {
              deck_id: deckSnapshot.id,
              cards_reviewed: cardsReviewed,
              cards_learned: cardsLearned,
              xp_earned: updatesSnapshot.reduce(
                (total, update) => total + (update.xp_earned || 0),
                0,
              ),
            },
          ],
          p_review_limit: reviewLimit,
          p_learn_limit: learnLimit,
          p_user_timezone: userTimezone,
        });

        if (isCharacterLearn) {
          const { error } = await supabase.rpc(
            "log_character_practice_session",
            { p_user_id: resolvedUserId, p_date: today },
          );
          // Stop before the refetch, which would unlock the free limit again.
          if (error) throw error;
        }

        const studiedSeconds = Math.max(
          1,
          Math.round((Date.now() - sessionStartedAtRef.current) / 1000),
        );

        const { data: dailyStats } = await supabase
          .from("daily_user_stats")
          .select("time_studied_seconds")
          .eq("user_id", resolvedUserId)
          .eq("date", today)
          .maybeSingle();

        await supabase
          .from("daily_user_stats")
          .update({
            time_studied_seconds:
              (dailyStats?.time_studied_seconds || 0) + studiedSeconds,
          })
          .eq("user_id", resolvedUserId)
          .eq("date", today);

        await Promise.all([
          dispatch(fetchDeckCounts({ user_id: resolvedUserId })).unwrap(),
          dispatch(
            updateDeckLocally({
              id: deckSnapshot.id,
              last_reviewed: new Date().toISOString().split("T")[0],
            }),
          ),
          dispatch(fetchDailyStreakStats({ user_id: resolvedUserId })).unwrap(),
          dispatch(fetchDailyActivity({ user_id: resolvedUserId })),
          dispatch(fetchUserProfile(resolvedUserId)),
        ]);
      } catch (err) {
        console.error("[runUpdates] Failed batch update:", err);
      }
    };

    runUpdates();
  }, [
    deck,
    dispatch,
    isCharacterLearn,
    isPro,
    isReviewMode,
    isWeakMode,
    learnLimit,
    reviewLimit,
    sessionFinished,
    sessionUpdates,
  ]);

  return {
    cards: shuffledPhaseCards,
    currentCard,
    currentPhase,
    sessionFinished,
    isCharacterLearn,
    progressPercentage,
    progress: { current: currentStep, total: totalSteps },
    currentStep,
    totalSteps,
    handleRate,
    handleCharacterComplete, // Pass to card renderer components
    handlePassComplete: advanceCard,
    restartSession,
    resetSession: restartSession,
    exitStudy,
    exitSession: exitStudy,
    limit,
    mode: navMode,
    status,
  };
}
