// src/components/DeckActions.jsx
import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faGraduationCap,
  faRedo,
  faBullseye,
  faPenNib,
  faKeyboard,
  faListCheck,
} from "@fortawesome/free-solid-svg-icons";
import { useCharacterPracticeAccess } from "../../../hooks/useCharacterPracticeAccess";
import PaywallModal from "../../Paywall/PaywallModal";
import { useTranslation } from "react-i18next";

// Labels: decks.answerModes.<type>
const ANSWER_MODE_BUTTONS = [
  ["freehand", faPenNib],
  ["text", faKeyboard],
  ["quiz", faListCheck],
];

export function DeckActions({
  showLearn,
  showReview,
  handleAction,
  activeTheme,
  due = 0,
  large = false,
  isCharacterMode,
  onOpenPlans,
}) {
  const { t } = useTranslation();
  const [showPaywall, setShowPaywall] = useState(false);
  const [paywallKind, setPaywallKind] = useState("character");
  const { canStartPractice, isPro } = useCharacterPracticeAccess();

  const onButtonClick = (e, actionType) => {
    if (actionType === "weak" && !isPro) {
      e.stopPropagation();
      e.preventDefault();
      setPaywallKind("weak");
      setShowPaywall(true);
      return;
    }

    if (isCharacterMode && actionType === "learn" && !canStartPractice) {
      e.stopPropagation();
      e.preventDefault();
      setPaywallKind("character");
      setShowPaywall(true);
      return;
    }

    handleAction(e, actionType);
  };

  const handleUpgrade = () => {
    setShowPaywall(false); // Close paywall modal first
    onOpenPlans();
  };

  const largeClasses =
    "flex-1 min-w-0 px-2 py-2 rounded-lg font-semibold flex items-center justify-center text-center";
  const compactClasses =
    "h-7 px-2.5 rounded-full flex items-center gap-1.5 text-xs font-semibold";

  return (
    <>
      <div className={large ? "mt-3 flex gap-3" : "flex flex-wrap gap-2"}>
        {showLearn && (
          <button
            onClick={(e) => onButtonClick(e, "learn")}
            className={`${activeTheme.button.primary} ${
              activeTheme.text.activeButton
            } ${large ? largeClasses : compactClasses}`}
          >
            <FontAwesomeIcon
              icon={faGraduationCap}
              className={large ? "mr-2" : "w-3 h-3"}
            />
            {t("decks.learn")}
          </button>
        )}
        {showReview && (
          <button
            onClick={(e) => onButtonClick(e, "review")}
            className={`${activeTheme.button.accent} ${
              activeTheme.text.activeButton
            } ${large ? largeClasses : compactClasses}`}
          >
            <FontAwesomeIcon
              icon={faRedo}
              className={large ? "mr-2" : "w-3 h-3"}
            />
            {t("decks.review", { count: due })}
          </button>
        )}
        {large && (
          <button
            onClick={(e) => onButtonClick(e, "weak")}
            title={t("decks.weakTitle")}
            aria-label={t("decks.weak")}
            className={`px-3 rounded-lg font-semibold flex items-center justify-center border ${activeTheme.border.secondary} ${activeTheme.text.secondary}`}
          >
            <FontAwesomeIcon icon={faBullseye} />
          </button>
        )}
        {large &&
          showReview &&
          !isCharacterMode &&
          ANSWER_MODE_BUTTONS.map(([type, icon]) => (
            <button
              key={type}
              onClick={(e) => onButtonClick(e, type)}
              title={t(`decks.answerModes.${type}`)}
              aria-label={t(`decks.answerModes.${type}`)}
              className={`px-3 rounded-lg font-semibold flex items-center justify-center border ${activeTheme.border.secondary} ${activeTheme.text.secondary}`}
            >
              <FontAwesomeIcon icon={icon} />
            </button>
          ))}
      </div>

      <PaywallModal
        isOpen={showPaywall}
        onClose={() => setShowPaywall(false)}
        onUpgrade={handleUpgrade}
        activeTheme={activeTheme}
        {...(paywallKind === "weak"
          ? {
              title: t("decks.weakPaywall.title"),
              description: t("decks.weakPaywall.description"),
              features: t("decks.weakPaywall.features", {
                returnObjects: true,
              }),
            }
          : {
              title: t("decks.dailyLimit.title"),
              description: t("decks.dailyLimit.description", { count: 1 }),
            })}
      />
    </>
  );
}
