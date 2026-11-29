import { useCallback, useEffect } from "react";
import { useSelector } from "react-redux";
import en from "./locales/en";
import fr from "./locales/fr";

// To add a language: create locales/<code>.js with the same keys as en.js and register it here.
export const LANGUAGES = {
  en: { label: "English", strings: en },
  fr: { label: "Français", strings: fr },
};

export const detectLanguage = () => {
  const preferred =
    typeof navigator === "undefined" ? [] : navigator.languages ?? [navigator.language];
  const match = preferred
    .map((tag) => String(tag).toLowerCase().split("-")[0])
    .find((code) => code in LANGUAGES);
  return match ?? "en";
};

// Missing keys fall back to English, then to the key itself, so untranslated strings still render.
export const translate = (language, key, vars) => {
  const text = LANGUAGES[language]?.strings[key] ?? en[key] ?? key;
  return vars ? text.replace(/\{(\w+)\}/g, (m, name) => vars[name] ?? m) : text;
};

export const useT = () => {
  const language = useSelector((state) => state.settings.uiLanguage);
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  return useCallback((key, vars) => translate(language, key, vars), [language]);
};
