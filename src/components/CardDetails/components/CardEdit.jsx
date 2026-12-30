import React from "react";
import { FormField } from "../../General/ui/FormField";
import { hasCJKCharacter } from "../../../utils/cjkValidation";
import { useTranslation } from "react-i18next";

export function CardEdit({
  editFront,
  setEditFront,
  editBack,
  setEditBack,
  editReading,
  setEditReading,
  editQuizOptions,
  setEditQuizOptions,
  isC,
  language,
  activeTheme,
  inputCls,
}) {
  const { t } = useTranslation();
  const isJapanese = language === "Japanese";
  const baseInputCls = inputCls(activeTheme);

  return (
    <div className="space-y-4 md:space-y-5">
      <FormField label={t("cardInfo.front")} activeTheme={activeTheme}>
        <input
          type="text"
          value={editFront}
          onChange={(e) => setEditFront(e.target.value)}
          placeholder={
            isC
              ? t("cardEdit.frontPlaceholderC")
              : t("cardEdit.frontPlaceholder")
          }
          className={`${baseInputCls} resize-none text-base md:text-sm`}
          autoFocus
          autoComplete="off"
          enterKeyHint="next"
        />
        {isC && editFront.trim() !== "" && !hasCJKCharacter(editFront) && (
          <p className={`text-xs ${activeTheme.text.danger} mt-1`}>
            {t("cardEdit.needsCJK")}
          </p>
        )}
      </FormField>

      <FormField label={t("cardInfo.back")} activeTheme={activeTheme}>
        <textarea
          value={editBack}
          onChange={(e) => setEditBack(e.target.value)}
          placeholder={t("cardEdit.backPlaceholder")}
          rows={3}
          className={`${baseInputCls} resize-none text-base md:text-sm`}
        />
      </FormField>

      {!isC && (
        <FormField
          label={t("cardEdit.quizOptions")}
          hint={t("cardEdit.quizOptionsHint")}
          activeTheme={activeTheme}
        >
          <input
            type="text"
            value={editQuizOptions}
            onChange={(e) => setEditQuizOptions(e.target.value)}
            placeholder={t("cardEdit.quizOptionsPlaceholder")}
            className={`${baseInputCls} resize-none text-base md:text-sm`}
            autoComplete="off"
          />
        </FormField>
      )}

      {isC && (
        <FormField
          label={t(isJapanese ? "cardEdit.readingJa" : "cardEdit.reading")}
          hint={t(isJapanese ? "addCard.readingHintJa" : "cardEdit.readingHint")}
          activeTheme={activeTheme}
        >
          <input
            type="text"
            value={editReading}
            onChange={(e) => setEditReading(e.target.value)}
            placeholder={t(isJapanese ? "addCard.readingPlaceholderJa" : "cardEdit.readingPlaceholder")}
            className={`${baseInputCls} resize-none text-base md:text-sm`}
            autoComplete="off"
            enterKeyHint="done"
          />
        </FormField>
      )}
    </div>
  );
}
