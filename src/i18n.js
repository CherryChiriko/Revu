// src/i18n.js — i18next setup (same conventions as revu-website). To add a language:
// create src/locales/<code>.json, import it below, and add it to `resources` and SUPPORTED_LANGUAGES.
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import en from "./locales/en.json";
import fr from "./locales/fr.json";

export const SUPPORTED_LANGUAGES = [
  { code: "en", label: "EN", name: "English" },
  { code: "fr", label: "FR", name: "Français" },
];

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { en: { translation: en }, fr: { translation: fr } },
    fallbackLng: "en",
    supportedLngs: SUPPORTED_LANGUAGES.map((l) => l.code),
    nonExplicitSupportedLngs: true, // fr-CA, fr-BE → fr
    load: "languageOnly",
    interpolation: { escapeValue: false }, // React already escapes
    detection: {
      order: ["localStorage", "navigator", "htmlTag"],
      lookupLocalStorage: "revu.lang",
      caches: ["localStorage"],
    },
    returnNull: false,
  });

const syncHtmlLang = (lng) => {
  document.documentElement.lang = lng;
  document.documentElement.dir = i18n.dir(lng);
};
syncHtmlLang(i18n.resolvedLanguage || "en");
i18n.on("languageChanged", (lng) => syncHtmlLang(i18n.resolvedLanguage || lng));

// Device language, ignoring any saved choice: what profiles.language = NULL means.
export const systemLanguage = () => {
  const codes = SUPPORTED_LANGUAGES.map((l) => l.code);
  const match = (navigator.languages ?? [navigator.language])
    .map((l) => l?.slice(0, 2).toLowerCase())
    .find((l) => codes.includes(l));
  return match ?? "en";
};

// Current UI locale for Intl helpers used outside React components.
export const currentLocale = () => i18n.resolvedLanguage || "en";

export default i18n;
