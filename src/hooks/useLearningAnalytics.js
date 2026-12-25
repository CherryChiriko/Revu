import { useCallback, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchAnalyticsData,
  setDays,
  selectAnalyticsState,
  selectRecallSummary,
  selectRecallTrend,
  selectTroubleCharacters,
  selectWeakestDecks,
} from "../slices/analyticsSlice";

// Loads the review events of the selected range. Mount it for Pro users only.
export default function useLearningAnalytics({ userId, withCharacters }) {
  const dispatch = useDispatch();
  const { days, status, characterEvents } = useSelector(selectAnalyticsState);

  const refresh = useCallback(() => {
    dispatch(fetchAnalyticsData({ userId, days, withCharacters }));
  }, [dispatch, userId, days, withCharacters]);

  useEffect(refresh, [refresh]);

  return {
    days,
    status,
    recall: useSelector(selectRecallSummary),
    trend: useSelector(selectRecallTrend),
    weakestDecks: useSelector(selectWeakestDecks),
    troubleCharacters: useSelector(selectTroubleCharacters),
    hasCharacterEvents: characterEvents.length > 0,
    changeDays: (next) => next !== days && dispatch(setDays(next)),
    refresh,
  };
}
