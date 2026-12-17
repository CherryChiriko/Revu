// Locale-aware formatting helpers. Never hand-format prices, numbers or dates.
import { currentLocale } from "../i18n";

export const formatPrice = (amount, currency, locale = currentLocale()) =>
  new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);

export const formatNumber = (n, locale = currentLocale(), options) =>
  new Intl.NumberFormat(locale, options).format(n);

export const formatPercent = (ratio, locale = currentLocale()) =>
  new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(ratio);

export const formatDate = (date, options = { dateStyle: "medium" }, locale = currentLocale()) =>
  new Intl.DateTimeFormat(locale, options).format(date instanceof Date ? date : new Date(date));

// Civil date "YYYY-MM-DD" → localized, without shifting across time zones.
export const formatDateKey = (key, options = { dateStyle: "medium" }, locale = currentLocale()) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d)));
};

export const formatRelative = (value, unit, locale = currentLocale()) =>
  new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(value, unit);

// Duration in seconds → "1 h 5 min" / "5m" style via Intl unit formatting.
export const formatDuration = (seconds = 0, locale = currentLocale()) => {
  const unit = (n, u) => new Intl.NumberFormat(locale, { style: "unit", unit: u, unitDisplay: "narrow" }).format(n);
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return unit(minutes, "minute");
  const h = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem ? `${unit(h, "hour")} ${unit(rem, "minute")}` : unit(h, "hour");
};
