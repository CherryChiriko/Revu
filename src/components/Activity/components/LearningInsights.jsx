import React from "react";
import {
  faBrain,
  faChartColumn,
  faLayerGroup,
  faPenNib,
} from "@fortawesome/free-solid-svg-icons";
import { useTranslation } from "react-i18next";
import useLearningAnalytics from "../../../hooks/useLearningAnalytics";
import { MIN_DECK_REVIEWS, RANGES } from "../../../slices/analyticsSlice";
import { formatDateKey, formatNumber, formatPercent } from "../../../lib/format";
import LoadingSpinner from "../../General/ui/LoadingSpinner";
import { SegmentedBar } from "../../General/ui/SegmentedBar";
import { SettingCard } from "../../General/ui/SettingCard";
import { ColumnChart } from "./ColumnChart";

const RATINGS = ["again", "hard", "good", "easy"];

function RateRow({ label, ratio, detail, activeTheme }) {
  return (
    <li>
      <div className="flex justify-between gap-3 text-sm mb-1.5">
        <span className="truncate">{label}</span>
        <span className="shrink-0">
          <span className={`${activeTheme.text.secondary} text-xs mr-2`}>
            {detail}
          </span>
          <span className="font-semibold">{formatPercent(ratio)}</span>
        </span>
      </div>
      <div aria-hidden="true">
        <SegmentedBar
          segments={[
            {
              key: "rate",
              label,
              count: ratio,
              colorClass: activeTheme.background.accent1,
            },
          ]}
          total={1}
          activeTheme={activeTheme}
          showLegend={false}
        />
      </div>
    </li>
  );
}

export function LearningInsights({
  userId,
  hasCharacterDeck,
  activeTheme,
  isMobile,
}) {
  const { t } = useTranslation();
  const {
    days,
    status,
    recall,
    trend,
    weakestDecks,
    troubleCharacters,
    hasCharacterEvents,
    changeDays,
    refresh,
  } = useLearningAnalytics({ userId, withCharacters: hasCharacterDeck });

  const card = { activeTheme, isMobile };
  const hint = `${activeTheme.text.secondary} text-xs md:text-sm leading-relaxed`;

  const trendColumns = trend.map(({ from, to, total, recallRate }) => {
    const date =
      from === to
        ? formatDateKey(from)
        : `${formatDateKey(from)} – ${formatDateKey(to)}`;
    return {
      key: from,
      label: total
        ? t("activity.insights.trendPoint", {
            date,
            rate: formatPercent(recallRate),
            count: total,
          })
        : t("activity.insights.trendNone", { date }),
      value: total ? formatPercent(recallRate) : "–",
      tick: formatDateKey(from, { day: "numeric", month: "numeric" }),
      segments: [
        { colorClass: activeTheme.background.accent1, ratio: recallRate },
      ],
    };
  });

  return (
    <section
      aria-labelledby="insights-title"
      className="space-y-3 md:space-y-4 pt-2"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="insights-title" className="text-lg md:text-xl font-bold">
          {t("activity.insights.title")}
        </h2>
        <div
          role="group"
          aria-label={t("activity.insights.range")}
          className={`flex rounded-xl p-1 ${activeTheme.background.track}`}
        >
          {RANGES.map((range) => (
            <button
              key={range}
              type="button"
              aria-pressed={range === days}
              onClick={() => changeDays(range)}
              className={`px-3 py-2 rounded-lg text-xs md:text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 ${activeTheme.ring.focus} ${
                range === days
                  ? `${activeTheme.background.secondary} ${activeTheme.text.primary} shadow`
                  : activeTheme.text.secondary
              }`}
            >
              {t("activity.insights.days", { count: range })}
            </button>
          ))}
        </div>
      </div>

      {status === "failed" ? (
        <div
          role="alert"
          className={`${activeTheme.background.secondary} rounded-2xl p-6 text-center space-y-4`}
        >
          <p className="text-sm">{t("activity.insights.error")}</p>
          <button
            type="button"
            onClick={refresh}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold ${activeTheme.button.primary} ${activeTheme.text.activeButton}`}
          >
            {t("common.tryAgain")}
          </button>
        </div>
      ) : status !== "succeeded" ? (
        <div role="status">
          <LoadingSpinner />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          {recall.total === 0 ? (
            <div
              className={`lg:col-span-2 ${activeTheme.background.secondary} rounded-2xl p-6 text-center`}
            >
              <p className="font-semibold">{t("activity.insights.empty")}</p>
              <p className={`${hint} mt-1`}>
                {t("activity.insights.emptyHint")}
              </p>
            </div>
          ) : (
            <>
              <SettingCard
                icon={faBrain}
                title={t("activity.insights.recall")}
                {...card}
              >
                <div>
                  <p className="text-3xl md:text-4xl font-black">
                    {formatPercent(recall.recallRate)}
                  </p>
                  <p className={`${hint} mt-1`}>
                    {t("activity.insights.recallHint")}
                  </p>
                </div>
                <ul className="space-y-3">
                  {RATINGS.map((rating, i) => (
                    <RateRow
                      key={rating}
                      label={t(`study.rating.${rating}`)}
                      ratio={recall.ratings[i + 1] / recall.total}
                      detail={formatNumber(recall.ratings[i + 1])}
                      activeTheme={activeTheme}
                    />
                  ))}
                </ul>
              </SettingCard>

              <SettingCard
                icon={faChartColumn}
                title={t("activity.insights.trend")}
                {...card}
              >
                <ColumnChart columns={trendColumns} activeTheme={activeTheme} />
              </SettingCard>

              <div className={`grid ${hasCharacterDeck ? "" : "lg:col-span-2"}`}>
                <SettingCard
                  icon={faLayerGroup}
                  title={t("activity.insights.weakDecks")}
                  {...card}
                >
                  {weakestDecks.length > 0 && (
                    <ul className="space-y-3">
                      {weakestDecks.map((deck) => (
                        <RateRow
                          key={deck.id}
                          label={deck.name}
                          ratio={deck.recallRate}
                          detail={t("activity.insights.answers", {
                            count: deck.total,
                          })}
                          activeTheme={activeTheme}
                        />
                      ))}
                    </ul>
                  )}
                  <p className={hint}>
                    {t("activity.insights.weakDecksHint", {
                      count: MIN_DECK_REVIEWS,
                    })}
                  </p>
                </SettingCard>
              </div>
            </>
          )}

          {hasCharacterDeck && (
            <div className={`grid ${recall.total ? "" : "lg:col-span-2"}`}>
              <SettingCard
                icon={faPenNib}
                title={t("activity.insights.characters")}
                {...card}
              >
                {troubleCharacters.length > 0 ? (
                  <ul className="space-y-3">
                    {troubleCharacters.map((char) => (
                      <li
                        key={char.character}
                        className="flex items-center gap-4"
                      >
                        <span className="text-2xl font-bold">
                          {char.character}
                        </span>
                        <span className={hint}>
                          {t("activity.insights.characterStats", {
                            mistakes: formatNumber(char.avgMistakes, undefined, {
                              maximumFractionDigits: 1,
                            }),
                            accuracy: formatPercent(char.accuracy),
                          })}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className={hint}>
                    {t(
                      hasCharacterEvents
                        ? "activity.insights.charactersGood"
                        : "activity.insights.charactersEmpty",
                    )}
                  </p>
                )}
              </SettingCard>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
