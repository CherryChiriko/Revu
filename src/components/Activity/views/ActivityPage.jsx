import React from "react";
import { useSelector } from "react-redux";
import {
  faBookOpen,
  faBullseye,
  faCalendarDays,
  faChartLine,
  faFire,
  faGaugeHigh,
} from "@fortawesome/free-solid-svg-icons";
import {
  selectActiveDaysCount,
  selectTotalActivity,
} from "../../../slices/activitySlice";
import { selectIsProUser, selectUserProfile } from "../../../slices/userSlice";

import { useActivityAnalytics } from "../hooks/useActivityAnalytics";
import { ColumnChart } from "../components/ColumnChart";
import { LearningInsights } from "../components/LearningInsights";
import { LockedInsights } from "../components/LockedInsights";

import Header from "../../General/ui/Header";
import { SettingCard } from "../../General/ui/SettingCard";
import { SegmentedBar } from "../../General/ui/SegmentedBar";

import {
  formatDateKey,
  formatNumber,
  formatPercent,
} from "../../../lib/format";
import { useTranslation } from "react-i18next";

export default function ActivityPage() {
  const totalActivity = useSelector(selectTotalActivity);
  const activeDays = useSelector(selectActiveDaysCount);
  const profile = useSelector(selectUserProfile);
  const isPro = useSelector(selectIsProUser);
  const { t } = useTranslation();
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

  const {
    activeTheme,
    consistencyScore,
    averageCardsPerActiveDay,
    recentDays,
    maxDailyCards,
    characterDeckCount,
    familiarCards,
    solidCards,
    masteredCards,
    currentStreak,
    bestStreak,
    streakState,
  } = useActivityAnalytics(14);

  const card = { activeTheme, isMobile };
  const hasCharacterDeck = characterDeckCount > 0;
  const Insights = isPro ? LearningInsights : LockedInsights;

  const stats = [
    {
      icon: faCalendarDays,
      title: t("activity.activeDays"),
      value: formatNumber(activeDays),
      detail: t("activity.consistency", {
        value: formatPercent(consistencyScore / 100),
      }),
    },
    {
      icon: faBookOpen,
      title: t("activity.cardsStudied"),
      value: formatNumber(totalActivity.cardsStudied),
      detail: t("activity.learnedReviewed", {
        learned: totalActivity.cardsLearned,
        reviewed: totalActivity.cardsReviewed,
      }),
    },
    {
      icon: faGaugeHigh,
      title: t("activity.cardsPerDay"),
      value: formatNumber(averageCardsPerActiveDay),
      detail: t("activity.avgActiveDay"),
    },
    {
      icon: faFire,
      title: t("activity.bestStreak"),
      value: t("dashboard.streakValue", { count: bestStreak || 0 }),
      detail: t("activity.streakNow", {
        value: t("dashboard.streakValue", { count: currentStreak || 0 }),
        state: t(`activity.streakState.${streakState}`, streakState),
      }),
    },
  ];

  // Same order as the bars, bottom to top
  const legend = [
    {
      label: t("activity.learned"),
      colorClass: activeTheme.background.accent2,
    },
    {
      label: t("activity.reviewed"),
      colorClass: activeTheme.background.accent1,
    },
  ];

  const recentColumns = recentDays.map((day) => ({
    key: day.date,
    label: `${t("activity.dayTitle", {
      date: formatDateKey(day.date),
      count: day.cardsStudied,
    })} (${t("activity.learnedReviewed", {
      learned: day.cardsLearned,
      reviewed: day.cardsReviewed,
    })})`,
    value:
      day.cardsStudied > 0 &&
      formatNumber(day.cardsStudied, undefined, { notation: "compact" }),
    tick: formatDateKey(day.date, { day: "numeric" }),
    segments: [
      {
        colorClass: activeTheme.background.accent1,
        ratio: day.cardsReviewed / maxDailyCards,
      },
      {
        colorClass: activeTheme.background.accent2,
        ratio: day.cardsLearned / maxDailyCards,
      },
    ],
  }));

  const studiedCards = familiarCards + solidCards + masteredCards;
  const masterySegments = [
    ["familiar", familiarCards, activeTheme.background.accent1],
    ["solid", solidCards, activeTheme.background.accent2],
    ["mastered", masteredCards, activeTheme.background.accent3],
  ].map(([key, count, colorClass]) => ({
    key,
    label: t(`mastery.${key}`),
    legend: t(`masteryCount.${key}`, { count }),
    count,
    colorClass,
  }));

  return (
    <div
      className={`min-h-screen shrink-0 ${activeTheme.background.app} ${activeTheme.text.primary} w-full px-3 md:px-8 py-6 md:py-8`}
    >
      <div className="max-w-screen-xl mx-auto space-y-5 md:space-y-6">
        <Header
          title={t("nav.activity")}
          description={t("activity.description")}
          activeTheme={activeTheme}
        />

        {/* Stats row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 md:gap-3">
          {stats.map(({ icon, title, value, detail }) => (
            <SettingCard key={title} icon={icon} title={title} {...card}>
              <div className="flex flex-col items-center text-center">
                <p className="text-xl md:text-3xl font-black leading-none">
                  {value}
                </p>
                <p
                  className={`${activeTheme.text.secondary} text-[11px] md:text-sm mt-1 leading-tight`}
                >
                  {detail}
                </p>
              </div>
            </SettingCard>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
          <div className="grid lg:col-span-2">
            <SettingCard
              icon={faChartLine}
              title={t("activity.recentWork")}
              {...card}
            >
              <div>
                <ColumnChart
                  columns={recentColumns}
                  activeTheme={activeTheme}
                />
                <div
                  className={`${activeTheme.text.secondary} flex gap-4 text-xs md:text-sm mt-3 md:mt-4`}
                >
                  {legend.map(({ label, colorClass }) => (
                    <span key={label} className="flex items-center gap-1.5">
                      <span
                        className={`inline-block w-3 h-3 rounded-sm ${colorClass}`}
                      />
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            </SettingCard>
          </div>

          <SettingCard
            title={t("activity.masteryProgress")}
            icon={faBullseye}
            {...card}
          >
            <div className="text-center">
              <p className="text-2xl md:text-3xl font-black">
                {formatPercent(studiedCards ? masteredCards / studiedCards : 0)}
              </p>
              <p
                className={`${activeTheme.text.secondary} text-xs md:text-sm mt-1`}
              >
                {t("activity.masteredOf", {
                  count: masteredCards,
                  total: studiedCards,
                })}
              </p>
            </div>
            <SegmentedBar
              segments={masterySegments}
              total={studiedCards}
              activeTheme={activeTheme}
            />
            <p
              className={`${activeTheme.text.secondary} text-[11px] md:text-xs text-center leading-relaxed`}
            >
              {t("activity.masteryHint")}
            </p>
          </SettingCard>
        </div>

        {/* The plan is unknown until the profile loads: show neither version before that */}
        {profile && (
          <div>
            <Insights
              userId={profile.id}
              hasCharacterDeck={hasCharacterDeck}
              {...card}
            />
          </div>
        )}
      </div>
    </div>
  );
}
