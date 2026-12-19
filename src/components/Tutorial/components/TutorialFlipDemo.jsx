import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTranslation } from "react-i18next";
import { ANSWER_MODE_BUTTONS } from "../../Decks/components/DeckActions";
import FlipCard from "../../Study/components/Card/FlipCard";

export function TutorialFlipCardDemo({ activeTheme }) {
  const mockCard = {
    id: "demo-card",
    front: "Bonjour",
    back: "Hello",
  };

  return (
    <div
      className={`w-full max-w-[300px] flex flex-col items-center justify-center`}
    >
      <div className="w-full h-44 sm:h-48 relative">
        <FlipCard
          card={mockCard}
          activeTheme={activeTheme}
          displayState="quiz"
          allowRating={true}
          onRate={() => {}}
          variant="demo"
        />
      </div>
    </div>
  );
}

const QUIZ_POOL = [
  { id: "demo-1", front: "Merci", back: "Thank you" },
  { id: "demo-2", front: "Au revoir", back: "Goodbye" },
  { id: "demo-3", front: "Oui", back: "Yes" },
];

export function TutorialAnswerModeDemo({ activeTheme }) {
  const { t } = useTranslation();
  const [mode, setMode] = useState("flip");

  return (
    <div className="w-full max-w-[300px] flex flex-col items-center gap-2">
      <div role="radiogroup" className="flex gap-1.5">
        {ANSWER_MODE_BUTTONS.map(([type, icon]) => (
          <button
            key={type}
            type="button"
            role="radio"
            aria-checked={mode === type}
            onClick={() => setMode(type)}
            title={t(`decks.answerModes.${type}`)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium flex items-center gap-1.5 ${
              mode === type
                ? `${activeTheme.text.activeButton} ${activeTheme.button.primary}`
                : `${activeTheme.text.muted} ${activeTheme.background.secondary}`
            }`}
          >
            <FontAwesomeIcon icon={icon} />
            {t(`decks.answerModes.short.${type}`)}
          </button>
        ))}
      </div>
      <div className="w-full h-44 sm:h-48 relative">
        <FlipCard
          key={mode}
          card={{ id: "demo-card", front: "Bonjour", back: "Hello" }}
          activeTheme={activeTheme}
          displayState="quiz"
          allowRating={true}
          onRate={() => {}}
          variant="demo"
          answerMode={mode}
          quizPool={QUIZ_POOL}
        />
      </div>
    </div>
  );
}
