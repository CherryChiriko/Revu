// src/components/Study/components/Card/FlipCard.jsx
import React, { useState, useEffect, useRef, useMemo } from "react";
import RatingButtons from "../Controls/RatingButtons";
import AnswerInput from "./AnswerInput";
import { isCorrectAnswer, isReadingCard, pickChoices } from "../../../../utils/answerCheck";
import RevealButton from "../Controls/RevealButton";
import ListenButton from "../Controls/ListenButton";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFastForward } from "@fortawesome/free-solid-svg-icons";
import { useCardAudio } from "../../../../hooks/useCardAudio";
import { useTranslation } from "react-i18next";

const FlipCard = ({
  card,
  activeTheme,
  displayState,
  onRate,
  allowRating = false,
  onPassComplete,
  autoFlipEnabled = false,
  autoFlipDelay = 3000,
  variant = "standard",
  language,
  answerMode = "flip",
  quizPool = [],
  autoPlay = false,
}) => {
  const { t } = useTranslation();
  const [showAnswer, setShowAnswer] = useState(false);
  const [response, setResponse] = useState(null);
  const timerRef = useRef(null);

  // eslint-disable-next-line react-hooks/exhaustive-deps -- pick once per card, not on every pool change
  const choices = useMemo(() => pickChoices(card, quizPool), [card?.id]);
  // answer modes only apply to the rated pass; quiz needs at least one wrong option
  const mode =
    displayState !== "quiz"
      ? "flip"
      : answerMode === "quiz" && choices.length < 2
      ? "text"
      : answerMode;
  const isCorrect =
    (mode === "text" || mode === "quiz") && response != null
      ? isCorrectAnswer(response, card?.back, card?.front, language)
      : null;

  const isDemo = variant === "demo";
  const audio = useCardAudio(card, language, autoPlay);

  // When the answer is the pronunciation, the audio waits until it is shown
  const audioReady = showAnswer || !isReadingCard(card, language);

  useEffect(() => {
    if (autoPlay && !isDemo && audioReady) audio.play();
  }, [card?.id, audioReady]); // eslint-disable-line react-hooks/exhaustive-deps -- play once per card

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    clearTimer();
    setShowAnswer(false);
    setResponse(null);
  }, [card?.id]);

  useEffect(() => {
    if (!autoFlipEnabled || displayState !== "animation" || showAnswer) return;
    clearTimer();
    timerRef.current = setTimeout(() => setShowAnswer(true), autoFlipDelay);
    return clearTimer;
  }, [autoFlipEnabled, displayState, showAnswer, autoFlipDelay, card?.id]);

  useEffect(() => clearTimer, []);

  const handleReveal = () => {
    clearTimer();
    setShowAnswer(true);
  };

  const handleNext = () => {
    setShowAnswer(false);
    onPassComplete?.();
  };

  const handleRate = (rating) => {
    setShowAnswer(false);
    onRate?.(rating);
  };

  const answering = mode !== "flip" && !showAnswer;
  const question = (
    <p
      className={`font-bold ${
        activeTheme.text.primary
      } text-center break-words leading-snug ${
        isDemo ? "text-lg md:text-xl" : "text-2xl md:text-5xl"
      }`}
    >
      {card?.front}
    </p>
  );

  return (
    <div
      className={`w-full h-full flex-1 min-h-0 flex items-center justify-center ${
        isDemo ? "" : "md:p-4"
      }`}
    >
      <div
        className={`relative w-full my-auto ${
          isDemo
            ? "h-full"
            : "max-w-2xl aspect-[4/5] max-h-full md:aspect-[16/9]"
        }`}
        style={{ perspective: "1000px" }}
      >
        <div
          className="relative w-full h-full transition-transform duration-700"
          style={{
            transformStyle: "preserve-3d",
            transformOrigin: "center center",
            transform: showAnswer ? "rotateY(180deg)" : "rotateY(0deg)",
          }}
        >
          {/* ─── FRONT ─── */}
          <div
            className={`absolute inset-0 flex flex-col justify-between overflow-hidden rounded-3xl md:rounded-2xl ${
              activeTheme.background.secondary
            } ${
              activeTheme.border?.secondary || "border border-gray-200"
            } ${isDemo ? "p-3" : "p-4 md:p-7"} shadow-lg md:shadow-md`}
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
            }}
          >
            {/* Header Tag */}
            <div className="flex justify-center shrink-0 relative">
              <span
                className={`${
                  isDemo
                    ? "text-[10px]"
                    : "text-[10px] md:text-md px-3 py-1 rounded-full " +
                      (activeTheme.background.canvas || "bg-black/5")
                } uppercase tracking-[0.2em] font-bold ${
                  activeTheme.text.muted
                }`}
              >
                {t("study.question")}
              </span>
              {!isDemo && (
                <ListenButton
                  audio={audio}
                  activeTheme={activeTheme}
                  className="absolute right-0 top-0"
                />
              )}
            </div>

            {answering ? (
              <AnswerInput
                key={card?.id}
                mode={mode}
                choices={choices}
                activeTheme={activeTheme}
                isDemo={isDemo}
                onSubmit={(value) => {
                  setResponse(value);
                  handleReveal();
                }}
              >
                {question}
              </AnswerInput>
            ) : (
              <>
                {/* Main Content Area */}
                <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3 w-full px-2 pt-4 overflow-y-auto">
                  {question}
                </div>

                {/* Controls */}
                <div className="shrink-0 flex items-center justify-center h-12 md:h-14 pt-2">
                  {!showAnswer && displayState === "animation" && (
                    <button
                      onClick={handleReveal}
                      className={`rounded-full font-semibold ${activeTheme.button.primary} ${activeTheme.text.activeButton} transition-all duration-300 shadow-md active:scale-95 px-5 py-2.5 text-xs md:px-6 md:py-3 md:text-base`}
                    >
                      {t("study.showAnswer")}
                    </button>
                  )}

                  {!showAnswer && displayState === "quiz" && (
                    <RevealButton
                      onReveal={handleReveal}
                      activeTheme={activeTheme}
                      variant={variant}
                    />
                  )}
                </div>
              </>
            )}
          </div>

          {/* ─── BACK ─── */}
          <div
            className={`absolute inset-0 flex flex-col justify-between overflow-hidden rounded-3xl md:rounded-2xl ${
              activeTheme.background.secondary
            } ${
              activeTheme.border?.secondary || "border border-gray-200"
            } ${isDemo ? "p-3" : "p-4 md:p-7"} shadow-lg md:shadow-md`}
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
          >
            {/* Header Tag */}
            <div className="flex justify-center shrink-0 relative">
              <span
                className={`${
                  isDemo
                    ? "text-[10px]"
                    : "text-[10px] md:text-md px-3 py-1 rounded-full " +
                      (activeTheme.background.canvas || "bg-black/5")
                } uppercase tracking-[0.2em] font-bold ${
                  activeTheme.text.muted
                }`}
              >
                {t("study.answerLabel")}
              </span>
              {!isDemo && showAnswer && (
                <ListenButton
                  audio={audio}
                  activeTheme={activeTheme}
                  className="absolute right-0 top-0"
                />
              )}
            </div>

            {/* Main Content Area */}
            <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3 w-full px-2 pt-4 overflow-y-auto">
              {showAnswer && (
                <p
                  className={`font-semibold ${
                    activeTheme.text.primary
                  } text-center break-words leading-snug ${
                    isDemo ? "text-lg md:text-xl" : "text-2xl md:text-5xl"
                  }`}
                >
                  {card?.back}
                </p>
              )}
              {showAnswer && response != null && (
                <div className="w-full flex flex-col items-center gap-1 min-h-0">
                  <span
                    className={`text-[10px] uppercase tracking-[0.2em] font-bold ${activeTheme.text.muted}`}
                  >
                    {t("study.answer.yours")}
                  </span>
                  {mode === "freehand" ? (
                    <img
                      src={response}
                      alt={t("study.answer.handwritten")}
                      className="max-h-32 md:max-h-40 max-w-full object-contain"
                    />
                  ) : (
                    <p
                      className={`text-lg md:text-2xl font-semibold text-center break-words ${
                        isCorrect ? "text-emerald-500" : "text-red-500"
                      }`}
                    >
                      {isCorrect ? "✓ " : "✗ "}
                      {response || t("study.answer.blank")}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="shrink-0 flex items-center justify-center h-12 md:h-14 pt-2">
              {showAnswer &&
                (allowRating ? (
                  <RatingButtons onRate={handleRate} variant={variant} />
                ) : (
                  <button
                    onClick={handleNext}
                    className={`inline-flex items-center rounded-full font-semibold ${activeTheme.button.secondary} ${activeTheme.text.secondary} transition-all duration-300 hover:shadow-md active:scale-95 px-5 py-2.5 text-xs md:px-6 md:py-3 md:text-base`}
                  >
                    {t("study.next")}
                    <FontAwesomeIcon
                      icon={faFastForward}
                      className="w-3.5 h-3.5 ml-1.5 md:w-4 md:h-4 md:ml-2"
                    />
                  </button>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlipCard;
