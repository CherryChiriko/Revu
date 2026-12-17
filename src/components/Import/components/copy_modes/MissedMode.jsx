import { useTranslation } from "react-i18next";
export function MissedMode({ logic, activeTheme }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <p
          className={`text-sm sm:text-xs font-semibold uppercase tracking-wider ${activeTheme.text.muted}`}
        >
          {t("import.missed.limit")}
        </p>
        <span
          className={`text-base sm:text-sm font-bold ${activeTheme.text.primary}`}
        >
          {t("common.cardCount", { count: logic.missedLimit })}
        </span>
      </div>
      <input
        type="range"
        min={5}
        max={100}
        step={5}
        value={logic.missedLimit}
        onChange={(e) => logic.setMissedLimit(Number(e.target.value))}
        className="w-full accent-indigo-500 h-6 sm:h-auto"
      />
      <p className={`text-sm sm:text-xs ${activeTheme.text.muted} mt-1`}>
        {t("import.missed.body", { count: logic.missedLimit })}
      </p>
    </div>
  );
}
