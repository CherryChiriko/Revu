import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faExclamationCircle,
  faArrowRight,
  faArrowLeft,
  faEye,
  faLayerGroup,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import { CHARACTER_LANGUAGES } from "../../../utils/constants";
import { useTranslation } from "react-i18next";

// sentinel option value; its label is translated
const ADD_LANGUAGE = "Add new language...";

const Step4 = ({ activeTheme, logic, onNext, onBack }) => {
  const { t } = useTranslation();
  if (logic.importMode === "existing") {
    return (
      <div className="space-y-5 sm:space-y-4">
        <div className="mb-2">
          <h2
            className={`text-xl sm:text-2xl font-bold flex items-center gap-2 ${activeTheme.text.primary}`}
          >
            <FontAwesomeIcon icon={faEye} className="w-5 h-5" />
            {t("import.step4.confirmTitle")}
          </h2>
          <p className={`${activeTheme.text.secondary} text-sm mt-2`}>
            {t("import.step4.confirmBody")}
          </p>
        </div>

        <div
          className={`rounded-xl border ${activeTheme.border.card} ${activeTheme.background.canvas} divide-y ${activeTheme.border.card}`}
        >
          <div className="px-4 sm:px-5 py-4 flex items-start sm:items-center gap-3">
            <FontAwesomeIcon
              icon={faLayerGroup}
              className={`${activeTheme.text.muted} w-4 h-4 shrink-0 mt-0.5 sm:mt-0`}
            />
            <div className="min-w-0">
              <p
                className={`text-xs font-semibold uppercase tracking-wider ${activeTheme.text.muted}`}
              >
                {t("import.step4.target")}
              </p>
              <p
                className={`font-semibold ${activeTheme.text.primary} truncate`}
              >
                {logic.targetDeck?.name}
              </p>
              <p className={`text-xs ${activeTheme.text.muted}`}>
                {t("import.step4.modeCount", {
                  mode: logic.targetDeck?.study_mode,
                  count: logic.targetDeck?.cards_count ?? 0,
                })}
              </p>
            </div>
          </div>
          <div className="px-4 sm:px-5 py-4">
            <p
              className={`text-xs font-semibold uppercase tracking-wider ${activeTheme.text.muted}`}
            >
              {t("import.step4.toAppend")}
            </p>
            <p
              className={`text-2xl font-extrabold mt-1 ${activeTheme.text.primary}`}
            >
              {logic.allCards.length}
            </p>
            <p className={`text-xs ${activeTheme.text.muted} mt-1`}>
              {t("import.step4.fromFile", { name: logic.selectedFile?.name })}
            </p>
          </div>
          <div className="px-4 sm:px-5 py-4">
            <p className={`text-xs ${activeTheme.text.muted}`}>
              ✓ {t("import.step4.safe")}
            </p>
          </div>
        </div>

        {logic.importLimitMessage && (
          <div className="flex items-start gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-500">
            <FontAwesomeIcon
              icon={faTriangleExclamation}
              className="mt-0.5 shrink-0"
            />
            <span>{logic.importLimitMessage}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row justify-between gap-3 mt-6">
          <button
            onClick={onBack}
            className={`px-4 py-3.5 sm:py-2 rounded-lg font-semibold min-h-12 sm:min-h-0 text-base sm:text-sm flex items-center justify-center gap-2 active:scale-95 transition-transform`}
          >
            <FontAwesomeIcon icon={faArrowLeft} />
            {t("common.back")}
          </button>
          <button
            onClick={onNext}
            disabled={
              logic.allCards.length === 0 || Boolean(logic.importLimitMessage)
            }
            className={`px-4 py-3.5 sm:py-2 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed min-h-12 sm:min-h-0 text-base sm:text-sm flex items-center justify-center gap-2 active:scale-95 transition-transform
              bg-gradient-to-r ${activeTheme.gradients.from} ${activeTheme.gradients.to} text-white`}
          >
            Add {logic.allCards.length} cards
            <FontAwesomeIcon icon={faArrowRight} />
          </button>
        </div>
      </div>
    );
  }

  const getLanguageOptions = () => {
    switch (logic.selectedStudyType) {
      case 1:
        return [...logic.existingLanguages, ADD_LANGUAGE];
      case 2:
        return CHARACTER_LANGUAGES;
      default:
        return [ADD_LANGUAGE];
    }
  };
  const languageOptions = getLanguageOptions();

  return (
    <div className="space-y-5 sm:space-y-4">
      <div className="mb-2">
        <h2
          className={`text-xl sm:text-2xl font-bold flex items-center gap-2 ${activeTheme.text.primary}`}
        >
          <FontAwesomeIcon icon={faEye} className="w-5 h-5" />
          {t("import.step4.title")}
        </h2>
        <p className={`${activeTheme.text.secondary} text-sm mt-2`}>
          {t("import.step4.body")}
        </p>
      </div>

      <div className="space-y-5 sm:space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label
              htmlFor="deck-name"
              className={`block ${activeTheme.text.primary} text-sm font-medium`}
            >
              Deck Name <span className="text-red-500">*</span>
            </label>
            <input
              id="deck-name"
              type="text"
              value={logic.deckSettings.name || ""}
              onChange={(e) =>
                logic.setDeckSettings({
                  ...logic.deckSettings,
                  name: e.target.value,
                })
              }
              onBlur={logic.checkDeckNameExists}
              placeholder={t("import.deckNamePlaceholder")}
              className={`block w-full ${activeTheme.background.canvas} ${activeTheme.text.secondary} rounded-lg py-3 sm:py-2.5 px-3 focus:outline-none focus:ring-2 ${activeTheme.ring.input} text-base`}
              autoComplete="off"
              enterKeyHint="next"
            />
            {logic.isNameTaken && (
              <div className="flex items-start gap-2 text-red-500 text-sm">
                <FontAwesomeIcon
                  icon={faExclamationCircle}
                  className="shrink-0 mt-0.5"
                />
                <span>{logic.uploadError}</span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label
              htmlFor="deck-language"
              className={`block ${activeTheme.text.primary} text-sm font-medium`}
            >
              Language{" "}
              {logic.selectedStudyType === 2 && (
                <span className="text-red-500">*</span>
              )}
            </label>
            {logic.isAddingLanguage ? (
              <div className="relative">
                <input
                  id="deck-language"
                  type="text"
                  value={logic.deckSettings.language || ""}
                  onChange={(e) =>
                    logic.setDeckSettings({
                      ...logic.deckSettings,
                      language: e.target.value,
                    })
                  }
                  placeholder={t("import.step4.newLanguage")}
                  className={`block w-full ${activeTheme.background.canvas} ${activeTheme.text.secondary} rounded-lg py-3 sm:py-2.5 px-3 focus:outline-none focus:ring-2 ${activeTheme.ring.input} text-base`}
                  autoComplete="off"
                />
                <button
                  type="button"
                  onClick={() => logic.setIsAddingLanguage(false)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-sm sm:text-xs text-blue-500 hover:underline px-2 py-1"
                >
                  {t("common.cancel")}
                </button>
              </div>
            ) : (
              <div className="relative">
                <select
                  id="deck-language"
                  value={logic.deckSettings.language || ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === ADD_LANGUAGE) logic.setIsAddingLanguage(true);
                    else
                      logic.setDeckSettings({
                        ...logic.deckSettings,
                        language: val,
                      });
                  }}
                  className={`block w-full ${activeTheme.background.canvas} ${activeTheme.text.secondary} rounded-lg py-3 sm:py-2.5 px-3 focus:outline-none focus:ring-2 ${activeTheme.ring.input} text-base appearance-none`}
                >
                  <option value="" disabled>
                    {t("deckMeta.selectLanguage")}
                  </option>
                  {languageOptions.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang === ADD_LANGUAGE
                        ? t("import.step4.addLanguage")
                        : lang}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="deck-description"
            className={`block ${activeTheme.text.primary} text-sm font-medium`}
          >
            {t("deckMeta.description")}
          </label>
          <textarea
            id="deck-description"
            value={logic.deckSettings.description || ""}
            onChange={(e) =>
              logic.setDeckSettings({
                ...logic.deckSettings,
                description: e.target.value,
              })
            }
            placeholder={t("import.step4.descriptionPlaceholder")}
            rows={3}
            className={`block w-full ${activeTheme.background.canvas} ${activeTheme.text.secondary} rounded-lg py-3 sm:py-2.5 px-3 focus:outline-none focus:ring-2 ${activeTheme.ring.input} text-base resize-none`}
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="deck-tags"
            className={`block ${activeTheme.text.primary} text-sm font-medium`}
          >
            {t("import.tags")}
          </label>
          <input
            id="deck-tags"
            type="text"
            value={logic.deckSettings.tags || ""}
            onChange={(e) =>
              logic.setDeckSettings({
                ...logic.deckSettings,
                tags: e.target.value,
              })
            }
            onBlur={(e) => {
              const rawValue = e.target.value;
              if (!rawValue.trim()) return;

              const tagArray = rawValue
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean);
              const uniqueTags = [];
              const seen = new Set();

              tagArray.forEach((tag) => {
                const lower = tag.toLowerCase();
                if (!seen.has(lower)) {
                  seen.add(lower);
                  uniqueTags.push(tag);
                }
              });

              logic.setDeckSettings({
                ...logic.deckSettings,
                tags: uniqueTags.join(", "),
              });
            }}
            placeholder={t("import.step4.tagsPlaceholder")}
            className={`block w-full ${activeTheme.background.canvas} ${activeTheme.text.secondary} rounded-lg py-3 sm:py-2.5 px-3 focus:outline-none focus:ring-2 ${activeTheme.ring.input} text-base`}
            autoComplete="off"
            enterKeyHint="done"
          />
        </div>

        <div
          className={`rounded-lg p-4 border ${activeTheme.border.card} ${activeTheme.background.canvas}`}
        >
          <h4 className={`font-semibold mb-3 ${activeTheme.text.primary}`}>
            {t("import.step4.summary")}
          </h4>
          <div className={`text-sm ${activeTheme.text.secondary} space-y-1`}>
            <p>
              • {t("import.step4.file", { name: logic.selectedFile?.name })}
            </p>
            <p>
              •{" "}
              {t("import.step4.cardsToImport", {
                count: logic.allCards.length,
              })}
            </p>
          </div>
        </div>

        {logic.importLimitMessage && (
          <div className="flex items-start gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-500">
            <FontAwesomeIcon
              icon={faTriangleExclamation}
              className="mt-0.5 shrink-0"
            />
            <span>{logic.importLimitMessage}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row justify-between gap-3 mt-6">
          <button
            onClick={onBack}
            className={`px-4 py-3.5 sm:py-2 rounded-lg font-semibold min-h-12 sm:min-h-0 text-base sm:text-sm flex items-center justify-center gap-2 active:scale-95 transition-transform`}
          >
            <FontAwesomeIcon icon={faArrowLeft} />
            {t("import.backToMap")}
          </button>
          <button
            onClick={onNext}
            disabled={
              logic.isCheckingName ||
              logic.isNameTaken ||
              !logic.deckSettings.name ||
              (logic.selectedStudyType === 2 &&
                !CHARACTER_LANGUAGES.includes(logic.deckSettings.language)) ||
              Boolean(logic.importLimitMessage)
            }
            className={`px-4 py-3.5 sm:py-2 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed min-h-12 sm:min-h-0 text-base sm:text-sm flex items-center justify-center gap-2 active:scale-95 transition-transform`}
          >
            {t("import.step4.confirm")}
            <FontAwesomeIcon icon={faArrowRight} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Step4;
