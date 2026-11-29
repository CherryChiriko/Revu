import { useEffect, useCallback, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchAnalyticsData,
  setTimeframe,
  selectAnalyticsState,
  selectAnalyticsSummary,
  selectRatingDistribution,
  selectCharacterAccuracyList,
  selectIsAnalyticsLoading,
  selectAnalyticsError,
} from "../slices/analyticsSlice";

/**
 * Custom hook to interface with learning analytics state and thunks.
 *
 * @param {string} userId - Current authenticated user ID
 * @param {Object} options - Optional configuration options
 * @param {string} options.initialTimeframe - Default timeframe ('7d', '30d', '90d', 'all')
 * @param {boolean} options.autoFetch - Whether to trigger an automatic fetch on mount or user/timeframe change
 */
export default function useLearningAnalytics(userId, options = {}) {
  const { initialTimeframe = "30d", autoFetch = true } = options;

  const dispatch = useDispatch();

  // Redux Selectors
  const analyticsState = useSelector(selectAnalyticsState);
  const summary = useSelector(selectAnalyticsSummary);
  const ratingDistribution = useSelector(selectRatingDistribution);
  const characterAccuracy = useSelector(selectCharacterAccuracyList);
  const isLoading = useSelector(selectIsAnalyticsLoading);
  const error = useSelector(selectAnalyticsError);

  const { timeframe, lastFetched, retentionData } = analyticsState;

  // Set initial timeframe if passed via options on first load
  useEffect(() => {
    if (initialTimeframe && initialTimeframe !== timeframe) {
      dispatch(setTimeframe(initialTimeframe));
    }
  }, [dispatch, initialTimeframe, timeframe]);

  // Main data fetch function
  const refreshAnalytics = useCallback(
    (customTimeframe) => {
      if (!userId) return;
      const targetTimeframe = customTimeframe || timeframe;
      dispatch(fetchAnalyticsData({ userId, timeframe: targetTimeframe }));
    },
    [dispatch, userId, timeframe],
  );

  // Auto fetch trigger when userId or timeframe updates
  useEffect(() => {
    if (autoFetch && userId) {
      refreshAnalytics();
    }
  }, [userId, timeframe, autoFetch, refreshAnalytics]);

  // Handler to switch timeframe filters directly from the UI
  const changeTimeframe = useCallback(
    (newTimeframe) => {
      if (newTimeframe === timeframe) return;
      dispatch(setTimeframe(newTimeframe));
    },
    [dispatch, timeframe],
  );

  /* -------------------------------------------
     Derived / Calculated Helper Metrics
  -------------------------------------------- */

  // Format study time into readable hours and minutes
  const formattedStudyTime = useMemo(() => {
    const totalSeconds = summary.totalPracticeTimeSeconds || 0;
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  }, [summary.totalPracticeTimeSeconds]);

  // Breakdown of card rating percentages
  const ratingPercentages = useMemo(() => {
    const total = summary.totalReviews || 1; // Prevent division by zero
    return {
      again: Math.round(((ratingDistribution[1] || 0) / total) * 100),
      hard: Math.round(((ratingDistribution[2] || 0) / total) * 100),
      good: Math.round(((ratingDistribution[3] || 0) / total) * 100),
      easy: Math.round(((ratingDistribution[4] || 0) / total) * 100),
    };
  }, [ratingDistribution, summary.totalReviews]);

  // Top 3 character problem areas requiring extra review
  const troubleCharacters = useMemo(() => {
    return [...characterAccuracy]
      .filter((char) => char.avgMistakes > 0.5)
      .sort((a, b) => b.avgMistakes - a.avgMistakes)
      .slice(0, 5);
  }, [characterAccuracy]);

  return {
    // State Values
    timeframe,
    isLoading,
    error,
    lastFetched,
    retentionData,
    characterAccuracy,
    ratingDistribution,

    // Computed / Formatted Metrics
    summary,
    formattedStudyTime,
    ratingPercentages,
    troubleCharacters,

    // Actions
    changeTimeframe,
    refreshAnalytics,
  };
}
