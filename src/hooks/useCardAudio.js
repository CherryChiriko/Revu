import { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Capacitor } from "@capacitor/core";
import { TextToSpeech } from "@capacitor-community/text-to-speech";
import { selectIsProUser } from "../slices/userSlice";
import { supabase } from "../utils/supabaseClient";

// Deck language is free text; map common names to BCP-47 for speech synthesis.
const LANG_CODES = {
  chinese: "zh-CN", mandarin: "zh-CN", cantonese: "zh-HK", japanese: "ja-JP",
  korean: "ko-KR", english: "en-US", french: "fr-FR", spanish: "es-ES",
  german: "de-DE", italian: "it-IT", portuguese: "pt-PT", russian: "ru-RU",
};

// Neural TTS URL requests made this session, keyed by language|text.
// shortcut: failures are kept too (browser voice until reload), add a retry if the tts function proves flaky.
const neuralUrlCache = new Map();

async function requestNeuralUrl(text, language) {
  const { data, error } = await supabase.functions.invoke("tts", {
    body: { text, language },
  });
  if (error || !data?.url) throw error ?? new Error("No TTS url");
  return data.url;
}

function getNeuralUrl(text, language) {
  const key = `${language ?? ""}|${text}`;
  if (!neuralUrlCache.has(key)) {
    neuralUrlCache.set(key, requestNeuralUrl(text, language));
  }
  return neuralUrlCache.get(key);
}

// Puts a card's audio in the HTTP cache: a first fetch from storage takes seconds.
export async function preloadCardAudio(card, language, isPro) {
  try {
    const text = card.front?.trim();
    const url =
      card.audioUrl || (isPro && text && (await getNeuralUrl(text, language)));
    if (url) await fetch(url, { mode: "no-cors" });
  } catch {
    // playback fetches it again or falls back to the browser voice
  }
}

// Android's WebView has no speechSynthesis, so the app uses the phone's own voice.
// The plugin never settles a speak() that stop() interrupts, so stopping resolves it here.
let endNativeSpeech = null;

function speakOnDevice(text, lang) {
  return new Promise((resolve) => {
    endNativeSpeech = resolve;
    TextToSpeech.speak({ text, ...(lang && { lang }) })
      .catch((err) => console.warn("Device voice failed:", err))
      .then(resolve);
  });
}

function stopDeviceSpeech() {
  if (!endNativeSpeech) return;
  endNativeSpeech();
  endNativeSpeech = null;
  TextToSpeech.stop().catch(() => {});
}

// Plays, in order of preference: the card's uploaded audio, cached neural TTS
// (Pro), or the built-in voice of the browser or phone (free, and the fallback).
// `autoPlay` turning off (the deck was muted) silences what is playing.
export const useCardAudio = (card, language, autoPlay) => {
  const audioRef = useRef(null);
  const utteranceRef = useRef(null); // Chrome drops `onend` if the utterance is garbage collected
  const [isPlaying, setIsPlaying] = useState(false);
  const playIdRef = useRef(0); // changes on every play and card change, so late audio is dropped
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

  const speakBuiltIn = useCallback(() => {
    if (!card?.front) return Promise.resolve();
    const code = LANG_CODES[language?.trim().toLowerCase()];
    if (Capacitor.isNativePlatform()) return speakOnDevice(card.front, code);
    if (!window.speechSynthesis) return Promise.resolve();
    const utterance = new SpeechSynthesisUtterance(card.front);
    if (code) utterance.lang = code;
    const ended = new Promise((res) => {
      utterance.onend = res;
      utterance.onerror = res;
    });
    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    return ended;
  }, [card?.front, language]);

  const startPlayback = useCallback(async (playId) => {
    if (card?.audioUrl) {
      return playUrl(card.audioUrl).catch(() => {});
    }
    if (!card?.front) return;
    if (isPro) {
      try {
        const url = await getNeuralUrl(card.front.trim(), language);
        if (playIdRef.current !== playId) return;
        return await playUrl(url);
      } catch {
        // fall through to the built-in voice, unless this playback was replaced
        if (playIdRef.current !== playId) return;
      }
    }
    return speakBuiltIn();
  }, [card?.audioUrl, card?.front, language, isPro, speakBuiltIn]);

  const stop = useCallback(() => {
    playIdRef.current += 1;
    audioRef.current?.pause();
    window.speechSynthesis?.cancel();
    stopDeviceSpeech();
    setIsPlaying(false);
  }, []);

  // Returns a promise that resolves when playback ends (or fails).
  const play = useCallback(async () => {
    stop();
    const playId = playIdRef.current;
    setIsPlaying(true);
    await startPlayback(playId);
    if (playIdRef.current === playId) setIsPlaying(false);
  }, [stop, startPlayback]);

  useEffect(() => stop, [card?.id, stop]);

  useEffect(() => {
    if (autoPlay === false) stop();
  }, [autoPlay, stop]);

  return { play, stop, isPlaying };
};
