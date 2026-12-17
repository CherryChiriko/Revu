import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";
import { useTranslation, Trans } from "react-i18next";

export function ConvertModeToC({ activeTheme }) {
  const { t } = useTranslation();
  return (
    <div
      className={`flex items-start gap-2.5 text-sm sm:text-xs px-3 py-3 sm:py-2.5`}
    >
      <FontAwesomeIcon
        icon={faTriangleExclamation}
        className={`mt-0.5 shrink-0 ${activeTheme.text.muted}`}
      />
      <div
        className={`${activeTheme.text.muted} text-pretty flex flex-col gap-1`}
      >
        <p>
          <Trans
            i18nKey="import.toC.fields"
            components={{
              b: (
                <span className={`font-semibold ${activeTheme.text.primary}`} />
              ),
            }}
          />
        </p>
        <p>{t("import.toC.pinyin")}</p>
        <p>{t("import.toC.skipped")}</p>
      </div>
    </div>
  );
}
