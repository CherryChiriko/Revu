import {
  useState,
  useMemo,
  useCallback,
  useEffect,
  useRef,
  useLayoutEffect,
} from "react";

const KANA = /[぀-ヿ]/;

export function useCharacterFlow({
  card,
  allowRating,
  onRate,
  onPassComplete,
  getRatingFromMistakes,
  onReveal,
  playAudio,
  displayState,
  onCharacterComplete, // Accepted here
  skipKana = false, // in words with kanji, show the kana instead of asking for them
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [mistakeList, setMistakeList] = useState([]);
  const [completedChars, setCompletedChars] = useState([]);

  const timeoutRef = useRef(null);

  // word: every character shown, `given` ones are not written. characters: the written ones.
  const { word, characters } = useMemo(() => {
    // Punctuation (因为……所以……) has no strokes to draw
    const all = [...(card?.front || "")].filter((ch) => !/[\p{P}\s]/u.test(ch));
    const kanaGiven = skipKana && all.some((ch) => /\p{Script=Han}/u.test(ch));
    const shown = all.map((ch) => ({
      ch,
      given: ch === "々" || (kanaGiven && KANA.test(ch)), // no stroke data exists for 々
    }));
    return {
      word: shown,
      characters: shown.filter((c) => !c.given).map((c) => c.ch),
    };
  }, [card?.front, skipKana]);

  const currentCharacter = characters[currentIndex];

  const strokeColor = useMemo(() => {
    const toneColors = ["#777777", "#E30000", "#02B31C", "#1510F0", "#8900BF"];
    const toneIdx = card?.tones?.[currentIndex] ?? 0;
    return toneColors[toneIdx];
  }, [card?.tones, currentIndex]);

  const isLastCharacter = currentIndex === characters.length - 1;

  // Track fast-changing values for timeouts
  const stateRef = useRef({});
  useEffect(() => {
    stateRef.current = {
      isLastCharacter,
      currentIndex,
      allowRating,
      displayState,
    };
  }, [isLastCharacter, currentIndex, allowRating, displayState]);

  // Master cleanup for active timeouts
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [card?.id, displayState, currentIndex]);

  const phaseGenerationRef = useRef(0);

  useLayoutEffect(() => {
    phaseGenerationRef.current += 1;

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    setCurrentIndex(0);
    setMistakeList([]);
    setCompletedChars([]);

    // CRITICAL: Always hide the character when a new phase or card mounts!
    // This ensures Quiz phase starts completely blank.
    setRevealed(false);

    playAudio?.();
  }, [card?.id, displayState]);

  // Handles character completion/reveal (either auto in outline or on-complete in quiz)
  const handleReveal = useCallback(
    (quizMistakes) => {
      // Skipping a quiz character means not knowing it: Infinity survives the word's
      // average, so the whole card is rated Again. The outline phase isn't a test.
      const mistakes = quizMistakes ?? (displayState === "quiz" ? Infinity : 0);
      const generation = phaseGenerationRef.current;

      // Clear any pending triggers safely
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      // Show the character strokes now that it's completed/revealed
      setRevealed(true);
      onReveal?.();
      setMistakeList((prev) => [...prev, mistakes]);
      setCompletedChars((prev) => [...prev, currentCharacter]);

      // Only the quiz counts mistakes; a tap on Reveal or the outline phase is not a written attempt.
      if (quizMistakes !== undefined) {
        onCharacterComplete?.(currentCharacter, quizMistakes);
      }

      // Audio plays for the whole word: at the start of the phase (above) and
      // once more when the last character is done — never per character.
      // On the last character, wait for it to finish (capped) so it isn't cut
      // off by the next card.
      const audioDone = isLastCharacter
        ? Promise.race([
            Promise.resolve(playAudio?.()),
            new Promise((res) => setTimeout(res, 5000)),
          ])
        : Promise.resolve();
      const minDelay = new Promise((res) => setTimeout(res, 600));

      // Token in timeoutRef: clearing it (continue, phase/card change) cancels
      // this pending advance. clearTimeout on a non-id is a harmless no-op.
      const token = {};
      timeoutRef.current = token;

      Promise.all([audioDone, minDelay]).then(() => {
        if (phaseGenerationRef.current !== generation) return;
        if (timeoutRef.current !== token) return;
        timeoutRef.current = null;

        const current = stateRef.current;

        // If the user manually changed phases out from under us, stop execution
        if (current.displayState !== displayState) return;

        // Turn reveal back off for the next character coming up
        setRevealed(false);

        if (!isLastCharacter) {
          setCurrentIndex((i) => i + 1);
        } else {
          if (current.allowRating) {
            const avg = calculateAverage(mistakes);
            const rating = getRatingFromMistakes(Math.round(avg));
            onRate?.(rating);
          } else {
            onPassComplete?.();
          }
        }
      });
    },
    [
      onReveal,
      onCharacterComplete, // 👈 CRITICAL FIX: Added to dependency array
      playAudio,
      currentCharacter,
      isLastCharacter,
      displayState,
      allowRating,
      onRate,
      onPassComplete,
      getRatingFromMistakes,
    ],
  );

  const calculateAverage = useCallback(
    (mistakesForCurrentChar) => {
      const allMistakes = [...mistakeList, mistakesForCurrentChar];
      return allMistakes.reduce((a, b) => a + b, 0) / allMistakes.length;
    },
    [mistakeList],
  );

  // Manual fallback button navigation
  const handleContinue = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    // In outline mode, continue should first reveal the current character.
    if (displayState === "outline" && !revealed) {
      handleReveal();
      return;
    }

    if (!isLastCharacter) {
      setRevealed(false); // Hide for next character
      setCurrentIndex((i) => i + 1);
      return;
    }

    // Auto-reveal on continue for quiz mode when there is no outline branch.
    if (displayState === "quiz") {
      handleReveal();
      return;
    }

    if (allowRating) {
      const avg = calculateAverage(mistakeList[mistakeList.length - 1] ?? 0);
      const rating = getRatingFromMistakes(Math.round(avg));
      onRate?.(rating);
    } else {
      onPassComplete?.();
    }
  }, [
    isLastCharacter,
    displayState,
    handleReveal,
    allowRating,
    calculateAverage,
    mistakeList,
    getRatingFromMistakes,
    onRate,
    onPassComplete,
    revealed,
  ]);

  const renderWordProgress = () => {
    let written = -1;
    return (
      <div className="flex gap-1.5 text-2xl md:text-3xl font-medium justify-center items-center leading-tight">
        {word.map(({ ch, given }, i) => {
          if (given) return <span key={i} className="opacity-60">{ch}</span>;
          const idx = ++written;
          const isCurrent = idx === currentIndex;
          if (displayState === "quiz") {
            const isRevealed = idx < completedChars.length;
            return (
              <span
                key={i}
                className={`transition-all duration-300 ${
                  isRevealed ? "opacity-100" : "opacity-20"
                }`}
                style={{
                  color: isRevealed && isCurrent ? strokeColor : "inherit",
                }}
              >
                {isRevealed ? ch : "•"}
              </span>
            );
          }

          return (
            <span
              key={i}
              className={`transition-all duration-300 underline-offset-4 ${
                isCurrent ? "font-bold" : "opacity-60"
              }`}
              style={{
                color: isCurrent ? strokeColor : "inherit",
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>
    );
  };

  return {
    currentIndex,
    currentCharacter,
    strokeColor,
    revealed,
    handleReveal,
    handleContinue,
    renderWordProgress,
  };
}
