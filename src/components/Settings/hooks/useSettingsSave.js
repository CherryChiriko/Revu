import { useState } from "react";
import { useTranslation } from "react-i18next";

export function useSettingSave(saveFunction) {
  const { t } = useTranslation();
  const [saveState, setSaveState] = useState("idle"); // idle | saving | saved | error

  const handleSave = async (...args) => {
    setSaveState("saving");
    try {
      await saveFunction(...args);
      setSaveState("saved");
      setTimeout(() => setSaveState("idle"), 1800);
    } catch (err) {
      console.error("Settings save execution error:", err);
      setSaveState("error");
    }
  };

  const saveLabel = {
    idle: t("common.saveChanges"),
    saving: t("common.saving"),
    saved: t("common.saved"),
    error: t("common.tryAgain"),
  }[saveState];

  return { handleSave, saveState, saveLabel };
}

// Local copy of some settings: toggles edit the draft, Save applies it.
export function useSettingsDraft(source) {
  const [draft, setDraft] = useState(source);
  const set = (key, value) => setDraft((d) => ({ ...d, [key]: value }));
  return { draft, set };
}
