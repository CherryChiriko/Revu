import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSquarePlus,
  faLayerGroup,
  faArrowRight,
  faStore,
} from "@fortawesome/free-solid-svg-icons";
import { useTranslation, Trans } from "react-i18next";
import { useNavigate } from "react-router-dom";

const Step0 = ({ activeTheme, logic, onSelectNew, onSelectExisting }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const MODES = [
    {
      id: "new",
      icon: faSquarePlus,
      title: t("import.step0.new"),
      description: t("import.step0.newDesc"),
    },
    {
      id: "existing",
      icon: faLayerGroup,
      title: t("import.step0.existing"),
      description: t("import.step0.existingDesc"),
    },
    {
      id: "premade",
      icon: faStore,
      title: t("import.step0.premade"),
      description: t("import.step0.premadeDesc"),
      onClick: () => navigate("/decks/browse"), // no file to upload, so it leaves the wizard
    },
  ];

  const isNextDisabled =
    !logic.importMode ||
    (logic.importMode === "existing" && !logic.targetDeckId);

  return (
    <div className="space-y-5 sm:space-y-4">
      <div className="mb-2">
        <h2
          className={`text-xl sm:text-2xl font-bold flex items-center gap-2 ${activeTheme.text.primary}`}
        >
          <FontAwesomeIcon icon={faLayerGroup} className="w-5 h-5" />
          {t("import.step0.title")}
        </h2>
        <p className={`${activeTheme.text.secondary} text-sm mt-2`}>
          {t("import.step0.body")}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {MODES.map((mode) => {
          const isSelected = logic.importMode === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              onClick={mode.onClick ?? (() => logic.setImportMode(mode.id))}
              className={`text-left flex flex-col gap-3 rounded-xl border p-5 transition-all duration-200 outline-none min-h-[120px] active:scale-[0.98]
                ${
                  isSelected
                    ? `${activeTheme.border.primary} ring-2 ring-offset-2 ${activeTheme.ring}`
                    : activeTheme.border.muted
                }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors shrink-0
                ${
                  isSelected
                    ? `${activeTheme.background.accent1} ${activeTheme.text.activeButton}`
                    : `${activeTheme.background.light} ${activeTheme.text.muted}`
                }`}
              >
                <FontAwesomeIcon icon={mode.icon} className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className={`font-semibold ${activeTheme.text.primary}`}>
                  {mode.title}
                </p>
                <p className={`text-sm mt-1 ${activeTheme.text.muted}`}>
                  {mode.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {logic.importMode === "existing" && (
        <div className="mt-6 space-y-2">
          <label
            htmlFor="target-deck"
            className={`block text-sm font-semibold ${activeTheme.text.primary}`}
          >
            Target deck <span className={activeTheme.text.danger}>*</span>
          </label>
          <div className="relative">
            <FontAwesomeIcon
              icon={faLayerGroup}
              className={`absolute left-3 top-1/2 -translate-y-1/2 text-xs pointer-events-none ${activeTheme.text.muted}`}
            />
            <select
              id="target-deck"
              value={logic.targetDeckId}
              onChange={(e) => logic.setTargetDeckId(e.target.value)}
              className={`w-full rounded-xl py-3 sm:py-2.5 px-3.5 pl-8 text-base border outline-none appearance-none transition-all
    ${activeTheme.background.canvas} ${activeTheme.text.primary}
    ${activeTheme.border.secondary} ${activeTheme.ring}`}
            >
              <option value="" disabled>
                {t("import.chooseDeck")}
              </option>
              {logic.allDecks.filter((d) => !d.is_linked).map((d) => (
                <option key={d.deck_id} value={d.deck_id}>
                  {d.name} · {d.language} · Mode {d.study_mode}
                </option>
              ))}
            </select>
          </div>
          {logic.targetDeck && (
            <p className={`text-xs ${activeTheme.text.muted}`}>
              <Trans
                i18nKey="import.step0.appendInfo"
                values={{
                  name: logic.targetDeck.name,
                  mode: logic.targetDeck.study_mode,
                  count: logic.targetDeck.cards_count ?? 0,
                }}
                components={{
                  b: (
                    <span
                      className={`font-semibold ${activeTheme.text.primary}`}
                    />
                  ),
                }}
              />
            </p>
          )}
        </div>
      )}

      <div className="flex justify-end mt-6 sm:mt-8">
        <button
          onClick={() => {
            if (logic.importMode === "new") onSelectNew();
            else if (logic.importMode === "existing" && logic.targetDeckId)
              onSelectExisting();
          }}
          disabled={isNextDisabled}
          className={`px-4 py-3.5 sm:py-2 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed min-h-12 sm:min-h-0 text-base sm:text-sm flex items-center justify-center gap-2 active:scale-95 transition-transform`}
        >
          {t("import.nextUpload")}
          <FontAwesomeIcon icon={faArrowRight} />
        </button>
      </div>
    </div>
  );
};

export default Step0;
