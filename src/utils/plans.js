import { DEFAULT_PLAN_ID, PLAN, SUB_STATUS, plans } from "../data/plans";
import i18n from "../i18n";
import { formatDate as formatLocaleDate } from "../lib/format";

export const getPlanById = (planId) =>
  plans.find((plan) => plan.id === planId) ??
  plans.find((plan) => plan.id === DEFAULT_PLAN_ID);

export const getCurrentBillingMonth = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

export function normalizeSubscription(profile) {
  if (!profile) {
    return {
      planId: PLAN.FREE,
      status: SUB_STATUS.NONE,
      plan: getPlanById(PLAN.FREE),
      importedCardsThisMonth: 0,
    };
  }

  const planId = getPlanById(profile.plan_id).id;
  const matchedPlan = getPlanById(planId);

  return {
    planId,
    status: profile.subscription_status || SUB_STATUS.NONE,
    plan: matchedPlan,
    // counter from a previous month no longer applies
    importedCardsThisMonth:
      profile.import_usage_month === getCurrentBillingMonth()
        ? profile.imported_cards_this_month || 0
        : 0,
    importUsageMonth: profile.import_usage_month || null,
  };
}

export const hasUnlimitedImports = (plan) => plan?.importLimit === Infinity;

export const getRemainingImports = (profile) => {
  const subscription = normalizeSubscription(profile);
  if (hasUnlimitedImports(subscription.plan)) return Infinity;
  return Math.max(
    0,
    subscription.plan.importLimit - subscription.importedCardsThisMonth,
  );
};

export const getImportLimitMessage = (profile, requestedCount) => {
  const subscription = normalizeSubscription(profile);
  if (hasUnlimitedImports(subscription.plan)) return null;

  const remaining = getRemainingImports(profile);
  if (requestedCount <= remaining) return null;

  return i18n.t("plans.importLimitMessage", {
    limit: subscription.plan.importLimit,
    count: remaining,
  });
};

const DAY_MS = 1000 * 60 * 60 * 24;

// One reading of the billing columns for every screen: state + message keys.
// Copy is resolved at render time with expiryCopy(status, t) so it follows the UI language.
export function getExpiryStatus(profile) {
  const { planId, status } = normalizeSubscription(profile);
  const periodEnd = profile?.pro_current_period_end
    ? new Date(profile.pro_current_period_end)
    : null;
  const daysLeft = periodEnd
    ? Math.max(0, Math.ceil((periodEnd - new Date()) / DAY_MS))
    : null;

  if (planId === PLAN.LIFETIME) return { state: "lifetime", key: "lifetime" };

  switch (status) {
    case SUB_STATUS.EXPIRED:
      return { state: "expired", periodEnd, key: periodEnd ? "expired" : "expiredNoDate" };
    case SUB_STATUS.PAST_DUE:
      return { state: "past_due", periodEnd, key: "pastDue" };
    case SUB_STATUS.CANCELING:
      return { state: "canceling", periodEnd, daysLeft, key: "canceling" };
    case SUB_STATUS.ACTIVE:
      if (planId === PLAN.FREE) break;
      return {
        state: daysLeft != null && daysLeft <= 7 ? "renewing_soon" : "active",
        periodEnd,
        daysLeft,
        key: periodEnd ? "active" : "activeNoDate",
      };
    default:
      break;
  }
  return { state: "none", key: null };
}

// Localized { label, detail } for a getExpiryStatus() result.
export function expiryCopy(status, t) {
  if (!status?.key) return { ...status, label: null, detail: null };
  const date = status.periodEnd
    ? formatLocaleDate(status.periodEnd, { day: "numeric", month: "short", year: "numeric" })
    : "";
  return {
    ...status,
    label: t(`billing.${status.key}.label`),
    detail: t(`billing.${status.key}.detail`, { date, count: status.daysLeft ?? 0 }),
  };
}
