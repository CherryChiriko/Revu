// Supabase Edge Function: { username, password } -> session tokens.
// Looks up the email on the server, so nobody can turn a username into an email address.
// Deploy: supabase functions deploy username-login
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const URL = Deno.env.get("SUPABASE_URL")!;
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(URL, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, options);

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });

  const { username, password } = (await req.json().catch(() => null)) ?? {};
  if (typeof username !== "string" || typeof password !== "string") {
    return json({ error: "username and password are required" }, 400);
  }

  const { data: profile, error: readError } = await admin
    .from("profiles")
    .select("email")
    .eq("username", username)
    .maybeSingle();
  if (readError) {
    console.error("[username-login] lookup failed:", readError);
    return json({ error: "lookup failed" }, 500);
  }
  if (!profile) return json({ error: "invalid credentials" }, 401);

  // Own client per request: signing in changes the client's identity.
  const { data, error } = await createClient(URL, Deno.env.get("SUPABASE_ANON_KEY")!, options)
    .auth.signInWithPassword({ email: profile.email, password });
  if (error || !data.session) {
    // 400 = wrong password; anything else (rate limit, outage) keeps its own status
    const status = error?.status && error.status !== 400 ? error.status : 401;
    return json({ error: "sign-in failed" }, status);
  }
  const { access_token, refresh_token } = data.session;
  return json({ access_token, refresh_token });
});
