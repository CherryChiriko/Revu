// Supabase Edge Function: permanently deletes the caller's account.
// Order matters: the login goes last, so if a step fails the user can still sign in and retry.
// Needs: sql/privacy_migration.sql, STRIPE_SECRET_KEY
// Deploy: supabase functions deploy delete-account
import Stripe from "https://esm.sh/stripe@12.0.0?target=deno";
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
  apiVersion: "2022-11-15",
  httpClient: Stripe.createFetchHttpClient(),
});
const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });

// Uploads are stored flat under <user id>/ in both buckets.
async function removeUploads(bucket: string, userId: string) {
  const files = admin.storage.from(bucket);
  while (true) {
    const { data, error } = await files.list(userId); // one page at a time
    if (error) throw error;
    if (!data.length) return;
    const { data: removed, error: removeError } = await files.remove(
      data.map((file) => `${userId}/${file.name}`),
    );
    if (removeError) throw removeError;
    if (!removed?.length) throw new Error(`Could not empty ${bucket}`);
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });

  const jwt = req.headers.get("Authorization")?.replace("Bearer ", "");
  const { data: { user } } = await admin.auth.getUser(jwt);
  if (!user) return json({ error: "not authenticated" }, 401);

  try {
    // delete_account() refuses this too, but by then the uploads would be gone.
    const { count, error: deckError } = await admin
      .from("decks")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("is_official", true);
    if (deckError) throw deckError;
    if (count) return json({ error: "account owns official decks" }, 409);

    const { data: profile, error: profileError } = await admin
      .from("profiles")
      .select("stripe_customer_id")
      .eq("id", user.id)
      .maybeSingle();
    if (profileError) throw profileError;

    if (profile?.stripe_customer_id) {
      try {
        // Also cancels their subscriptions at once. Stripe keeps the payment records.
        await stripe.customers.del(profile.stripe_customer_id);
      } catch (err) {
        // Already deleted, e.g. by an earlier attempt that failed further on.
        if ((err as { code?: string }).code !== "resource_missing") throw err;
      }
    }

    await removeUploads("avatars", user.id);
    await removeUploads("card-audio", user.id);

    const { error } = await admin.rpc("delete_account", { p_user: user.id });
    if (error) throw error;
    return json({ ok: true });
  } catch (err) {
    console.error("[delete-account] failed for", user.id, err);
    return json({ error: "deletion failed" }, 500);
  }
});
