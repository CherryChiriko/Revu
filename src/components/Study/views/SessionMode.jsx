import React, { useEffect, useState, useRef, useMemo } from "react";
import { selectCards } from "../../../slices/cardSlice";
import { ANSWER_SESSION_MODES } from "../../../utils/constants";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import CardRenderer from "../../Study/components/Card/CardRenderer";
import SessionComplete from "../components/Modals/SessionComplete";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faCircleQuestion,
  faVolumeHigh,
  faVolumeXmark,
} from "@fortawesome/free-solid-svg-icons";
import { Bar } from "../../General/ui/Bar";
import { selectSettings } from "../../../slices/settingsSlice";
import { selectTodayActivity } from "../../../slices/activitySlice";
import {
  selectUserProfile,
  selectIsProUser,
  completeTutorial,
} from "../../../slices/userSlice";
import { preloadCardAudio } from "../../../hooks/useCardAudio";
import { useDeckAutoPlay } from "../../../hooks/useDeckAutoPlay";
import LoadingSpinner from "../../General/ui/LoadingSpinner";
import StudyTutorial from "../../Tutorial/components/StudyTutorial";
import { useTranslation } from "react-i18next";

const SessionMode = ({ mode, activeTheme, activeDeck, session }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const profile = useSelector(selectUserProfile);
  const isPro = useSelector(selectIsProUser);
  const settings = useSelector(selectSettings);
  const studiedToday = useSelector(selectTodayActivity).cardsStudied;
  const autoFlipEnabled = settings.autoflipModeA ?? false;
  const autoFlipDelay = (settings.autoflipSpeed ?? 3) * 1000;
  const strokeAnimationSpeed = settings.characterAnimationSpeed ?? 1;
  const allCards = useSelector(selectCards);
  const quizPool = useMemo(
    () =>
      allCards.filter((c) => c.deck_id === activeDeck?.id).map((c) => c.back),
    [allCards, activeDeck?.id],
  );

  const [showTutorial, setShowTutorial] = useState(false);
  const [autoPlay, toggleAutoPlay] = useDeckAutoPlay(activeDeck);
  const [soundNotice, setSoundNotice] = useState(null);

  useEffect(() => {
    if (!soundNotice) return;
    const timer = setTimeout(() => setSoundNotice(null), 4000);
    return () => clearTimeout(timer);
  }, [soundNotice]);

  const handleToggleSound = () => {
    setSoundNotice(t(autoPlay ? "study.soundOffNotice" : "study.soundOnNotice"));
    toggleAutoPlay();
  };
  const soundLabel = t(autoPlay ? "study.muteDeck" : "study.unmuteDeck");

  useEffect(() => {
    if (!profile) return;
    const hasFinishedGeneralTour =
      profile.completed_tutorials?.general === true;
    const hasSeenDashboardTour = profile.completed_tutorials?.decks === true;
    if (hasFinishedGeneralTour && !hasSeenDashboardTour) {
      const timer = setTimeout(() => setShowTutorial(true), 800);
      return () => clearTimeout(timer);
    }
  }, [profile]);

  const closeTutorial = () => {
    setShowTutorial(false);
    dispatch(completeTutorial("decks"));
  };

  const {
    currentCard,
    currentPhase,
    progress,
    cards,
    sessionFinished,
    onReveal,
    handleRate,
    handlePassComplete,
    handleCharacterComplete,
    exitSession,
    status,
  } = session;

  useEffect(() => {
    if (!autoPlay || !currentCard) return;
    const next = cards.indexOf(currentCard) + 1;
    cards
      .slice(next, next + 5)
      .forEach((c) => preloadCardAudio(c, activeDeck?.language, isPro));
  }, [cards, currentCard, autoPlay, activeDeck?.language, isPro]);

  const cardIdentifier = currentCard?.card_id || currentCard?.id;
  const [previousCardId, setPreviousCardId] = useState(cardIdentifier);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const transitionTimeoutRef = useRef(null);

  useEffect(() => {
    if (!isTransitioning) return;
    if (transitionTimeoutRef.current) {
      clearTimeout(transitionTimeoutRef.current);
      transitionTimeoutRef.current = null;
    }
    if (cardIdentifier && cardIdentifier !== previousCardId) {
      setIsTransitioning(false);
      setPreviousCardId(cardIdentifier);
      return;
    }
    transitionTimeoutRef.current = setTimeout(() => {
      setIsTransitioning(false);
      transitionTimeoutRef.current = null;
    }, 1000);

    return () => {
      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current);
      }
    };
  }, [isTransitioning, cardIdentifier, previousCardId]);

  // Called as a function, not rendered as a component: its buttons would remount
  // (and lose keyboard focus) on every render.
  function renderSessionHeader({ title, progress }) {
    const gradientFrom = activeTheme?.gradients?.from || "from-indigo-500";
    const gradientTo = activeTheme?.gradients?.to || "to-purple-500";

    return (
      <header
        className={`mt-1 md:mt-4 ${activeTheme.background.secondary} rounded-2xl shadow-md border ${activeTheme.border.card} overflow-hidden relative shrink-0`}
      >
        <div
          className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${gradientFrom} ${gradientTo}`}
        />

        <div className="relative p-2 md:p-3 min-w-0">
          <button
            onClick={exitSession}
            aria-label={t("study.exit")}
            className={`absolute left-3 md:left-4 top-1/2 -translate-y-1/2 group inline-flex items-center justify-center shrink-0 w-10 h-10 md:w-auto md:h-9 md:px-3 rounded-xl border transition-all ${activeTheme.border.secondary} ${activeTheme.text.secondary} hover:${activeTheme.background.canvas} active:scale-95`}
          >
            <FontAwesomeIcon
              icon={faArrowLeft}
              className="text-sm md:text-xs transition-transform group-hover:-translate-x-0.5"
            />
            <span className="hidden md:inline ml-2 text-sm font-semibold">
              {t("study.back")}
            </span>
          </button>

          <div className="flex flex-col items-center text-center min-w-0 px-20 md:px-24">
            <h1
              className={`text-base sm:text-lg md:text-xl font-extrabold tracking-tight truncate ${activeTheme.text.primary}`}
            >
              {title}
            </h1>
            {mode && (
              <p
                className={`text-xs ${activeTheme.text.muted} truncate capitalize`}
              >
                {t(`study.modes.${mode}`, { defaultValue: mode })}
              </p>
            )}
            {progress && (
              <div className="w-full max-w-[180px] md:max-w-[220px]">
                <Bar
                  activeTheme={activeTheme}
                  current={progress.current}
                  total={progress.total}
                  compact
                />
              </div>
            )}
          </div>
        </div>

        <div className="absolute right-1 md:right-4 top-1/2 -translate-y-1/2 flex items-center">
          <button
            type="button"
            onClick={handleToggleSound}
            title={soundLabel}
            aria-label={soundLabel}
            className={`inline-flex items-center justify-center w-10 h-10 ${
              autoPlay ? activeTheme.text.secondary : activeTheme.text.danger
            }`}
          >
            <FontAwesomeIcon
              icon={autoPlay ? faVolumeHigh : faVolumeXmark}
              className="w-4 h-4"
            />
          </button>
          <button
            type="button"
            onClick={() => setShowTutorial(true)}
            title={t("study.showAround")}
            aria-label={t("study.showAround")}
            className={`inline-flex items-center justify-center w-10 h-10 ${activeTheme.text.secondary}`}
          >
            <FontAwesomeIcon icon={faCircleQuestion} className="w-4 h-4" />
          </button>
        </div>
      </header>
    );
  }

  if (sessionFinished) {
    return (
      <div
        className={`h-full flex-1 flex flex-col items-center justify-center ${activeTheme.background.app} text-center px-4`}
      >
        <SessionComplete
          isOpen={sessionFinished}
          studiedCount={studiedToday}
          onGoBack={session.exitStudy}
          onLearnMore={session.restartSession}
          activeTheme={activeTheme}
          isLoading={status === "loading"}
          isCharacterLearn={session.isCharacterLearn}
          isWeak={mode === "weak"}
        />
      </div>
    );
  }

  if (status === "loading" || isTransitioning) {
    return (
      <div
        className={`h-full flex-1 ${activeTheme.background.app} ${activeTheme.text.primary} w-full px-0 md:px-4`}
      >
        <div className="max-w-screen-xl mx-auto h-full flex flex-col justify-center space-y-4 md:space-y-6">
          {renderSessionHeader({ title: activeDeck?.name || "Session" })}
          <LoadingSpinner label={t("study.loadingCards")} />
        </div>
      </div>
    );
  }

  if (!cards.length) {
    return (
      <div
        className={`h-full flex-1 flex flex-col items-center justify-center px-0 md:px-4 ${activeTheme.background.app} text-center`}
      >
        <h3
          className={`text-xl md:text-2xl font-semibold mb-3 ${activeTheme.text.primary}`}
        >
          {t("study.noCards")}
        </h3>
        <button
          onClick={() => navigate("/decks")}
          className={`flex items-center py-2 ${activeTheme.text.muted} hover:${activeTheme.text.primary} transition-colors duration-200`}
        >
          {t("study.returnToDecks")}
        </button>
      </div>
    );
  }

  if (!currentCard) return null;

  return (
    <div className="w-full h-full flex-1 min-h-0 px-2 md:px-4 select-none flex flex-col">
      <div className="max-w-screen-xl mx-auto w-full h-full flex-1 min-h-0 flex flex-col justify-between gap-2 md:gap-4 pb-2 md:pb-4">
        <div className="relative shrink-0">
          {renderSessionHeader({ title: activeDeck.name, progress })}
          <div
            role="status"
            className="absolute inset-x-0 top-full z-20 mt-2 flex justify-center pointer-events-none"
          >
            {soundNotice && (
              <p
                className={`max-w-sm px-4 py-2 rounded-xl border shadow-lg text-xs text-center ${activeTheme.background.secondary} ${activeTheme.border.card} ${activeTheme.text.primary}`}
              >
                {soundNotice}
              </p>
            )}
          </div>
        </div>

        <div className="flex-1 min-h-0 w-full flex flex-col items-center justify-center px-0 md:px-6 py-2 md:py-4">
          <CardRenderer
            key={cardIdentifier}
            card={currentCard}
            study_mode={activeDeck.study_mode}
            phase={currentPhase}
            activeTheme={activeTheme}
            displayState={currentPhase?.displayState}
            allowRating={currentPhase?.allowRating}
            onReveal={onReveal}
            onRate={handleRate}
            onPassComplete={handlePassComplete}
            onCharacterComplete={handleCharacterComplete}
            autoFlipEnabled={autoFlipEnabled}
            autoFlipDelay={autoFlipDelay}
            strokeAnimationSpeed={strokeAnimationSpeed}
            language={activeDeck.language}
            answerMode={
              ANSWER_SESSION_MODES.includes(mode)
                ? mode
                : currentPhase?.displayState === "quiz" && activeDeck?.study_mode !== "C"
                  ? activeDeck?.answer_mode || "flip"
                  : "flip"
            }
            quizPool={quizPool}
            autoPlay={autoPlay}
          />
        </div>
      </div>
      {showTutorial && (
        <StudyTutorial activeTheme={activeTheme} onClose={closeTutorial} />
      )}
    </div>
  );
};

export default SessionMode;
