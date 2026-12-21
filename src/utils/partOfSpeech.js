// "verb, noun" (cards_c.part_of_speech) -> the same list in the app's language
export const partOfSpeechLabel = (value, t) =>
  (value ?? "")
    .split(",")
    .map((pos) => pos.trim())
    .filter(Boolean)
    .map((pos) => t(`partOfSpeech.${pos}`, { defaultValue: pos }))
    .join(", ");
