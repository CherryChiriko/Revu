// Supabase Edge Function: text -> MP3 via Microsoft Edge "Read aloud" voices (edge-tts protocol).
// shortcut: unofficial endpoint, may break or be blocked; upgrade to Piper or a paid TTS if it does.
import WebSocket from "npm:ws@8.18.0";

const TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4";
const CHROMIUM = "130.0.2849.68";
const VOICES: Record<string, string> = {
  chinese: "zh-CN-XiaoxiaoNeural", mandarin: "zh-CN-XiaoxiaoNeural",
  cantonese: "zh-HK-HiuMaanNeural", japanese: "ja-JP-NanamiNeural",
  korean: "ko-KR-SunHiNeural", english: "en-US-AriaNeural",
  french: "fr-FR-DeniseNeural", spanish: "es-ES-ElviraNeural",
  german: "de-DE-KatjaNeural", italian: "it-IT-ElsaNeural",
  portuguese: "pt-PT-RaquelNeural", russian: "ru-RU-SvetlanaNeural",
};
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const MAX_CHARS = 300;

// Sec-MS-GEC: SHA-256 of Windows file-time ticks (rounded to 5 min) + token.
async function secMsGec() {
  const secs = Math.floor(Date.now() / 1000) + 11644473600;
  const ticks = BigInt(secs - (secs % 300)) * 10000000n;
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${ticks}${TOKEN}`));
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
}

const escapeXml = (s: string) =>
  s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c]!));

async function synthesize(text: string, voice: string): Promise<Uint8Array> {
  const id = crypto.randomUUID().replaceAll("-", "");
  const url = `wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=${TOKEN}&ConnectionId=${id}&Sec-MS-GEC=${await secMsGec()}&Sec-MS-GEC-Version=1-${CHROMIUM}`;
  const ws = new WebSocket(url, {
    headers: {
      Origin: "chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold",
      "User-Agent": `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROMIUM.split(".")[0]}.0.0.0 Safari/537.36 Edg/${CHROMIUM.split(".")[0]}.0.0.0`,
      Pragma: "no-cache",
    },
  });

  return await new Promise((resolve, reject) => {
    const chunks: Uint8Array[] = [];
    const timer = setTimeout(() => { ws.terminate(); reject(new Error("TTS timeout")); }, 15000);
    const fail = (e: unknown) => { clearTimeout(timer); reject(e); };

    ws.on("open", () => {
      const ts = new Date().toString();
      ws.send(
        `X-Timestamp:${ts}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n` +
          `{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"false"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}`,
      );
      ws.send(
        `X-RequestId:${id}\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:${ts}Z\r\nPath:ssml\r\n\r\n` +
          `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='${voice}'>` +
          `<prosody pitch='+0Hz' rate='+0%' volume='+0%'>${escapeXml(text)}</prosody></voice></speak>`,
      );
    });
    ws.on("message", (data: Uint8Array, isBinary: boolean) => {
      const buf = new Uint8Array(data);
      if (isBinary) {
        // Binary frame: 2-byte big-endian header length, header text, then audio bytes.
        const headerLen = (buf[0] << 8) | buf[1];
        const header = new TextDecoder().decode(buf.subarray(2, 2 + headerLen));
        if (header.includes("Path:audio")) chunks.push(buf.subarray(2 + headerLen));
      } else if (new TextDecoder().decode(buf).includes("Path:turn.end")) {
        clearTimeout(timer);
        ws.close();
        const out = new Uint8Array(chunks.reduce((n, c) => n + c.length, 0));
        let off = 0;
        for (const c of chunks) { out.set(c, off); off += c.length; }
        out.length ? resolve(out) : reject(new Error("No audio returned"));
      }
    });
    ws.on("error", fail);
    ws.on("unexpected-response", (_req: unknown, res: { statusCode: number }) =>
      fail(new Error(`TTS handshake failed: ${res.statusCode}`)));
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const { text, language } = await req.json();
    if (typeof text !== "string" || !text.trim() || text.length > MAX_CHARS) {
      return new Response(JSON.stringify({ error: `text must be 1-${MAX_CHARS} chars` }), {
        status: 400, headers: { ...CORS, "Content-Type": "application/json" },
      });
    }
    const voice = VOICES[String(language ?? "").trim().toLowerCase()] ?? VOICES.english;
    const mp3 = await synthesize(text.trim(), voice);
    // octet-stream so supabase-js functions.invoke returns a Blob (it reads audio/* as text).
    return new Response(mp3, { headers: { ...CORS, "Content-Type": "application/octet-stream" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String((e as Error).message ?? e) }), {
      status: 502, headers: { ...CORS, "Content-Type": "application/json" },
    });
  }
});
