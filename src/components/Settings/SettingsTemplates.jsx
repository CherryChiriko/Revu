import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck } from "@fortawesome/free-solid-svg-icons";
import { useTranslation } from "react-i18next";

export function Toggle({ checked, onChange, label, description, activeTheme }) {
  return (
    <label className="flex items-center justify-between gap-4 cursor-pointer">
      <span>
        <span className="block text-sm md:text-base font-semibold">
          {label}
        </span>
        <span
          className={`${activeTheme.text.muted} text-[11px] md:text-xs mt-1 md:mt-3 block`}
        >
          {description}
        </span>
      </span>
      <span
        className={`relative inline-flex h-7 w-12 shrink-0 rounded-full transition-colors ${
          checked
            ? activeTheme.background.accent1
            : activeTheme.background.track
        }`}
      >
        <input
          type="checkbox"
          className="sr-only"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </span>
    </label>
  );
}

export function SegmentButton({ active, children, onClick, activeTheme }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-2.5 py-1.5 md:px-3 md:py-2 rounded-lg text-xs md:text-sm font-semibold transition ${
        active
          ? `bg-gradient-to-r ${activeTheme.gradients.from} ${activeTheme.gradients.to} ${activeTheme.text.activeButton} shadow`
          : `${activeTheme.text.secondary} ${activeTheme.link.hoverBg}`
      }`}
    >
      {children}
    </button>
  );
}

export function LabelledSlider({
  icon,
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
  activeTheme,
}) {
  return (
    <label className="block">
      <span className="flex items-center justify-between gap-4">
        <span className="text-sm md:text-base font-semibold">
          {icon && <FontAwesomeIcon icon={icon} className="mr-2" />}
          {label}
        </span>
        <span
          className={`${activeTheme.text.secondary} text-xs md:text-sm tabular-nums`}
        >
          {format(value)}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full mt-3"
      />
    </label>
  );
}

export function FieldRow({
  label,
  inputProps,
  onSave,
  status,
  error,
  success,
  activeTheme,
}) {
  const { t } = useTranslation();
  const btnText = {
    idle: t("common.save"),
    saving: t("common.saving"),
    saved: t("common.saved"),
    error: t("common.tryAgain"),
  }[status];

  return (
    <div className={`rounded-xl p-3 md:p-4 ${activeTheme.background.canvas}`}>
      <label
        className={`block text-[10px] md:text-xs font-semibold uppercase tracking-wider ${activeTheme.text.secondary} mb-2`}
      >
        {label}
      </label>
      <div className="flex gap-2">
        <input
          {...inputProps}
          className={`flex-1 rounded-lg px-3 py-1.5 md:py-2 text-xs md:text-sm border ${activeTheme.border.card} ${activeTheme.background.secondary} ${activeTheme.text.primary} focus:outline-none focus:ring-2 focus:ring-sky-500`}
        />
        <button
          type="button"
          onClick={onSave}
          disabled={status === "saving"}
          className={`px-3 py-1.5 md:py-2 rounded-lg text-xs md:text-sm font-semibold whitespace-nowrap ${
            status === "saved"
              ? "bg-emerald-600/20 text-emerald-400"
              : status === "error"
              ? "bg-red-600/20 text-red-400"
              : activeTheme.button.accent2
          } disabled:opacity-50`}
        >
          {status === "saved" && (
            <FontAwesomeIcon icon={faCheck} className="mr-1" />
          )}
          {btnText}
        </button>
      </div>
      {error && (
        <p className="text-red-400 text-[11px] md:text-xs mt-1.5">{error}</p>
      )}
      {success && (
        <p className="text-emerald-400 text-[11px] md:text-xs mt-1.5">
          {success}
        </p>
      )}
    </div>
  );
}

export function RowLabel({ children, activeTheme }) {
  return (
    <p
      className={`${activeTheme.text.secondary} text-[10px] md:text-xs font-semibold uppercase tracking-wider mb-2`}
    >
      {children}
    </p>
  );
}

export function AvatarThumb({
  url,
  emoji,
  initial,
  color,
  active,
  onClick,
  onRemove,
}) {
  const { t } = useTranslation();
  return (
    <div className="relative group">
      <button
        type="button"
        onClick={onClick}
        className={`w-full aspect-square rounded-xl overflow-hidden flex items-center justify-center font-black text-white transition-all
          ${
            active
              ? "ring-2 ring-sky-400 scale-105 shadow-lg"
              : "opacity-70 hover:opacity-100 hover:scale-105"
          }`}
        style={{ backgroundColor: url ? "transparent" : color ?? "#6366f1" }}
      >
        {url ? (
          <img src={url} alt="" className="w-full h-full object-cover" />
        ) : emoji ? (
          <span className="text-xl md:text-2xl leading-none">{emoji}</span>
        ) : (
          <span className="text-base md:text-lg font-black">{initial}</span>
        )}
      </button>
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          aria-label={t("common.remove")}
          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500 text-white text-[10px] md:text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow"
        >
          ✕
        </button>
      )}
    </div>
  );
}
