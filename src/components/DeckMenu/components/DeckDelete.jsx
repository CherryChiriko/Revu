// src/components/DeckMenu/components/DeckDelete.jsx
import React from "react";
import ConfirmationDialog from "../../General/ui/ConfirmationDialog";
import { useTranslation } from "react-i18next";

export default function DeckDelete({
  deckData,
  activeTheme,
  onConfirm,
  onCancel,
}) {
  const { t } = useTranslation();
  if (!deckData) return null;
  // Official decks are only hidden from the owner's profile (see utils/removeDeck.js)
  const official = Boolean(deckData.is_official);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-4 backdrop-blur-[2px]"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
      onClick={onCancel}
    >
      <div
        className={`w-full max-w-sm rounded-xl md:rounded-2xl border p-4 md:p-6 shadow-2xl flex flex-col text-left ${activeTheme.background.secondary} ${activeTheme.border.card}`}
        onClick={(e) => e.stopPropagation()}
      >
        <ConfirmationDialog
          activeTheme={activeTheme}
          variant="danger"
          title={
            official
              ? t("deckMenu.removeTitle", { name: deckData.name })
              : deckData.name
                ? t("deckMenu.deleteTitle", { name: deckData.name })
                : t("deckMenu.deleteThis")
          }
          description={t(official ? "deckMenu.removeDescription" : "deckMenu.deleteDescription")}
          confirmText={t(official ? "deckMenu.removeDeck" : "deckMenu.deleteDeck")}
          cancelText={t("common.cancel")}
          onConfirm={onConfirm}
          onCancel={onCancel}
        />
      </div>
    </div>
  );
}
