// Supabase Edge Function: text -> cached neural MP3 via Google Cloud Text-to-Speech (Pro only).
// Each unique (voice, text) is synthesized once and stored in the public `tts-cache` bucket,
// so every later play by any user costs nothing. Returns { url }.
// Secrets: supabase secrets set GOOGLE_TTS_API_KEY=<key restricted to the Text-to-Speech API>
// Bucket:  run sql/tts_cache_migration.sql
import { createClient } from "npm:@supabase/supabase-js@2";

const VOICES: Record<string, string> = {
  chinese: "cmn-CN-Wavenet-A", mandarin: "cmn-CN-Wavenet-A",
  cantonese: "yue-HK-Standard-A", japanese: "ja-JP-Neural2-B",
  korean: "ko-KR-Neural2-A", english: "en-US-Neural2-F",
  french: "fr-FR-Neural2-A", spanish: "es-ES-Neural2-A",
  german: "de-DE-Neural2-A", italian: "it-IT-Neural2-A",
  portuguese: "pt-PT-Wavenet-A", russian: "ru-RU-Wavenet-A",
};
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const MAX_CHARS = 300;
const BUCKET = "tts-cache";

const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });

async function sha256(s: string) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function synthesize(text: string, voice: string): Promise<Uint8Array> {
  const apiKey = Deno.env.get("GOOGLE_TTS_API_KEY");
  if (!apiKey) throw new Error("GOOGLE_TTS_API_KEY not set");
  const languageCode = voice.split("-").slice(0, 2).join("-");
  const res = await fetch(
    `https://texttospeech.googleapis.com/v1/text:synthesize?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        input: { text },
        voice: { languageCode, name: voice },
        audioConfig: { audioEncoding: "MP3" },
      }),
    },
  );
  if (!res.ok) throw new Error(`Google TTS ${res.status}: ${await res.text()}`);
  const { audioContent } = await res.json();
  return Uint8Array.from(atob(audioContent), (c) => c.charCodeAt(0));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    // Who is asking? (JWT is verified by the platform; we still need the user id.)
    const token = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
    const { data: { user } } = await admin.auth.getUser(token);
    if (!user) return json({ error: "unauthorized" }, 401);

    const { data: isPro, error: proErr } = await admin.rpc("is_pro", { p_user: user.id });
    if (proErr) throw proErr;
    if (!isPro) return json({ error: "pro_required" }, 403);

    const { text, language } = await req.json();
    const clean = typeof text === "string" ? text.trim() : "";
    if (!clean || clean.length > MAX_CHARS) {
      return json({ error: `text must be 1-${MAX_CHARS} chars` }, 400);
    }
    const voice = VOICES[String(language ?? "").trim().toLowerCase()] ?? VOICES.english;
    const path = `${voice}/${await sha256(`${voice}|${clean}`)}.mp3`;
    const url = admin.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;

    // Cache hit: already synthesized by anyone.
    const head = await fetch(url, { method: "HEAD" });
    if (head.ok) return json({ url });

    const mp3 = await synthesize(clean, voice);
    const { error: upErr } = await admin.storage.from(BUCKET).upload(path, mp3, {
      contentType: "audio/mpeg",
      cacheControl: "31536000",
      upsert: true,
    });
    if (upErr) throw upErr;
    return json({ url });
  } catch (e) {
    return json({ error: String((e as Error).message ?? e) }, 502);
  }
});
