import { TIER_LIMITS } from "../utils/tierLimits";

// The one place for prices and plan contents: revu-website imports this file and the plans.* copy.
// Prices must match the Stripe prices (STRIPE_PRICE_*) and the Google Play products.
// Display copy (name, badge, description, features.<key>, CTA) lives in src/locales/*.json under plans.<id>.
// Prices are numbers in `currency`, formatted per locale with lib/format.formatPrice.
export const PLAN_CURRENCY = "USD";

// Imported cards a month on Free. Also enforced by import_deck() in sql/partial_import_migration.sql.
export const FREE_IMPORT_LIMIT = 200;

export const plans = [
  {
    id: "free",
    priceMonthly: 0,
    priceAnnual: 0,
    period: "month",
    importLimit: FREE_IMPORT_LIMIT,
    features: [
      { key: "decks" },
      { key: "standard" },
      { key: "characters", count: TIER_LIMITS.FREE.MAX_CHARACTER_PRACTICE_CARDS },
      { key: "engine" },
      { key: "imports", count: FREE_IMPORT_LIMIT },
      { key: "weak", count: TIER_LIMITS.FREE.MAX_WEAK_CARDS },
      { key: "stats" },
      { key: "themes" },
    ],
    ctaVariant: "secondary",
    highlighted: false,
  },
  {
    id: "pro",
    priceMonthly: 5.99,
    priceAnnual: 44.99,
    period: "month",
    importLimit: Infinity,
    features: [
      { key: "characters" },
      { key: "weak" },
      { key: "imports" },
      { key: "analytics" },
      { key: "audio" },
      { key: "look" },
    ],
    ctaVariant: "accent",
    highlighted: true,
  },
  {
    id: "lifetime",
    priceMonthly: 119,
    priceAnnual: 119,
    period: "one-time",
    importLimit: Infinity,
    features: [
      { key: "everything" },
      { key: "oneTime" },
      { key: "launchPrice" },
      { key: "support" },
    ],
    ctaVariant: "primary",
    highlighted: false,
  },
];

const pro = plans.find((plan) => plan.id === "pro");
export const ANNUAL_SAVINGS = 1 - pro.priceAnnual / (pro.priceMonthly * 12);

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
