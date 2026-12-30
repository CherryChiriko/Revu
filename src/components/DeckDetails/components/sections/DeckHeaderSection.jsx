// src/components/DeckDetails/components/sections/DeckHeaderSection.jsx
import React, { useState } from "react";
import { getDeckCover } from "../../../../utils/deckCover";
import { useDispatch } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faCircleCheck, faTags } from "@fortawesome/free-solid-svg-icons";
import { DeckMenu } from "../../../DeckMenu/components/DeckMenu";
import DeckDelete from "../../../DeckMenu/components/DeckDelete";
import DeckMetaEditor from "../DeckMetaEditor";
import { fetchDecks } from "../../../../slices/deckSlice";
import { removeDeck } from "../../../../utils/removeDeck";
import { STUDY_MODES } from "../../../../utils/constants";
import { useTranslation, Trans } from "react-i18next";

export default function DeckHeaderSection({
  deck,
  deckId,
  activeTheme,
  onBack,
  onDeckDeleted,
  isModified,
  children, // study buttons, bottom right
}) {
  const { t } = useTranslation();
  const gradientFrom = activeTheme?.gradients?.from || "from-indigo-500";
  const gradientTo = activeTheme?.gradients?.to || "to-purple-500";

  const dispatch = useDispatch();
  const [isEditingMeta, setIsEditingMeta] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleteError, setDeleteError] = useState(null);

  const studyMode = deck?.study_mode || "A";
  const totalCardCount = Number(deck?.cards_count || 0);

  const handleDeleteDeck = async () => {
    if (!pendingDelete) return;
    try {
      setDeleteError(null);
      await removeDeck({ ...deck, id: deckId });
      // Leave first: reloading the decks unmounts this screen
      if (onDeckDeleted) onDeckDeleted();
      dispatch(fetchDecks());
    } catch (err) {
      console.error("Delete failed:", err);
      setDeleteError(err.message || t("decks.delete.failedDetail"));
    } finally {
      setPendingDelete(null);
    }
  };

  return (
    <header
      className={`${activeTheme.background.secondary} rounded-2xl shadow-xl border ${activeTheme.border.card} overflow-hidden relative p-4 md:p-6 lg:p-8`}
    >
      <div
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${gradientFrom} ${gradientTo}`}
      />

      {/* Layout is now flex-row on all sizes so the menu stays top-right on mobile */}
      <div className="flex flex-row items-start justify-between gap-2 md:gap-6 w-full">
        <div className="w-full space-y-1 md:space-y-3 min-w-0 flex-1">
          {!isEditingMeta && (
            <div
              className={`flex items-center ${activeTheme.text.accent1} font-semibold text-[10px] md:text-xs uppercase tracking-wider`}
            >
              <button
                type="button"
                onClick={onBack}
                title={t("common.goBack")}
                aria-label={t("common.goBack")}
                className={`-ml-2 -my-1.5 mr-1 flex items-center justify-center w-8 h-8 rounded-full shrink-0 transition-colors ${activeTheme.text.secondary} ${activeTheme.link.hoverBg}`}
              >
                <FontAwesomeIcon icon={faArrowLeft} className="w-3.5 h-3.5" />
              </button>
              {t("deckDetails.title")}
              {(deck?.is_linked || deck?.is_official) && (
                <span
                  className={`ml-2 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 normal-case tracking-normal ${activeTheme.border.secondary}`}
                >
                  <FontAwesomeIcon icon={faCircleCheck} />
                  {t(
                    isModified
                      ? "deckDetails.shared.modified"
                      : "import.browse.official",
                  )}
                </span>
              )}
            </div>
          )}

          {isEditingMeta ? (
            <DeckMetaEditor
              deck={deck}
              deckId={deckId}
              activeTheme={activeTheme}
              dispatch={dispatch}
              onSaved={() => setIsEditingMeta(false)}
              onCancel={() => setIsEditingMeta(false)}
            />
          ) : (
            <div className="w-full space-y-2 md:space-y-3">
              <h1
                className={`text-xl md:text-2xl lg:text-4xl font-extrabold text-balance leading-tight tracking-tight break-words ${activeTheme.text.primary}`}
              >
                <span aria-hidden="true" className="mr-2">
                  {getDeckCover(deck)}
                </span>
                {deck?.name ?? t("deckDetails.title")}
              </h1>

              {deck?.description && (
                <p
                  className={`text-xs md:text-sm md:pl-2 max-w-3xl leading-relaxed text-pretty break-words ${activeTheme.text.secondary}`}
                >
                  {deck.description}
                </p>
              )}

              {deck?.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 md:pl-2">
                  {deck.tags.map((tag) => (
                    <span
                      key={tag}
                      className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-gray-500/5 border ${activeTheme.border.secondary} ${activeTheme.text.muted}`}
                    >
                      <FontAwesomeIcon
                        icon={faTags}
                        className="text-[9px] opacity-60"
                      />
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <p
                className={`text-[11px] md:text-xs md:pl-2 ${activeTheme.text.muted}`}
              >
                <Trans
                  i18nKey="deckDetails.mode"
                  values={{
                    mode: t(`studyMode.${studyMode}`, {
                      defaultValue: STUDY_MODES[studyMode] || studyMode,
                    }),
                  }}
                  components={{ b: <span className="font-bold" /> }}
                />
                {deck?.language && <>&nbsp;·&nbsp;{deck.language}</>}
                &nbsp;·&nbsp;
                <span className="tabular-nums">
                  {t("common.cardCount", { count: totalCardCount })}
                </span>
              </p>
            </div>
          )}
        </div>

        {!isEditingMeta && (
          /* pt-1 on mobile aligns the menu trigger with the text-xl title baseline */
          <div className="shrink-0 pt-1 sm:pt-6">
            <DeckMenu
              deck={deck}
              activeTheme={activeTheme}
              onEdit={() => setIsEditingMeta(true)}
              onDelete={() => setPendingDelete(deck)}
            />
          </div>
        )}
      </div>

      {!isEditingMeta && children && (
        <div className="mt-4 sm:flex sm:justify-end">{children}</div>
      )}

      {deleteError && (
        <p role="alert" className="mt-3 text-sm text-red-500">
          {t("decks.delete.failed")}: {deleteError}
        </p>
      )}

      <DeckDelete
        deckData={pendingDelete}
        activeTheme={activeTheme}
        onConfirm={handleDeleteDeck}
        onCancel={() => setPendingDelete(null)}
      />
    </header>
  );
}
