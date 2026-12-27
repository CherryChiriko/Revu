import { useState } from "react";
import { useSelector } from "react-redux";
import { Browser } from "@capacitor/browser";
import { supabase } from "../utils/supabaseClient";
import { PLAN_IDS } from "../data/plans";
import { isLifetimeSoldOut } from "./useLifetimeSoldOut";
import { selectUserProfile } from "../slices/userSlice";
import {
  isNativeBilling,
  purchaseNative,
  restoreNative,
  PLAY_SUBSCRIPTIONS_URL,
} from "../utils/nativeBilling";

// Plans that can actually be bought. Blocks unreleased ids such as "ai".
const PURCHASABLE = PLAN_IDS.filter((id) => id !== "free");

export function useUpgradeToPro() {
  const [status, setStatus] = useState("idle"); // idle | redirecting | error
  // A subscription can only be changed where it was bought, whatever device this is
  const paidOnWeb = Boolean(useSelector(selectUserProfile)?.stripe_subscription_id);
  // The Android app may not link to web payments, so there it only says where to go
  const isWebSubOnAndroid = paidOnWeb && isNativeBilling();

  const getValidToken = async () => {
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();

    if (error || !session) {
      throw new Error("You must be logged in to manage your subscription.");
    }

    return session.access_token;
  };

  const startCheckout = async (planId, billingCycle = "monthly") => {
    if (!PURCHASABLE.includes(planId)) {
      console.error(`Checkout refused for unknown plan "${planId}"`);
      setStatus("error");
      return;
    }
    setStatus("redirecting");

    // Android: Google Play billing (Play policy forbids Stripe for digital goods).
    if (isNativeBilling()) {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) throw new Error("You must be logged in to upgrade.");
        // Google Play has no stock limit, so check here (on the web the server does)
        if (planId === "lifetime" && (await isLifetimeSoldOut())) {
          throw new Error("Lifetime is sold out.");
        }
        const result = await purchaseNative(user.id, planId, billingCycle);
        if (result === "cancelled") return setStatus("idle");
        // The webhook updates the profile; reload so the new plan is picked up.
        setTimeout(() => window.location.reload(), 2500);
      } catch (err) {
        console.error("Play purchase error:", err);
        setStatus("error");
      }
      return;
    }

    try {
      const token = await getValidToken();

      const res = await fetch(
        `${process.env.REACT_APP_SUPABASE_URL}/functions/v1/create-checkout-session`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            planId, // PLAN.PRO | PLAN.LIFETIME
            billingCycle, // 'monthly' | 'annual'
          }),
        },
      );

      const { url, error } = await res.json();
      if (error || !url) throw new Error(error || "No checkout URL returned");

      window.location.href = url; // Redirect to Stripe Checkout
    } catch (err) {
      console.error("Checkout error:", err);
      setStatus("error");
    }
  };

  const openBillingPortal = async () => {
    if (isWebSubOnAndroid) return;
    if (!paidOnWeb) {
      await Browser.open({ url: PLAY_SUBSCRIPTIONS_URL });
      return;
    }
    setStatus("redirecting");
    try {
      const token = await getValidToken();

      const res = await fetch(
        `${process.env.REACT_APP_SUPABASE_URL}/functions/v1/create-billing-portal-session`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const { url, error } = await res.json();
      if (error || !url) throw new Error(error || "No portal URL returned");

      window.location.href = url; // Redirect to Stripe Billing Portal
    } catch (err) {
      console.error("Billing portal error:", err);
      setStatus("error");
    }
  };

  const restorePurchases = async () => {
    if (!isNativeBilling()) return;
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      await restoreNative(user.id);
      setTimeout(() => window.location.reload(), 2500);
    } catch (err) {
      console.error("Restore error:", err);
      setStatus("error");
    }
  };

  return {
    startCheckout,
    openBillingPortal,
    restorePurchases,
    status,
    isWebSubOnAndroid,
    isNativeBilling: isNativeBilling(),
  };
}
