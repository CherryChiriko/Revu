// src/components/DeckDetails/views/CardDetails.jsx
import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPause,
  faPlay,
  faCircleCheck,
  faPencil,
  faCheck,
  faTrashCan,
  faArrowRotateLeft,
} from "@fortawesome/free-solid-svg-icons";
import { useCardDetails } from "../hooks/useCardDetails";
import { useBulkCardActions } from "../../DeckDetails/hooks/useBulkCardActions";
import { canMarkKnown } from "../../../utils/srs";
import { CardEdit } from "../components/CardEdit";
import { CardInfo } from "../components/CardInfo";
import { ModalTemplate } from "../../General/ui/ModalTemplate";
import { inputCls } from "../../General/ui/FormField";
import ConfirmationDialog from "../../General/ui/ConfirmationDialog";
import { useTranslation } from "react-i18next";

export default function CardDetails(props) {
  // isShared: card of an official deck, so it can be edited (for this user only) but not deleted
  const { studyMode, activeTheme, onClose, userId, isShared = false } = props;

  const [currentCard, setCurrentCard] = useState(props.card);
  const { t } = useTranslation();
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [isProcessingConfirm, setIsProcessingConfirm] = useState(false);

  useEffect(() => {
    setCurrentCard(props.card);
  }, [props.card]);

  const handleUpdate = (updatedCard) => {
    if (updatedCard) {
      setCurrentCard(updatedCard);
    }
    if (props.handleCardUpdate) props.handleCardUpdate(updatedCard);
    if (props.onUpdate) props.onUpdate(updatedCard);
  };

  const {
    markKnownMany,
    isProcessing: isMarkingKnown,
    error: knownError,
  } = useBulkCardActions(props);

  const {
    language,
    isEditing,
    editFront,
    setEditFront,
    editBack,
    setEditBack,
    editReading,
    setEditReading,
    editQuizOptions,
    setEditQuizOptions,
    isSaving,
    saveError,
    isToggling,
    toggleError,
    startEditing,
    cancelEditing,
    handleSave,
    toggleSuspension,
    handleDeleteCard,
    handleResetProgress,
  } = useCardDetails({
    ...props,
    card: currentCard,
    onClose,
    onUpdate: handleUpdate,
  });

  const isC = studyMode === "C";

  const handleConfirmAction = async () => {
    setIsProcessingConfirm(true);
    try {
      if (confirmTarget === "delete") {
        await handleDeleteCard();
      } else if (confirmTarget === "reset") {
        await handleResetProgress();
      }
      setConfirmTarget(null);
      if (onClose) onClose();
    } catch (error) {
      console.error("Action failed:", error);
    } finally {
      setIsProcessingConfirm(false);
    }
  };

  const getConfirmButtonText = () => {
    if (isProcessingConfirm) {
      return confirmTarget === "delete"
        ? t("cardDetails.deleting")
        : t("cardDetails.resetting");
    }
    return t("common.confirm");
  };

  return (
    <ModalTemplate
      isOpen={true}
      onClose={isEditing ? cancelEditing : onClose}
      title={t("cardDetails.title")}
      subtitle=""
      activeTheme={activeTheme}
      maxWidth="max-w-md"
    >
      <div className="relative space-y-5 md:space-y-6">
        {isEditing ? (
          <CardEdit
            editFront={editFront}
            setEditFront={setEditFront}
            editBack={editBack}
            setEditBack={setEditBack}
            editReading={editReading}
            setEditReading={setEditReading}
            editQuizOptions={editQuizOptions}
            setEditQuizOptions={setEditQuizOptions}
            isC={isC}
            language={language}
            activeTheme={activeTheme}
            inputCls={inputCls}
          />
        ) : (
          <>
            <CardInfo card={currentCard} isC={isC} activeTheme={activeTheme} />

            {canMarkKnown(currentCard) && (
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => markKnownMany([currentCard], handleUpdate)}
                  disabled={isMarkingKnown || isToggling || !userId}
                  className="w-full py-2.5 px-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  <FontAwesomeIcon icon={faCircleCheck} className="text-xs" />
                  {isMarkingKnown
                    ? t("cardDetails.updating")
                    : t("cardDetails.markKnown")}
                </button>
                <p className={`text-xs text-center ${activeTheme.text.muted}`}>
                  {t("cardDetails.markKnownHint")}
                </p>
              </div>
            )}

            {/* Edit + Pause — stack on mobile */}
            <div className="flex flex-col md:flex-row gap-2">
              <button
                type="button"
                onClick={startEditing}
                className={`flex-1 py-2.5 px-3 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${activeTheme.border.secondary} ${activeTheme.text.secondary} hover:${activeTheme.background.canvas}`}
              >
                <FontAwesomeIcon icon={faPencil} className="text-xs" />
                {t("common.edit")}
              </button>

              <button
                type="button"
                onClick={toggleSuspension}
                disabled={isToggling || isMarkingKnown || !userId}
                className={`flex-1 py-2.5 px-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 ${
                  currentCard.suspended
                    ? "bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25"
                    : `border ${activeTheme.border.secondary} ${activeTheme.text.secondary} hover:${activeTheme.background.canvas}`
                }`}
              >
                <FontAwesomeIcon
                  icon={currentCard.suspended ? faPlay : faPause}
                  className="text-xs"
                />
                {isToggling
                  ? t("cardDetails.updating")
                  : currentCard.suspended
                  ? t("cardDetails.reactivate")
                  : t("cardDetails.suspend")}
              </button>
            </div>
            <p className={`!mt-1.5 text-xs text-center ${activeTheme.text.muted}`}>
              {t(
                currentCard.suspended
                  ? "cardDetails.pausedHint"
                  : "cardDetails.pauseHint",
              )}
            </p>

            {/* Danger Zone */}
            <div className="pt-4 border-t">
              <p
                className={`text-[10px] md:text-xs uppercase tracking-wider mb-3 ${activeTheme.text.danger}`}
              >
                {t("cardDetails.dangerZone")}
              </p>
              <div className="flex flex-col md:flex-row justify-center gap-2 md:gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => setConfirmTarget("reset")}
                  className={`py-2.5 px-3 rounded-xl ${activeTheme.button.danger} font-bold flex items-center justify-center gap-1.5`}
                >
                  <FontAwesomeIcon
                    icon={faArrowRotateLeft}
                    className={activeTheme.text.activeButton}
                  />
                  {t("cardDetails.resetProgress")}
                </button>
                {!isShared && <button
                  type="button"
                  onClick={() => setConfirmTarget("delete")}
                  className={`py-2.5 px-3 rounded-xl ${activeTheme.button.danger} font-bold flex items-center justify-center gap-1.5`}
                >
                  <FontAwesomeIcon icon={faTrashCan} />
                  {t("cardDetails.deleteCard")}
                </button>}
              </div>
            </div>
          </>
        )}

        {/* Action tray */}
        <div className="pt-2 space-y-2">
          {(toggleError || saveError || knownError) && (
            <p className={`text-xs ${activeTheme.text.danger} text-center`}>
              {toggleError || saveError || knownError}
            </p>
          )}
          {isEditing && (
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className={`w-full py-3 md:py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all bg-gradient-to-r ${activeTheme.gradients.from} ${activeTheme.gradients.to} text-white active:scale-[0.98]`}
            >
              <FontAwesomeIcon icon={faCheck} />
              {isSaving ? t("common.saving") : t("common.saveChanges")}
            </button>
          )}
        </div>

        {/* Confirmation overlay */}
        {confirmTarget && (
          <ConfirmationDialog
            activeTheme={activeTheme}
            positionMode="fixed"
            variant={confirmTarget === "delete" ? "danger" : "warning"}
            title={
              confirmTarget === "delete"
                ? t("cardDetails.deleteTitle")
                : t("cardDetails.resetTitle")
            }
            description={
              confirmTarget === "delete"
                ? t("cardDetails.deleteBody")
                : t("cardDetails.resetBody")
            }
            confirmText={getConfirmButtonText()}
            cancelText={t("common.cancel")}
            isConfirmDisabled={isProcessingConfirm}
            onCancel={() => !isProcessingConfirm && setConfirmTarget(null)}
            onConfirm={handleConfirmAction}
          />
        )}
      </div>
    </ModalTemplate>
  );
}
