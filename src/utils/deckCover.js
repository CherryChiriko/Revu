// Deck cover: a custom emoji (Pro) or the flag of the deck's language.
const LANGUAGE_FLAGS = {
  chinese: "🇨🇳",
  mandarin: "🇨🇳",
  cantonese: "🇭🇰",
  japanese: "🇯🇵",
  korean: "🇰🇷",
  english: "🇬🇧",
  spanish: "🇪🇸",
  french: "🇫🇷",
  german: "🇩🇪",
  italian: "🇮🇹",
  portuguese: "🇵🇹",
  russian: "🇷🇺",
  arabic: "🇸🇦",
  hindi: "🇮🇳",
  vietnamese: "🇻🇳",
  thai: "🇹🇭",
  dutch: "🇳🇱",
  turkish: "🇹🇷",
  polish: "🇵🇱",
  greek: "🇬🇷",
};

export const DEFAULT_COVER = "📚";

export const getDeckCover = (deck) =>
  deck?.cover ||
  LANGUAGE_FLAGS[(deck?.language || "").trim().toLowerCase()] ||
  DEFAULT_COVER;
