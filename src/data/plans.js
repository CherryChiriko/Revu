// Display copy (name, badge, description, features, CTA) lives in src/locales/*.json under plans.<id>.
// Prices are numbers in `currency`, formatted per locale with lib/format.formatPrice.
export const PLAN_CURRENCY = "USD";

export const plans = [
  {
    id: "free",
    priceMonthly: 0,
    priceAnnual: 0,
    period: "month",
    importLimit: 200,
    ctaVariant: "secondary",
    highlighted: false,
  },
  {
    id: "pro",
    priceMonthly: 4.99,
    priceAnnual: 39.99,
    period: "month",
    importLimit: Infinity,
    ctaVariant: "accent",
    highlighted: true,
  },
  {
    id: "lifetime",
    priceMonthly: 89,
    priceAnnual: 89,
    period: "one-time",
    importLimit: Infinity,
    ctaVariant: "primary",
    highlighted: false,
  },
];

// Mirrors the Postgres enums in sql/plan_enums_migration.sql.
// PLAN = what the user has access to right now. Only webhooks change it.
export const PLAN = Object.freeze({
  FREE: "free",
  PRO: "pro",
  LIFETIME: "lifetime",
});

// SUB_STATUS = why they have it. Free users are NONE or EXPIRED; paid users are the rest.
export const SUB_STATUS = Object.freeze({
  NONE: "none", //          never paid
  ACTIVE: "active", //      paid, renews (lifetime is always active)
  CANCELING: "canceling", // still Pro, ends at period end, won't renew
  PAST_DUE: "past_due", //  payment failed, still Pro while the store retries
  EXPIRED: "expired", //    was Pro, it ended → back on Free
});

export const DEFAULT_PLAN_ID = PLAN.FREE;

export const PLAN_IDS = plans.map((plan) => plan.id);
