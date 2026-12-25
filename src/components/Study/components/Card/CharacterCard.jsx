// src/components/Study/components/Card/CharacterCard.jsx
import React, { useCallback, useMemo } from "react";
import { useCardAudio } from "../../../../hooks/useCardAudio";
import { useSelector } from "react-redux";
import { selectSettings } from "../../../../slices/settingsSlice";
import HanziCanvas from "./HanziCanvas";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faVolumeHigh } from "@fortawesome/free-solid-svg-icons";
import RevealButton from "../Controls/RevealButton";
import ContinueButton from "../Controls/ContinueButton";
import { useCharacterFlow } from "../../hooks/useCharacterFlow";
import { useTranslation } from "react-i18next";
import { partOfSpeechLabel } from "../../../../utils/partOfSpeech";

const CharacterCard = ({
  card,
  activeTheme,
  displayState,
  allowRating = false,
  onReveal,
  onRate,
  getRatingFromMistakes,
  onPassComplete,
  onCharacterComplete,
  language,
}) => {
  const { autoPlayAudio, writeKana } = useSelector(selectSettings);
  const { t } = useTranslation();
  const triggerAudio = useCardAudio(card, language);

  // Automated playback hook handler — gated by autoPlayAudio toggle
  const playAudio = useCallback(() => {
    if (!autoPlayAudio) return Promise.resolve();
    return triggerAudio();
  }, [autoPlayAudio, triggerAudio]);

  // Explicit user click handler — ignores autoPlayAudio toggle so button always works
  const handleManualPlay = useCallback(() => {
    triggerAudio();
  }, [triggerAudio]);

  const {
    currentCharacter,
    strokeColor,
    revealed,
    handleReveal,
    handleContinue,
    renderWordProgress,
  } = useCharacterFlow({
    card,
    allowRating,
    onRate,
    onPassComplete,
    getRatingFromMistakes,
    onReveal,
    displayState,
    playAudio,
    onCharacterComplete,
    skipKana: writeKana === false,
  });

  const showContinueButtons = useMemo(() => {
    if (revealed) return false;
    return displayState === "animation" || displayState === "outline";
  }, [displayState, revealed]);

  return (
    <div
      className={`relative w-full h-full mx-auto md:max-w-2xl rounded-2xl ${activeTheme.background.secondary} p-3 md:p-6 flex flex-col items-center shadow-2xl transition-all duration-300 overflow-hidden`}
    >
      {/* Header — word progress + reading, audio button pinned right */}
      <div className="w-full grid grid-cols-[2.5rem_1fr_2.5rem] items-center shrink-0">
        <span aria-hidden />
        <div className={`flex flex-col items-center gap-0.5 ${activeTheme.text.primary}`}>
          {renderWordProgress()}
          <p className={`text-sm md:text-base tracking-wide ${activeTheme.text.secondary}`}>
            {card?.reading}
          </p>
        </div>
        <button
          onClick={handleManualPlay}
          className={`justify-self-end w-10 h-10 flex items-center justify-center rounded-full ${activeTheme.button.secondary} ${activeTheme.text.primary} transition-colors`}
          aria-label={t("study.playAudio")}
        >
          <FontAwesomeIcon icon={faVolumeHigh} className="w-4 h-4" />
        </button>
      </div>

      <div className="relative flex justify-center items-center w-full flex-1 min-h-0 my-2 md:my-4">
        <HanziCanvas
          character={currentCharacter}
          language={language}
          displayState={displayState}
          strokeColor={strokeColor}
          activeTheme={activeTheme}
          onQuizComplete={handleReveal}
          revealed={revealed}
        />
      </div>

      {/* Meaning + action */}
      <div className="flex flex-col w-full items-center shrink-0 text-center gap-2 md:gap-3">
        <div className="flex flex-wrap items-center justify-center gap-2 px-2">
          {card?.part_of_speech && (
            <span
              className={`text-[11px] md:text-xs uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full border ${activeTheme.border.muted} ${activeTheme.text.accent3}`}
            >
              {partOfSpeechLabel(card.part_of_speech, t)}
            </span>
          )}
          <p className={`text-sm md:text-base ${activeTheme.text.primary}`}>
            {card?.back}
          </p>
        </div>

        {/* Reserve space so hiding the button never collapses this area */}
        <div className="flex items-center justify-center min-h-[44px] md:min-h-[52px]">
          {!showContinueButtons && !revealed && (
            <RevealButton onReveal={handleReveal} activeTheme={activeTheme} />
          )}
          {showContinueButtons && (
            <ContinueButton
              onContinue={handleContinue}
              activeTheme={activeTheme}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default CharacterCard;
