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

const ANSWER_MODE_BUTTONS = [
  ["freehand", faPenNib, "Freehand: write your answer, then compare"],
  ["text", faKeyboard, "Type: type your answer, then it's checked"],
  ["quiz", faListCheck, "Quiz: multiple choice"],
];
import { useCharacterPracticeAccess } from "../../../hooks/useCharacterPracticeAccess";
import PaywallModal from "../../Paywall/PaywallModal";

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
    "flex-1 py-2 rounded-lg font-semibold flex items-center justify-center";
  const compactClasses =
    "h-7 px-2.5 rounded-full flex items-center gap-1.5 text-xs font-semibold";

  return (
    <>
      <div className={large ? "mt-3 flex space-x-3" : "flex space-x-2"}>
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
            Learn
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
            {`Review (${due})`}
          </button>
        )}
        {large && (
          <button
            onClick={(e) => onButtonClick(e, "weak")}
            title="Drill the cards you struggle with most"
            aria-label="Weak cards"
            className={`px-3 rounded-lg font-semibold flex items-center justify-center border ${activeTheme.border.secondary} ${activeTheme.text.secondary}`}
          >
            <FontAwesomeIcon icon={faBullseye} />
          </button>
        )}
        {large &&
          showReview &&
          !isCharacterMode &&
          ANSWER_MODE_BUTTONS.map(([type, icon, label]) => (
            <button
              key={type}
              onClick={(e) => onButtonClick(e, type)}
              title={label}
              aria-label={label}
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
              title: "Weak Cards is a Pro feature",
              description:
                "Drill the cards you keep getting wrong, any time — not just when they're due.",
              features: [
                "Weak Cards sessions for every deck",
                "Unlimited Character Practice",
                "Unlimited imports",
              ],
            }
          : {
              title: "Daily Limit Reached",
              description:
                "You've used your 1 free Character Practice session for today. Upgrade to Pro for unlimited daily sessions and custom batch sizes!",
            })}
      />
    </>
  );
}
