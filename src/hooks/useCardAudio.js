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

  // Resolves once playback has started; `ended` resolves when it finishes.
  const playUrl = async (url) => {
    audioRef.current?.pause();
    const audio = new Audio(url);
    audioRef.current = audio;
    const ended = new Promise((res) => {
      audio.onended = res;
      audio.onerror = res;
      audio.onpause = res;
    });
    await audio.play();
    return ended;
  };

  const speakInBrowser = useCallback(() => {
    if (!card?.front || !window.speechSynthesis) return Promise.resolve();
    const utterance = new SpeechSynthesisUtterance(card.front);
    const code = LANG_CODES[language?.trim().toLowerCase()];
    if (code) utterance.lang = code;
    const ended = new Promise((res) => {
      utterance.onend = res;
      utterance.onerror = res;
    });
    window.speechSynthesis.speak(utterance);
    return ended;
  }, [card?.front, language]);

  // Returns a promise that resolves when playback ends (or fails).
  const play = useCallback(async () => {
    window.speechSynthesis?.cancel();
    if (card?.audioUrl) {
      return playUrl(card.audioUrl).catch(() => {});
    }
    if (!card?.front) return;
    if (isPro) {
      try {
        return await playUrl(await getNeuralUrl(card.front.trim(), language));
      } catch {
        // fall through to browser voice
      }
    }
    return speakInBrowser();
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
