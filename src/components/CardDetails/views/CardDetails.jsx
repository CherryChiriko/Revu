// src/components/DeckDetails/views/CardDetails.jsx
import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBan,
  faCircleCheck,
  faPencil,
  faCheck,
  faTrashCan,
  faArrowRotateLeft,
} from "@fortawesome/free-solid-svg-icons";
import { useCardDetails } from "../hooks/useCardDetails";
import { CardEdit } from "../components/CardEdit";
import { CardInfo } from "../components/CardInfo";
import { ModalTemplate } from "../../General/ui/ModalTemplate";
import { inputCls } from "../../General/ui/FormField";
import ConfirmationDialog from "../../General/ui/ConfirmationDialog";

export default function CardDetails(props) {
  const { studyMode, activeTheme, onClose, userId } = props;

  const [currentCard, setCurrentCard] = useState(props.card);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [isProcessingConfirm, setIsProcessingConfirm] = useState(false);

  useEffect(() => {
    setCurrentCard(props.card);
  }, [props.card]);

  const {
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
    onUpdate: (updatedCard) => {
      if (updatedCard) {
        setCurrentCard(updatedCard);
      }
      if (props.handleCardUpdate) props.handleCardUpdate(updatedCard);
      if (props.onUpdate) props.onUpdate(updatedCard);
    },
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
      return confirmTarget === "delete" ? "Deleting..." : "Resetting...";
    }
    return "Confirm";
  };

  return (
    <ModalTemplate
      isOpen={true}
      onClose={isEditing ? cancelEditing : onClose}
      title="Card Details"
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
            activeTheme={activeTheme}
            inputCls={inputCls}
          />
        ) : (
          <>
            <CardInfo card={currentCard} isC={isC} activeTheme={activeTheme} />

            {/* Edit + Suspend — stack on mobile */}
            <div className="flex flex-col md:flex-row gap-2">
              <button
                type="button"
                onClick={startEditing}
                className={`flex-1 py-2.5 px-3 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${activeTheme.border.secondary} ${activeTheme.text.secondary} hover:${activeTheme.background.canvas}`}
              >
                <FontAwesomeIcon icon={faPencil} className="text-xs" />
                Edit
              </button>

              <button
                type="button"
                onClick={toggleSuspension}
                disabled={isToggling || !userId}
                className={`flex-1 py-2.5 px-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 ${
                  currentCard.suspended
                    ? "bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25"
                    : "bg-amber-500/15 text-amber-400 hover:bg-amber-500/25"
                }`}
              >
                <FontAwesomeIcon
                  icon={currentCard.suspended ? faCircleCheck : faBan}
                  className="text-xs"
                />
                {isToggling
                  ? "Updating…"
                  : currentCard.suspended
                    ? "Reactivate"
                    : "Suspend"}
              </button>
            </div>

            {/* Danger Zone */}
            <div className="pt-4 border-t">
              <p
                className={`text-[10px] md:text-xs uppercase tracking-wider mb-3 ${activeTheme.text.danger}`}
              >
                Danger Zone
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
                  Reset Progress
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmTarget("delete")}
                  className={`py-2.5 px-3 rounded-xl ${activeTheme.button.danger} font-bold flex items-center justify-center gap-1.5`}
                >
                  <FontAwesomeIcon icon={faTrashCan} />
                  Delete Card
                </button>
              </div>
            </div>
          </>
        )}

        {/* Action tray */}
        <div className="pt-2 space-y-2">
          {(toggleError || saveError) && (
            <p className={`text-xs ${activeTheme.text.danger} text-center`}>
              {toggleError || saveError}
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
              {isSaving ? "Saving Changes…" : "Save Changes"}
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
                ? "Delete Card Permanently?"
                : "Reset Spaced Repetition?"
            }
            description={
              confirmTarget === "delete"
                ? "This completely removes the card and its historical memory weight scores from this deck. This action cannot be reversed."
                : "This will wipe out current scheduler patterns, intervals, and history, reverting the card back into a fresh 'New' deck status state."
            }
            confirmText={getConfirmButtonText()}
            cancelText="Cancel"
            isConfirmDisabled={isProcessingConfirm}
            onCancel={() => !isProcessingConfirm && setConfirmTarget(null)}
            onConfirm={handleConfirmAction}
          />
        )}
      </div>
    </ModalTemplate>
  );
}
