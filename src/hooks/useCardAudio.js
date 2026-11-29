import { useCallback, useEffect, useRef } from "react";

// Deck language is free text; map common names to BCP-47 for speech synthesis.
const LANG_CODES = {
  chinese: "zh-CN", mandarin: "zh-CN", cantonese: "zh-HK", japanese: "ja-JP",
  korean: "ko-KR", english: "en-US", french: "fr-FR", spanish: "es-ES",
  german: "de-DE", italian: "it-IT", portuguese: "pt-PT", russian: "ru-RU",
};

// Plays the card's uploaded audio, or falls back to browser TTS of the front text.
// shortcut: TTS is generated at play time, not stored; upgrade to a server TTS + storage if voices vary too much across devices.
export const useCardAudio = (card, language) => {
  const audioRef = useRef(null);

  const play = useCallback(() => {
    window.speechSynthesis?.cancel();
    if (card?.audioUrl) {
      audioRef.current?.pause();
      audioRef.current = new Audio(card.audioUrl);
      audioRef.current.play().catch(() => {});
      return;
    }
    if (!card?.front || !window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(card.front);
    const code = LANG_CODES[language?.trim().toLowerCase()];
    if (code) utterance.lang = code;
    window.speechSynthesis.speak(utterance);
  }, [card?.audioUrl, card?.front, language]);

  useEffect(
    () => () => {
      audioRef.current?.pause();
      window.speechSynthesis?.cancel();
    },
    [card?.id],
  );

  return play;
};
