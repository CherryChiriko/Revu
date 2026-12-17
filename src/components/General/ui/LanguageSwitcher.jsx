// src/components/General/ui/LanguageSwitcher.jsx — EN/FR toggle for signed-out screens; this device only (localStorage "revu.lang"). Signed-in users pick in Settings → Display.
import { useTranslation } from "react-i18next";
import { SUPPORTED_LANGUAGES } from "../../../i18n";

export default function LanguageSwitcher({ activeTheme, className = "" }) {
  const { t, i18n } = useTranslation();
  const current = i18n.resolvedLanguage;

  return (
    <div
      role="group"
      aria-label={t("settings.display.language")}
      className={`p-1 rounded-xl ${activeTheme.background.canvas} inline-flex flex-wrap gap-1 ${className}`}
    >
      {SUPPORTED_LANGUAGES.map(({ code, name }) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={current === code}
          onClick={() => i18n.changeLanguage(code)}
          className={`min-w-[4.5rem] px-2.5 py-1.5 md:px-3 md:py-2 rounded-lg text-xs md:text-sm font-semibold transition ${
            current === code
              ? `bg-gradient-to-r ${activeTheme.gradients.from} ${activeTheme.gradients.to} ${activeTheme.text.activeButton} shadow`
              : `${activeTheme.text.secondary} ${activeTheme.link.hoverBg}`
          }`}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
