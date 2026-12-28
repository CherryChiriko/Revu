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
  faClone,
} from "@fortawesome/free-solid-svg-icons";
import { useCharacterPracticeAccess } from "../../../hooks/useCharacterPracticeAccess";
import PaywallModal from "../../Paywall/PaywallModal";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { supabase } from "../../../utils/supabaseClient";
import { updateDeckLocally } from "../../../slices/deckSlice";
import { selectUserProfile } from "../../../slices/userSlice";
import { canUseFreeWeak } from "../../../utils/weakTaster";

// Labels: decks.answerModes.<type>
export const ANSWER_MODE_BUTTONS = [
  ["flip", faClone],
  ["freehand", faPenNib],
  ["text", faKeyboard],
  ["quiz", faListCheck],
];

export function useAnswerMode(deck) {
  const dispatch = useDispatch();
  const answerMode = deck?.answer_mode || "flip";

  const selectAnswerMode = async (e, mode) => {
    e?.stopPropagation?.();
    if (!deck || mode === answerMode) return;
    dispatch(updateDeckLocally({ id: deck.id, answer_mode: mode }));
    const { error } = await supabase
      .from("decks")
      .update({ answer_mode: mode })
      .eq("id", deck.id);
    if (error) {
      console.error("Saving answer mode failed", error);
      dispatch(updateDeckLocally({ id: deck.id, answer_mode: answerMode }));
    }
  };

  return [answerMode, selectAnswerMode];
}

export function DeckActions({
  deck,
  showLearn,
  showReview,
  handleAction,
  activeTheme,
  due = 0,
  large = false,
  prominent = false, // deck details banner
  isCharacterMode,
  onOpenPlans,
}) {
  const { t } = useTranslation();
  const [showPaywall, setShowPaywall] = useState(false);
  const [paywallKind, setPaywallKind] = useState("character");
  const { canStartPractice, isPro } = useCharacterPracticeAccess();
  const userId = useSelector(selectUserProfile)?.id;
  const [answerMode, selectAnswerMode] = useAnswerMode(deck);

  const onButtonClick = (e, actionType) => {
    if (actionType === "weak" && !isPro && !canUseFreeWeak(userId)) {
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

  const sizeClasses = large
    ? largeClasses
    : prominent
    ? "flex-1 sm:flex-none h-12 px-4 sm:px-7 rounded-xl flex items-center justify-center gap-2 text-base font-bold shadow-md whitespace-nowrap"
    : compactClasses;
  const iconClasses = large ? "mr-2" : prominent ? "w-4 h-4" : "w-3 h-3";

  return (
    <>
      {large && (
        // character decks keep an invisible row so all large cards match in height
        <div
          role="radiogroup"
          aria-label={t("decks.answerModes.label")}
          aria-hidden={isCharacterMode || undefined}
          className={`mt-3 flex gap-2 ${isCharacterMode ? "invisible" : ""}`}
        >
          {ANSWER_MODE_BUTTONS.map(([type, icon]) => {
            const selected = answerMode === type;
            return (
              <button
                key={type}
                role="radio"
                aria-checked={selected}
                disabled={isCharacterMode}
                onClick={(e) => selectAnswerMode(e, type)}
                title={t(`decks.answerModes.${type}`)}
                aria-label={t(`decks.answerModes.${type}`)}
                className={`flex-1 py-1.5 rounded-lg flex items-center justify-center border ${
                  selected
                    ? `${activeTheme.button.primary} ${activeTheme.text.activeButton}`
                    : `${activeTheme.border.secondary} ${activeTheme.text.secondary}`
                }`}
              >
                <FontAwesomeIcon icon={icon} />
              </button>
            );
          })}
        </div>
      )}
      <div className={large ? "mt-3 flex gap-3" : prominent ? "flex gap-3" : "flex flex-wrap gap-2"}>
        {showLearn && (
          <button
            onClick={(e) => onButtonClick(e, "learn")}
            className={`${activeTheme.button.primary} ${
              activeTheme.text.activeButton
            } ${sizeClasses}`}
          >
            <FontAwesomeIcon
              icon={faGraduationCap}
              className={iconClasses}
            />
            {t("decks.learn")}
          </button>
        )}
        {showReview && (
          <button
            onClick={(e) => onButtonClick(e, "review")}
            className={`${activeTheme.button.accent} ${
              activeTheme.text.activeButton
            } ${sizeClasses}`}
          >
            <FontAwesomeIcon
              icon={faRedo}
              className={iconClasses}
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
              description: t("decks.dailyLimit.description"),
            })}
      />
    </>
  );
}
