// Answer checking + multiple-choice options for the text / quiz study modes.
import { isKana, toHiragana } from "wanakana";

const normalize = (s) =>
  String(s ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s.,!?;:'"()¿¡。，！？、]+/g, " ")
    .trim();

const splitParts = (back) =>
  String(back ?? "")
    .split(/[,;/|，；、]/)
    .map((part) => part.trim())
    .filter(Boolean);

// ── Pinyin ──────────────────────────────────────────────────────────────────
const TONE_MARKS = ["\u0304", "\u0301", "\u030c", "\u0300"];
const SYLLABLE = /(?:[zcs]h|[bpmfdtnlgkhjqxrzcsyw])?[aeiouv]+(?:(?:ng|n|r)(?![aeiouv]))?|r/g;

// "nǐ hǎo", "ni3 hao3" -> { letters: "nihao", tones: [[1, 3], [3, 3]] }, each tone with the
// index of the letter it is on. ü can be typed v or u:. null when it can't be pinyin.
const readPinyin = (text) => {
  const plain = String(text ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .normalize("NFD")
    .replace(/u\u0308|u:/g, "v")
    .replace(/[\s'’·-]/g, "");
  let letters = "";
  const tones = [];
  for (const ch of plain) {
    const mark = TONE_MARKS.indexOf(ch) + 1;
    if (/[a-z]/.test(ch)) letters += ch;
    else if (letters && (mark || /[0-5]/.test(ch)))
      tones.push([letters.length - 1, mark || Number(ch) % 5]); // 5 = 0 = neutral
    else return null;
  }
  return letters ? { letters, tones } : null;
};

// Index of the syllable each letter belongs to, or null when it isn't made of syllables.
const syllableOfLetters = (text) => {
  const owner = [];
  let count = 0;
  for (const word of text.trim().split(/[\s'’·-]+/)) {
    const letters = readPinyin(word)?.letters ?? "";
    const syllables = letters.match(SYLLABLE) ?? [];
    if (!letters || syllables.join("") !== letters) return null;
    for (const s of syllables) owner.push(...Array(s.length).fill(count++));
  }
  return owner;
};

const hanziOf = (text) => String(text ?? "").match(/\p{Script=Han}/gu) ?? [];

// Tones can be typed as marks or numbers. Every one must be there and right; only a neutral
// tone can be left out.
// The spoken tone changes are right too: ni2hao3, bu2 before a 4th tone, yi2 / yi4.
const isSamePinyin = (typed, pinyin, front) => {
  const answer = readPinyin(typed);
  const expected = readPinyin(pinyin);
  const owner = expected && syllableOfLetters(pinyin);
  if (!answer || !owner || answer.letters !== expected.letters) return false;

  const tones = Array(owner[owner.length - 1] + 1).fill(0);
  expected.tones.forEach(([at, tone]) => (tones[owner[at]] = tone));
  const hanzi = hanziOf(front);
  const accepted = (i) => {
    if (tones[i] === 3 && tones[i + 1] === 3) return [3, 2];
    if (hanzi[i] === "不" && tones[i] && tones[i + 1] === 4) return [4, 2];
    if (hanzi[i] === "一" && tones[i] && i + 1 < tones.length) return [1, 2, 4];
    return [tones[i]];
  };
  const toned = new Set(answer.tones.map(([at]) => owner[at]));
  return (
    answer.tones.every(([at, tone]) => accepted(owner[at]).includes(tone)) &&
    tones.every((tone, i) => !tone || toned.has(i))
  );
};

// ── Kana ────────────────────────────────────────────────────────────────────
// Whether a part of the back is how the front is read: のぼる for 登る, "shi" for し.
const isKanaReading = (part, front) =>
  isKana(part) || (isKana(front ?? "") && toHiragana(part) === toHiragana(front));

const isLanguage = (language, name) =>
  String(language ?? "").trim().toLowerCase() === name;

// The back is how the front is pronounced, so hearing the card gives the answer away.
export const isReadingCard = (card, language) => {
  const parts = splitParts(card?.back);
  if (!parts.length) return false;
  if (isLanguage(language, "japanese"))
    return parts.some((part) => isKanaReading(part, card.front)); // some: ぢ is "ji / di"
  if (!isLanguage(language, "chinese")) return false;
  const count = hanziOf(card.front).length;
  return (
    count > 0 && parts.every((part) => (syllableOfLetters(part)?.at(-1) ?? -1) + 1 === count)
  );
};

// A back like "to eat; to consume" accepts any single meaning too. With the front and the
// deck's language, pinyin can be typed with tone numbers and kana in romaji.
export const isCorrectAnswer = (typed, back, front, language) => {
  const t = normalize(typed);
  if (!t) return false;
  if (t === normalize(back)) return true;
  const parts = splitParts(back);
  if (parts.some((part) => normalize(part) === t)) return true;
  if (isLanguage(language, "chinese"))
    return parts.some((part) => isSamePinyin(typed, part, front));
  if (isLanguage(language, "japanese") && t !== normalize(front)) {
    const kana = toHiragana(t.replace(/ /g, ""));
    return parts.some((part) => isKanaReading(part, front) && toHiragana(part) === kana);
  }
  return false;
};

const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Card's custom options win; otherwise the deck answers most similar in length / first letter.
export const pickChoices = (card, poolBacks = [], count = 3) => {
  const correct = card?.back ?? "";
  const custom = (card?.quiz_options ?? []).filter(
    (o) => o && normalize(o) !== normalize(correct),
  );
  let wrong = custom;
  if (!wrong.length) {
    const seen = new Set([normalize(correct)]);
    const pool = shuffle(poolBacks).filter((b) => {
      const n = normalize(b);
      if (!n || seen.has(n)) return false;
      seen.add(n);
      return true;
    });
    const score = (b) =>
      Math.abs(b.length - correct.length) +
      (normalize(b)[0] === normalize(correct)[0] ? 0 : 3);
    wrong = pool.sort((a, b) => score(a) - score(b)).slice(0, count);
  }
  return shuffle([correct, ...wrong]);
};
