// Google Play billing via RevenueCat, used only inside the native Android app.
// Google Play policy forbids selling digital goods there through Stripe.
// Entitlements reach Supabase through the `revenuecat-webhook` edge function,
// which writes plan_id / subscription_status to profiles (same columns Stripe uses).
import { Capacitor } from "@capacitor/core";
import { Purchases } from "@revenuecat/purchases-capacitor";

const ANDROID_PACKAGE = "com.chiriko747.revu";

// Package identifiers in the RevenueCat "current" offering.
const PACKAGE_IDS = {
  "pro:monthly": "$rc_monthly",
  "pro:annual": "$rc_annual",
  lifetime: "$rc_lifetime",
};

export const isNativeBilling = () => Capacitor.isNativePlatform();

let configuredFor = null;

async function ensureConfigured(userId) {
  if (configuredFor === userId) return;
  const apiKey = process.env.REACT_APP_REVENUECAT_ANDROID_KEY;
  if (!apiKey) throw new Error("REACT_APP_REVENUECAT_ANDROID_KEY is not set.");
  if (configuredFor === null) {
    // appUserID = Supabase user id, so webhook events map straight to profiles.id
    await Purchases.configure({ apiKey, appUserID: userId });
  } else {
    await Purchases.logIn({ appUserID: userId });
  }
  configuredFor = userId;
}

const isCancelled = (err) =>
  err?.userCancelled === true || String(err?.code) === "1";

// Google Play requires in-app prices to match the purchase sheet (local currency, tax included),
// so Android shows these strings instead of the USD prices in data/plans.js.
// Returns { "pro:monthly": "5,99 €", "pro:annual": …, lifetime: … }; missing products are left out.
export async function getNativePrices(userId) {
  await ensureConfigured(userId);
  const { current } = await Purchases.getOfferings();
  return Object.fromEntries(
    Object.entries(PACKAGE_IDS).flatMap(([key, id]) => {
      const pkg = current?.availablePackages?.find((p) => p.identifier === id);
      return pkg ? [[key, pkg.product.priceString]] : [];
    }),
  );
}

// Returns "purchased" or "cancelled"; throws on real errors.
export async function purchaseNative(userId, planId, billingCycle) {
  await ensureConfigured(userId);
  const key = planId === "lifetime" ? "lifetime" : `${planId}:${billingCycle}`;
  const packageId = PACKAGE_IDS[key];
  if (!packageId) throw new Error(`No Play product for plan "${key}".`);

  const { current } = await Purchases.getOfferings();
  const aPackage = current?.availablePackages?.find(
    (p) => p.identifier === packageId,
  );
  if (!aPackage) throw new Error(`Package ${packageId} missing from offering.`);

  try {
    await Purchases.purchasePackage({ aPackage });
    return "purchased";
  } catch (err) {
    if (isCancelled(err)) return "cancelled";
    throw err;
  }
}

export async function restoreNative(userId) {
  await ensureConfigured(userId);
  return Purchases.restorePurchases();
}

// Play subscriptions are managed in the Play Store, not the Stripe portal.
export const PLAY_SUBSCRIPTIONS_URL = `https://play.google.com/store/account/subscriptions?package=${ANDROID_PACKAGE}`;
