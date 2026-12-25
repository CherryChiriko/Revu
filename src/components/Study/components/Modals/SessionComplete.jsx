import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faSpinner } from "@fortawesome/free-solid-svg-icons";
import { useCharacterPracticeAccess } from "../../../../hooks/useCharacterPracticeAccess";
import PaywallModal from "../../../Paywall/PaywallModal";
import { useTranslation, Trans } from "react-i18next";

export default function SessionComplete({
  isOpen,
  studiedCount,
  onGoBack,
  onLearnMore,
  activeTheme,
  isLoading = false,
  isCharacterLearn = false,
  isWeak = false,
}) {
  const [showPaywall, setShowPaywall] = useState(false);
  const { t } = useTranslation();

  // Destructure canStartPractice directly from the hook
  const { canStartPractice, isPro } = useCharacterPracticeAccess();

  const handleLearnMoreClick = () => {
    if (isLoading) return;

    // Block only if it's Character Learn mode AND the user cannot start another practice
    // or if this was the week's free Weak Cards session
    if ((isCharacterLearn && !canStartPractice) || (isWeak && !isPro)) {
      setShowPaywall(true);
      return;
    }

    onLearnMore();
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div
              className={`${activeTheme.background.secondary} rounded-3xl p-6 sm:p-8 shadow-2xl text-center w-full max-w-sm border ${activeTheme.border.card}`}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2, delay: 0.05 }}
                className="text-5xl mb-4 select-none"
              >
                🎉
              </motion.div>

              <h1
                className={`${activeTheme.text.primary} text-xl sm:text-2xl font-bold mb-2`}
              >
                {t("study.complete.title")}
              </h1>

              <p
                className={`${activeTheme.text.secondary} text-base sm:text-lg mb-6`}
              >
                <Trans
                  i18nKey="study.complete.studied"
                  count={studiedCount}
                  components={{ b: <span className="font-bold" /> }}
                />
              </p>

              <div className="flex flex-col gap-3">
                <motion.button
                  onClick={handleLearnMoreClick}
                  disabled={isLoading}
                  whileTap={!isLoading ? { scale: 0.98 } : undefined}
                  className={`py-3 px-4 rounded-xl font-semibold text-sm transition-all
                    ${
                      isLoading
                        ? "opacity-70 cursor-wait"
                        : "hover:brightness-110"
                    }
                    ${activeTheme.button.accent} ${
                    activeTheme.text.activeButton
                  }`}
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <FontAwesomeIcon
                        icon={faSpinner}
                        className="animate-spin w-4 h-4"
                      />
                      {t("study.loadingCards")}
                    </span>
                  ) : (
                    t("study.complete.learnMore")
                  )}
                </motion.button>

                <button
                  onClick={onGoBack}
                  className={`flex items-center justify-center py-3 px-4 rounded-xl text-sm font-medium transition-colors
                    ${activeTheme.text.muted} hover:${activeTheme.text.primary}`}
                >
                  <FontAwesomeIcon
                    icon={faArrowLeft}
                    className="w-4 h-4 mr-2"
                  />
                  {t("common.goBack")}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <PaywallModal
        isOpen={showPaywall}
        onClose={() => setShowPaywall(false)}
        activeTheme={activeTheme}
        title={t(isWeak ? "decks.weakPaywall.title" : "study.complete.limitTitle")}
        description={t(
          isWeak ? "decks.weakPaywall.description" : "study.complete.limitDescription",
        )}
      />
    </>
  );
}
