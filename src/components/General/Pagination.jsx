import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { useTranslation } from "react-i18next";

const MAX_DOTS = 7; // beyond this, collapse into first … neighbours … last

// Page numbers to show, with null for an ellipsis gap. Always at most MAX_DOTS items.
export function pageItems(page, total) {
  if (total <= MAX_DOTS) return Array.from({ length: total }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, null, total];
  if (page >= total - 3) return [1, null, total - 4, total - 3, total - 2, total - 1, total];
  return [1, null, page - 1, page, page + 1, null, total];
}

export default function Pagination({ page, total, onChange, activeTheme, className = "" }) {
  const { t } = useTranslation();
  if (total <= 1) return null;

  const arrow = (disabled) =>
    `flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-full ${activeTheme.button.secondary} ${activeTheme.text.secondary} ${disabled ? "opacity-50 cursor-not-allowed" : "hover:shadow-lg"}`;

  return (
    <div className={`flex items-center justify-center gap-4 ${className}`}>
      <button type="button" onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label={t("tour.previous")} className={arrow(page <= 1)}>
        <FontAwesomeIcon icon={faArrowLeft} className="text-sm" />
      </button>
      <div className={`flex items-center gap-1.5 ${activeTheme.text.secondary}`}>
        {pageItems(page, total).map((p, i) =>
          p === null ? (
            <span key={`gap${i}`} aria-hidden="true" className="text-xs opacity-50 leading-none">…</span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => onChange(p)}
              aria-label={t("common.pageOf", { page: p, total })}
              aria-current={page === p ? "page" : undefined}
              className={`h-2 rounded-full bg-current transition-all duration-200 ${page === p ? "w-6 opacity-90" : "w-2 opacity-30 hover:opacity-60"}`}
            />
          ),
        )}
      </div>
      <button type="button" onClick={() => onChange(page + 1)} disabled={page >= total} aria-label={t("tour.next")} className={arrow(page >= total)}>
        <FontAwesomeIcon icon={faArrowRight} className="text-sm" />
      </button>
    </div>
  );
}
