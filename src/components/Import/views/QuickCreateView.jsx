import React from "react";
import { useNavigate } from "react-router-dom";
import { ModalTemplate } from "../../General/ui/ModalTemplate";
import { NewDeck } from "../components/NewDeck";
import { CopyDeck } from "../components/CopyDeck";
import { useTranslation } from "react-i18next";

export default function QuickCreateView({ activeTheme, mode, onClose }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  if (mode !== "new" && mode !== "clone") return null;

  const handleDeckCreated = (deckId) => {
    onClose();
    navigate(`/decks/${deckId}`);
  };

  const isNew = mode === "new";

  return (
    <ModalTemplate
      isOpen={true}
      onClose={onClose}
      title={isNew ? t("import.quick.new") : t("import.quick.fromDeck")}
      subtitle={
        isNew ? t("import.quick.newDesc") : t("import.quick.fromDeckDesc")
      }
      activeTheme={activeTheme}
    >
      {isNew ? (
        <NewDeck activeTheme={activeTheme} onCreated={handleDeckCreated} />
      ) : (
        <CopyDeck activeTheme={activeTheme} onCreated={handleDeckCreated} />
      )}
    </ModalTemplate>
  );
}
