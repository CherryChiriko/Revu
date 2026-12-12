// Answer checking + multiple-choice options for the text / quiz study modes.

const normalize = (s) =>
  String(s ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s.,!?;:'"()¿¡。，！？、]+/g, " ")
    .trim();

// A back like "to eat; to consume" accepts any single meaning too.
export const isCorrectAnswer = (typed, back) => {
  const t = normalize(typed);
  if (!t) return false;
  if (t === normalize(back)) return true;
  return String(back ?? "")
    .split(/[,;/|，；、]/)
    .some((part) => normalize(part) === t);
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
