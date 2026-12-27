// Supabase Edge Function: RevenueCat webhook -> profiles billing columns.
// Google Play purchases on Android land here; Stripe (web) keeps its own webhook.
// Deploy: supabase functions deploy revenuecat-webhook --no-verify-jwt
// Secret:  supabase secrets set REVENUECAT_WEBHOOK_AUTH=<same value as the Authorization header set in RevenueCat>
import { createClient } from "npm:@supabase/supabase-js@2";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, // service role passes protect_billing_columns()
);

const ACTIVE = new Set([
  "INITIAL_PURCHASE",
  "RENEWAL",
  "PRODUCT_CHANGE",
  "UNCANCELLATION",
  "NON_RENEWING_PURCHASE",
  "SUBSCRIPTION_EXTENDED",
  "TEMPORARY_ENTITLEMENT_GRANT",
]);

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  const expected = Deno.env.get("REVENUECAT_WEBHOOK_AUTH");
  if (!expected || req.headers.get("Authorization") !== expected) {
    return json({ error: "unauthorized" }, 401);
  }

  const { event } = await req.json().catch(() => ({ event: null }));
  if (!event?.app_user_id) return json({ ignored: "no event" });

  const userId: string = event.app_user_id;
  // Anonymous RevenueCat ids can't be mapped to a profile.
  if (userId.startsWith("$RCAnonymousID")) return json({ ignored: "anonymous" });

  const productId: string = event.product_id ?? "";
  const isLifetime =
    event.type === "NON_RENEWING_PURCHASE" || productId.includes("lifetime");
  const periodEnd = event.expiration_at_ms
    ? new Date(event.expiration_at_ms).toISOString()
    : null;

  const { data: profile, error: readErr } = await supabase
    .from("profiles")
    .select("plan_id, stripe_subscription_id")
    .eq("id", userId)
    .maybeSingle();
  if (readErr) return json({ error: readErr.message }, 500);
  if (!profile) return json({ ignored: "unknown user" });

  // Never let a Play event downgrade a lifetime owner.
  if (profile.plan_id === "lifetime" && !isLifetime) {
    return json({ ignored: "lifetime owner" });
  }

  let update: Record<string, unknown> | null = null;

  if (ACTIVE.has(event.type)) {
    update = isLifetime
      ? { plan_id: "lifetime", subscription_status: "active", billing_interval: null, pro_current_period_end: null }
      : { plan_id: "pro", subscription_status: "active", pro_current_period_end: periodEnd };
    // A free user has no live Stripe subscription; a stale id would block EXPIRATION below.
    if (profile.plan_id === "free") update.stripe_subscription_id = null;
  } else if (event.type === "CANCELLATION") {
    // Auto-renew turned off; Pro stays until expiration.
    update = { subscription_status: "canceling", pro_current_period_end: periodEnd };
  } else if (event.type === "BILLING_ISSUE") {
    update = { subscription_status: "past_due" };
  } else if (event.type === "EXPIRATION") {
    // Don't downgrade someone who is also paying through Stripe on the web.
    if (profile.stripe_subscription_id) return json({ ignored: "stripe active" });
    update = { plan_id: "free", subscription_status: "expired", billing_interval: null };
  }

  if (!update) return json({ ignored: event.type });

  const { error } = await supabase.from("profiles").update(update).eq("id", userId);
  if (error) return json({ error: error.message }, 500);

  // Counts towards the Lifetime sales limit; test purchases don't.
  if (isLifetime && ACTIVE.has(event.type) && event.environment === "PRODUCTION") {
    const { error: saleError } = await supabase
      .from("lifetime_sales")
      .upsert({ user_id: userId, store: "play" });
    if (saleError) return json({ error: saleError.message }, 500);
  }
  return json({ ok: true, type: event.type });
});
