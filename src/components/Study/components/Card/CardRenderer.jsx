// src/components/Study/components/Card/CardRenderer.jsx
import React from "react";
import CharacterCard from "./CharacterCard";
import FlipCard from "./FlipCard";
import NotFound404 from "../../../404";

const getRatingFromMistakes = (mistakes) => {
  if (mistakes === 2) return "hard";
  if (mistakes === 1) return "good";
  if (mistakes === 0) return "easy";
  return "again";
};

const CardRenderer = ({
  card,
  study_mode = "A",
  displayState,
  allowRating = false,
  activeTheme,
  onReveal,
  onRate,
  onPassComplete,
  onCharacterComplete,
  autoFlipEnabled = false,
  autoFlipDelay = 3000,
  strokeAnimationSpeed = 1,
  language,
  answerMode,
  quizPool,
  autoPlay,
}) => {
  switch (study_mode) {
    case "A":
      return (
        <FlipCard
          card={card}
          activeTheme={activeTheme}
          displayState={displayState}
          onRate={onRate}
          allowRating={allowRating}
          onPassComplete={onPassComplete}
          autoFlipEnabled={autoFlipEnabled}
          autoFlipDelay={autoFlipDelay}
          variant="standard"
          language={language}
          answerMode={answerMode}
          quizPool={quizPool}
          autoPlay={autoPlay}
        />
      );
    case "C":
      return (
        <CharacterCard
          card={card}
          activeTheme={activeTheme}
          displayState={displayState}
          onReveal={onReveal}
          onRate={onRate}
          allowRating={allowRating}
          getRatingFromMistakes={getRatingFromMistakes}
          onPassComplete={onPassComplete}
          onCharacterComplete={onCharacterComplete}
          strokeAnimationSpeed={strokeAnimationSpeed}
          language={language}
          autoPlay={autoPlay}
        />
      );
    default:
      return <NotFound404 />;
  }
};

export default CardRenderer;
