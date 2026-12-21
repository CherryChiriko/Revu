import { useEffect, useRef } from "react";
const BASE_WRITER_CONFIG = {
  padding: 5,
  delayBetweenStrokes: 100,
  // Snappier quiz feedback than the library defaults (300/400/200ms), so
  // fast writers aren't waiting on fades, plus a bit more leniency for
  // quick, less precise strokes.
  drawingFadeDuration: 120,
  strokeFadeDuration: 150,
  strokeHighlightDuration: 100,
  leniency: 1.25,
  drawingColor: "rgba(0,0,0,0)",
  drawingWidth: 6,
  highlightWrongColor: "#ff4d4d",
};
const getJson = (url) =>
  fetch(url).then((r) => (r.ok ? r.json() : Promise.reject(r.status)));
// Kana come from a bundled AnimCJK file (fetched once); kanji from hanzi-writer-data-jp.
let kanaPromise;
const isKana = (c) => /[぀-ヿ]/.test(c);
const japaneseLoader = (char, onLoad, onError) =>
  (isKana(char)
    ? (kanaPromise ??= getJson(`${process.env.PUBLIC_URL}/data/kana-strokes.json`)).then(
        (m) => m[char] ?? Promise.reject(404),
      )
    : getJson(`https://cdn.jsdelivr.net/npm/hanzi-writer-data-jp@0/${char}.json`)
  ).then(onLoad, onError);
export function useHanziWriter({
  character,
  language,
  displayState,
  onQuizComplete,
  activeTheme,
  strokeColor,
  revealed,
  strokeAnimationSpeed = 1,
  width,
  height,
}) {
  const outlineColor = activeTheme.isDark
    ? "rgb(212,212,212)"
    : "rgb(64,64,64)";
  const containerRef = useRef(null);
  const writerRef = useRef(null);
  const generationRef = useRef(0);

  // Keep the latest callback in a ref so effects below don't need it as a
  // dependency — inline arrow functions passed by callers change identity
  // on every render, which would otherwise cause the display-state effect
  // to re-fire spuriously and restart an in-progress quiz.
  const onQuizCompleteRef = useRef(onQuizComplete);
  useEffect(() => {
    onQuizCompleteRef.current = onQuizComplete;
  }, [onQuizComplete]);

  // ── Create writer when character or visual config changes ─────────────────
  // strokeAnimationSpeed is a create-time config in HanziWriter — the writer
  // must be recreated when it changes.
  useEffect(() => {
    if (!character || !window.HanziWriter || !containerRef.current) return;
    containerRef.current.innerHTML = "";
    const writer = window.HanziWriter.create(containerRef.current, character, {
      ...BASE_WRITER_CONFIG,
      strokeAnimationSpeed,
      strokeColor,
      outlineColor,
      highlightColor: strokeColor,
      width,
      height,
      ...(language === "Japanese" && { charDataLoader: japaneseLoader }),
    });
    writerRef.current = writer;
    return () => {
      writerRef.current = null;
      if (containerRef.current) {
        containerRef.current.innerHTML = "";
      }
    };
  }, [
    character,
    language,
    strokeColor,
    outlineColor,
    strokeAnimationSpeed,
    width,
    height,
  ]);

  // ── Control display state ─────────────────────────────────────────────────
  useEffect(() => {
    const writer = writerRef.current;
    if (!writer) return;
    generationRef.current += 1;
    const generation = generationRef.current;
    // Manual reveal overrides everything — show character immediately
    if (revealed) {
      writer.cancelQuiz();
      writer.showOutline();
      writer.showCharacter();
      return;
    }
    const resolvedState = displayState === "quiz" ? "quiz" : displayState;
    switch (resolvedState) {
      case "animation":
        writer.cancelQuiz();
        writer.hideCharacter();
        writer.loopCharacterAnimation();
        break;
      case "outline":
        writer.cancelQuiz();
        writer.hideCharacter();
        writer.showOutline();
        writer.quiz({
          onComplete: () => {
            if (generationRef.current !== generation) return;
            onQuizCompleteRef.current?.();
          },
        });
        break;
      case "quiz":
        writer.cancelQuiz();
        writer.hideOutline();
        writer.hideCharacter();
        writer.quiz({
          showOutline: false,
          onComplete: (summary) => {
            if (generationRef.current !== generation) return;
            onQuizCompleteRef.current?.(summary?.totalMistakes ?? 0);
          },
        });
        break;
      case "reveal":
      default:
        writer.cancelQuiz();
        writer.showOutline();
        writer.showCharacter();
        break;
    }
  }, [displayState, revealed, character]);

  return { containerRef };
}
