import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "../../../utils/supabaseClient";
import { FormField, inputCls } from "../../General/ui/FormField";
import { ModalTemplate } from "../../General/ui/ModalTemplate";

// Reports land in deck_reports (sql/safety_migration.sql). onSent(hidden) runs once it is saved.
export default function ReportDeckModal({ deckId, publisherId, userId, activeTheme, onClose, onSent }) {
  const { t } = useTranslation();
  const [reason, setReason] = useState("");
  const [hide, setHide] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | sending | error

  const send = async (e) => {
    e.preventDefault();
    setStatus("sending");
    const { error } = await supabase.from("deck_reports").upsert({
      user_id: userId,
      deck_id: deckId,
      publisher_id: publisherId,
      reason: reason.trim(),
      hide_publisher: hide,
    });
    if (error) {
      console.error("[ReportDeck] failed:", error);
      return setStatus("error");
    }
    onSent(hide);
  };

  return (
    <ModalTemplate isOpen onClose={onClose} title={t("import.report.title")} activeTheme={activeTheme}>
      <form onSubmit={send} className="space-y-4">
        <FormField
          label={t("import.report.reason")}
          htmlFor="report-reason"
          error={status === "error" ? t("import.report.failed") : null}
          activeTheme={activeTheme}
        >
          <textarea
            id="report-reason"
            rows={4}
            maxLength={1000}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={t("import.report.placeholder")}
            className={inputCls(activeTheme)}
          />
        </FormField>
        <label className={`flex items-center gap-2 text-sm ${activeTheme.text.primary}`}>
          <input type="checkbox" checked={hide} onChange={(e) => setHide(e.target.checked)} />
          {t("import.report.hide")}
        </label>
        <button
          type="submit"
          disabled={!reason.trim() || status === "sending"}
          className={`w-full py-2.5 rounded-xl text-sm font-semibold disabled:opacity-50 ${activeTheme.button.accent2}`}
        >
          {t("import.report.send")}
        </button>
      </form>
    </ModalTemplate>
  );
}
