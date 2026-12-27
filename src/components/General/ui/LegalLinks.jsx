import React from "react";
import { useTranslation } from "react-i18next";
import { PRIVACY_URL, TERMS_URL } from "../../../utils/links";

export default function LegalLinks({ activeTheme }) {
  const { t } = useTranslation();
  return (
    <p className={`text-xs ${activeTheme.text.secondary}`}>
      <a href={TERMS_URL} target="_blank" rel="noreferrer" className="underline">
        {t("legal.terms")}
      </a>
      {" · "}
      <a href={PRIVACY_URL} target="_blank" rel="noreferrer" className="underline">
        {t("legal.privacy")}
      </a>
    </p>
  );
}
