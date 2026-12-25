// src/components/Study/views/StudySession.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import { useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectActiveTheme } from "../../../slices/themeSlice";
import { selectActiveDeck, selectDecks } from "../../../slices/deckSlice";
import { selectUserProfile } from "../../../slices/userSlice";
import useStudySession from "../hooks/useStudySession";
import SessionMode from "./SessionMode";
import PaywallModal from "../../Paywall/PaywallModal";
import { useCharacterPracticeAccess } from "../../../hooks/useCharacterPracticeAccess";
import LoadingSpinner from "../../General/ui/LoadingSpinner";
import { useTranslation } from "react-i18next";

const StudySession = () => {
  const { t } = useTranslation();
  const renderCount = React.useRef(0);
  renderCount.current++;
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const params = searchParams.get("mode");

  const activeTheme = useSelector(selectActiveTheme);
  const activeDeck = useSelector(selectActiveDeck);
  const allDecks = useSelector(selectDecks);

  const navMode = params ?? (activeDeck?.due > 0 ? "review" : "learn");

  const profile = useSelector(selectUserProfile);
  const session = useStudySession({
    deck: activeDeck,
    navMode,
    userId: profile?.id,
  });
  const { status, cards, error } = session;
  const { canStartPractice } = useCharacterPracticeAccess();

  if (!allDecks || allDecks.length === 0) {
    return (
      <div
        className={`h-[100dvh] flex flex-col items-center justify-center p-4 md:p-6 text-center ${activeTheme.background.app}`}
      >
        <div className="max-w-md space-y-6">
          <div className="flex justify-center">
            <div className="relative w-20 h-24 border-2 border-dashed border-neutral-400 rounded-xl flex items-center justify-center opacity-40">
              <span className="text-2xl font-light">+</span>
              <div className="absolute top-1 left-1 w-full h-full border-2 border-dashed border-neutral-400 rounded-xl -z-10 translate-x-2 translate-y-2 opacity-50"></div>
            </div>
          </div>

          <div className="space-y-2">
            <h2
              className={`text-xl md:text-2xl font-bold tracking-tight ${activeTheme.text.primary}`}
            >
              {t("study.empty.title")}
            </h2>
            <p
              className={`text-sm max-w-xs mx-auto ${activeTheme.text.secondary}`}
            >
              {t("study.empty.body")}
            </p>
          </div>

          <button
            onClick={() => navigate("/decks?action=create")}
            className="inline-flex items-center justify-center px-5 py-3 md:py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg shadow-md hover:shadow-lg transform active:scale-95 transition-all duration-200"
          >
            {t("study.empty.cta")}
          </button>
        </div>
      </div>
    );
  }

  if (!activeDeck) {
    return (
      <div
        className={`h-[100dvh] flex flex-col items-center justify-center px-4 ${activeTheme.background.app}`}
      >
        <p
          className={`${activeTheme.text.primary} text-lg md:text-xl mb-4 text-center`}
        >
          {t("study.noActiveDeck")}
        </p>
        <button
          onClick={() => navigate("/decks")}
          className={`flex items-center px-4 py-3 md:py-2 border rounded-lg ${activeTheme.text.muted} hover:${activeTheme.text.primary} transition-colors duration-200`}
        >
          {t("study.returnToDecks")}
        </button>
      </div>
    );
  }

  // The summary of the session that used up the limit stays visible.
  if (
    session.isCharacterLearn &&
    !canStartPractice &&
    !session.sessionFinished
  ) {
    return (
      <div className={`h-[100dvh] ${activeTheme.background.app}`}>
        <PaywallModal
          isOpen
          onClose={() => navigate("/decks")}
          activeTheme={activeTheme}
          title={t("study.complete.limitTitle")}
          description={t("study.complete.limitDescription")}
        />
      </div>
    );
  }

  if ((status === "loading" || status === "idle") && !session.sessionFinished) {
    return (
      <div
        className={`h-[100dvh] flex items-center justify-center px-4 ${activeTheme.background.app}`}
      >
        <LoadingSpinner
          label={t("study.loadingDeck", { name: activeDeck.name })}
        />
      </div>
    );
  }

  if (status === "failed" || error) {
    return (
      <div
        className={`h-[100dvh] flex items-center justify-center px-4 ${activeTheme.background.app}`}
      >
        <p
          className={`${activeTheme.text.primary} text-lg md:text-xl text-center`}
        >
          {t("study.loadError")}
        </p>
      </div>
    );
  }

  if (
    (status === "succeeded" && cards.length > 0 && navMode) ||
    session.sessionFinished
  ) {
    return (
      <div
        className={`h-[100dvh] w-full flex flex-col flex-1 min-h-0 ${activeTheme.background.app}`}
      >
        <SessionMode
          mode={navMode}
          activeTheme={activeTheme}
          activeDeck={activeDeck}
          session={session}
        />
      </div>
    );
  }

  if (status === "succeeded") {
    return (
      <div
        className={`h-[100dvh] flex flex-col items-center justify-center px-4 text-center ${activeTheme.background.app}`}
      >
        <p
          className={`${activeTheme.text.primary} text-xl md:text-2xl font-bold`}
        >
          {t("study.caughtUp.title")}
        </p>
        <p
          className={`${activeTheme.text.secondary} text-lg md:text-xl mt-2 mb-4`}
        >
          {t("study.caughtUp.body", { name: activeDeck.name })}
        </p>
        <button
          onClick={() => navigate("/decks")}
          className={`flex items-center py-2 ${activeTheme.text.muted} hover:${activeTheme.text.primary} transition-colors duration-200`}
        >
          {t("study.returnToDecks")}
        </button>
      </div>
    );
  }
};

export default StudySession;
