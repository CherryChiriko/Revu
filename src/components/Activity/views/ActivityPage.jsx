import React from "react";
import { useSelector } from "react-redux";
import {
  faBookOpen,
  faBullseye,
  faCalendarDays,
  faChartLine,
  faFire,
  faGaugeHigh,
  faLayerGroup,
} from "@fortawesome/free-solid-svg-icons";
import {
  selectActiveDaysCount,
  selectTotalActivity,
} from "../../../slices/activitySlice";
import {
  selectDecks,
  selectTotalFamiliarCards,
  selectTotalMasteredCards,
  selectTotalSolidCards,
} from "../../../slices/deckSlice";
import { selectGlobalStreakState } from "../../../slices/streakSlice";

import { useActivityAnalytics } from "../hooks/useActivityAnalytics";
import useLearningAnalytics from "../../../hooks/useLearningAnalytics"; // Import the custom hook

import Header from "../../General/ui/Header";
import { SettingCard } from "../../General/ui/SettingCard";
import { SegmentedBar } from "../../General/ui/SegmentedBar";

import { formatDateKey, formatNumber, formatPercent } from "../../../lib/format";
import { useTranslation } from "react-i18next";

export default function ActivityPage() {
  const totalActivity = useSelector(selectTotalActivity);
  const activeDays = useSelector(selectActiveDaysCount);
  const decks = useSelector(selectDecks);
  const familiarCards = useSelector(selectTotalFamiliarCards);
  const solidCards = useSelector(selectTotalSolidCards);
  const masteredCards = useSelector(selectTotalMasteredCards);
  const streakState = useSelector(selectGlobalStreakState);
  const userId = useSelector((state) => state.auth?.user?.id);
  const { t } = useTranslation();
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

  const {
    activeTheme,
    consistencyScore,
    averageCardsPerActiveDay,
    recentDays,
    currentStreak,
    bestStreak,
  } = useActivityAnalytics(14);

  // Get learning analytics details
  const { troubleCharacters, isLoading: isAnalyticsLoading } =
    useLearningAnalytics(userId);

  const maxDailyCards = Math.max(
    1,
    ...recentDays.map((day) => day.cardsStudied || 0),
  );

  const characterDeckCount = decks.filter(
    (deck) => deck.study_mode === "C",
  ).length;

  return (
    <div
      className={`min-h-screen ${activeTheme.background.app} ${activeTheme.text.primary} w-full px-3 md:px-8 py-6 md:py-8`}
    >
      <div className="max-w-screen-xl mx-auto space-y-5 md:space-y-6">
        <Header
          title={t("nav.activity")}
          description={t("activity.description")}
          activeTheme={activeTheme}
        />

        {/* Stats row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 md:gap-3">
          <SettingCard
            icon={faCalendarDays}
            title={t("activity.activeDays")}
            activeTheme={activeTheme}
            isMobile={isMobile}
          >
            <div className="flex flex-col items-center text-center">
              <h3
                className={`${activeTheme.text.primary} text-xl md:text-3xl font-black leading-none`}
              >
                {activeDays}
              </h3>
              <p
                className={`${activeTheme.text.secondary} text-[11px] md:text-sm mt-1 leading-tight`}
              >
                {t("activity.consistency", { value: formatPercent(consistencyScore / 100) })}
              </p>
            </div>
          </SettingCard>

          <SettingCard
            icon={faBookOpen}
            title={t("activity.cardsStudied")}
            activeTheme={activeTheme}
            isMobile={isMobile}
          >
            <div className="flex flex-col items-center text-center">
              <h3
                className={`${activeTheme.text.primary} text-xl md:text-3xl font-black leading-none`}
              >
                {totalActivity.cardsStudied}
              </h3>
              <p
                className={`${activeTheme.text.secondary} text-[11px] md:text-sm mt-1 leading-tight`}
              >
                {t("activity.learnedReviewed", { learned: totalActivity.cardsLearned, reviewed: totalActivity.cardsReviewed })}
              </p>
            </div>
          </SettingCard>

          <SettingCard
            icon={faGaugeHigh}
            title={t("activity.cardsPerDay")}
            activeTheme={activeTheme}
            isMobile={isMobile}
          >
            <div className="flex flex-col items-center text-center">
              <h3
                className={`${activeTheme.text.primary} text-xl md:text-3xl font-black leading-none`}
              >
                {formatNumber(averageCardsPerActiveDay)}
              </h3>
              <p
                className={`${activeTheme.text.secondary} text-[11px] md:text-sm mt-1 leading-tight`}
              >
                {t("activity.avgActiveDay")}
              </p>
            </div>
          </SettingCard>

          <SettingCard
            icon={faFire}
            title={t("activity.bestStreak")}
            activeTheme={activeTheme}
            isMobile={isMobile}
          >
            <div className="flex flex-col items-center text-center">
              <h3
                className={`${activeTheme.text.primary} text-xl md:text-3xl font-black leading-none`}
              >
                {t("dashboard.streakValue", { count: bestStreak || 0 })}
              </h3>
              <p
                className={`${activeTheme.text.secondary} text-[11px] md:text-sm mt-1 leading-tight`}
              >
                {t("activity.streakNow", { value: t("dashboard.streakValue", { count: currentStreak || 0 }), state: t(`activity.streakState.${streakState}`, streakState) })}
              </p>
            </div>
          </SettingCard>
        </div>

        {/* Bottom section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
          {/* Recent Work chart */}
          <SettingCard
            icon={faChartLine}
            title={t("activity.recentWork")}
            activeTheme={activeTheme}
            isMobile={isMobile}
          >
            <div className="flex items-end gap-1.5 md:gap-2 h-40 md:h-56">
              {recentDays.map((day) => {
                const learnedHeight = `${Math.max(
                  0,
                  (day.cardsLearned / maxDailyCards) * 100,
                )}%`;
                const reviewedHeight = `${Math.max(
                  0,
                  (day.cardsReviewed / maxDailyCards) * 100,
                )}%`;
                const inactive = day.cardsStudied === 0;

                return (
                  <div
                    key={day.date}
                    className="flex-1 h-full flex flex-col justify-end min-w-0"
                  >
                    <div
                      title={t("activity.dayTitle", {
                        date: formatDateKey(day.date),
                        count: day.cardsStudied,
                      })}
                      className={`h-full rounded-md md:rounded-lg flex flex-col justify-end overflow-hidden ${activeTheme.background.canvas}`}
                    >
                      <div
                        className={
                          inactive
                            ? activeTheme.background.track
                            : activeTheme.background.accent1
                        }
                        style={{ height: reviewedHeight }}
                      />
                      <div
                        className={
                          inactive
                            ? activeTheme.background.track
                            : activeTheme.background.accent2
                        }
                        style={{ height: learnedHeight }}
                      />
                    </div>
                    <span
                      className={`${activeTheme.text.secondary} text-[10px] md:text-[11px] mt-1.5 md:mt-2 text-center`}
                    >
                      {formatDateKey(day.date, { day: "numeric" })}
                    </span>
                  </div>
                );
              })}
            </div>

            <div
              className={`${activeTheme.text.secondary} flex gap-4 text-xs md:text-sm mt-3 md:mt-4`}
            >
              <span className="flex items-center gap-1.5">
                <span
                  className={`inline-block w-3 h-3 rounded-sm ${activeTheme.background.accent2}`}
                />
                {t("activity.learned")}
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  className={`inline-block w-3 h-3 rounded-sm ${activeTheme.background.accent1}`}
                />
                {t("activity.reviewed")}
              </span>
            </div>
          </SettingCard>

          {/* Mastery */}
          <SettingCard
            title={t("activity.masteryProgress")}
            icon={faBullseye}
            activeTheme={activeTheme}
            isMobile={isMobile}
          >
            <div className="space-y-4 md:space-y-5">
              {(() => {
                const total = familiarCards + solidCards + masteredCards;
                const masteredPct = total
                  ? Math.round((masteredCards / total) * 100)
                  : 0;

                const segments = [
                  {
                    key: "familiar",
                    label: t("mastery.familiar"),
                    legend: t("masteryCount.familiar", { count: familiarCards }),
                    count: familiarCards,
                    colorClass: activeTheme.background.accent1,
                  },
                  {
                    key: "solid",
                    label: t("mastery.solid"),
                    legend: t("masteryCount.solid", { count: solidCards }),
                    count: solidCards,
                    colorClass: activeTheme.background.accent2,
                  },
                  {
                    key: "mastered",
                    label: t("mastery.mastered"),
                    legend: t("masteryCount.mastered", { count: masteredCards }),
                    count: masteredCards,
                    colorClass: activeTheme.background.accent3,
                  },
                ];

                return (
                  <>
                    <div className="text-center">
                      <h3
                        className={`${activeTheme.text.primary} text-2xl md:text-3xl font-black`}
                      >
                        {formatPercent(masteredPct / 100)}
                      </h3>
                      <p
                        className={`${activeTheme.text.secondary} text-xs md:text-sm mt-1`}
                      >
                        {t("activity.masteredOf", { count: masteredCards, total })}
                      </p>
                    </div>

                    <SegmentedBar
                      segments={segments}
                      total={total}
                      activeTheme={activeTheme}
                      showLegend={true}
                    />
                  </>
                );
              })()}

              <p
                className={`${activeTheme.text.muted} text-[11px] md:text-xs text-center leading-relaxed`}
              >
                {t("activity.masteryHint")}
              </p>
            </div>
          </SettingCard>

          {/* Connected Character Accuracy Card */}
          <SettingCard
            title={t("activity.charAccuracy")}
            icon={faLayerGroup}
            activeTheme={activeTheme}
            isMobile={isMobile}
          >
            <div
              className={`${activeTheme.background.canvas} rounded-xl p-4 md:p-5`}
            >
              {characterDeckCount === 0 ? (
                <div>
                  <p className="text-xl font-bold">{t("activity.noCharDecks")}</p>
                  <p
                    className={`${activeTheme.text.secondary} mt-2 text-xs md:text-sm leading-relaxed`}
                  >
                    {t("activity.noCharDecksHint")}
                  </p>
                </div>
              ) : isAnalyticsLoading ? (
                <p className={`${activeTheme.text.secondary} text-sm`}>
                  {t("activity.loadingChars")}
                </p>
              ) : troubleCharacters.length > 0 ? (
                <div className="space-y-3">
                  <p className="text-sm font-semibold">
                    {t("activity.needPractice")}
                  </p>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {troubleCharacters.map((char) => (
                      <div
                        key={char.character}
                        className="flex justify-between items-center text-xs md:text-sm border-b border-gray-700/20 pb-1"
                      >
                        <span className="text-lg font-bold">
                          {char.character}
                        </span>
                        <span className={`${activeTheme.text.secondary}`}>
                          {t("activity.charStats", { mistakes: formatNumber(char.avgMistakes), accuracy: formatPercent(char.accuracyPercentage / 100) })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-2xl font-black">{t("activity.highAccuracy")}</p>
                  <p
                    className={`${activeTheme.text.secondary} mt-2 text-xs md:text-sm leading-relaxed`}
                  >
                    {t("activity.highAccuracyHint")}
                  </p>
                </div>
              )}
            </div>
          </SettingCard>
        </div>
      </div>
    </div>
  );
}
