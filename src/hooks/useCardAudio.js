import { useCallback, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { selectIsProUser } from "../slices/userSlice";
import { supabase } from "../utils/supabaseClient";

// Deck language is free text; map common names to BCP-47 for speech synthesis.
const LANG_CODES = {
  chinese: "zh-CN", mandarin: "zh-CN", cantonese: "zh-HK", japanese: "ja-JP",
  korean: "ko-KR", english: "en-US", french: "fr-FR", spanish: "es-ES",
  german: "de-DE", italian: "it-IT", portuguese: "pt-PT", russian: "ru-RU",
};

// Neural TTS URLs already resolved this session, keyed by language|text.
const neuralUrlCache = new Map();

async function getNeuralUrl(text, language) {
  const key = `${language ?? ""}|${text}`;
  if (neuralUrlCache.has(key)) return neuralUrlCache.get(key);
  const { data, error } = await supabase.functions.invoke("tts", {
    body: { text, language },
  });
  if (error || !data?.url) throw error ?? new Error("No TTS url");
  neuralUrlCache.set(key, data.url);
  return data.url;
}

// Plays, in order of preference: the card's uploaded audio, cached neural TTS
// (Pro), or the browser's built-in speech synthesis (free, and the fallback).
export const useCardAudio = (card, language) => {
  const audioRef = useRef(null);
  const isPro = useSelector(selectIsProUser);

  const playUrl = (url) => {
    audioRef.current?.pause();
    audioRef.current = new Audio(url);
    return audioRef.current.play();
  };

  const speakInBrowser = useCallback(() => {
    if (!card?.front || !window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(card.front);
    const code = LANG_CODES[language?.trim().toLowerCase()];
    if (code) utterance.lang = code;
    window.speechSynthesis.speak(utterance);
  }, [card?.front, language]);

  const play = useCallback(async () => {
    window.speechSynthesis?.cancel();
    if (card?.audioUrl) {
      playUrl(card.audioUrl).catch(() => {});
      return;
    }
    if (!card?.front) return;
    if (isPro) {
      try {
        await playUrl(await getNeuralUrl(card.front.trim(), language));
        return;
      } catch {
        // fall through to browser voice
      }
    }
    speakInBrowser();
  }, [card?.audioUrl, card?.front, language, isPro, speakInBrowser]);

  useEffect(
    () => () => {
      audioRef.current?.pause();
      window.speechSynthesis?.cancel();
    },
    [card?.id],
  );

  return play;
};
