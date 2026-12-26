import React from "react";
import { createRoot } from "react-dom/client";
import { act } from "react-dom/test-utils";
import CardRenderer from "../components/Card/CardRenderer";

global.IS_REACT_ACT_ENVIRONMENT = true;

// Stands in for the drawing canvas and exposes "the learner finished writing".
let mockWrite;
jest.mock("../components/Card/HanziCanvas", () => ({ onQuizComplete }) => {
  mockWrite = onQuizComplete;
  return null;
});
let mockWriteKana = true;
jest.mock("react-redux", () => ({
  useSelector: () => ({ writeKana: mockWriteKana }),
}));
jest.mock("../../../hooks/useCardAudio", () => ({ useCardAudio: () => ({ play: async () => {}, stop: () => {}, isPlaying: false }) }));

// Any theme path resolves to an empty class name.
const slot = new Proxy({}, { get: () => "" });
const theme = new Proxy({}, { get: () => slot });
const SKIP = "skip";

// Goes through one quiz card; each step is a mistake count or SKIP (tap on Reveal).
async function ratingFor(front, steps) {
  jest.useFakeTimers();
  const onRate = jest.fn();
  const onCharacterComplete = jest.fn();
  const container = document.createElement("div");
  const root = createRoot(container);
  await act(async () =>
    root.render(
      <CardRenderer
        card={{ id: front, front, back: "b" }}
        study_mode="C"
        displayState="quiz"
        allowRating
        activeTheme={theme}
        onRate={onRate}
        onCharacterComplete={onCharacterComplete}
      />,
    ),
  );
  for (const step of steps) {
    await act(async () => {
      if (step === SKIP) [...container.querySelectorAll("button")].pop().click();
      else mockWrite(step);
    });
    await act(async () => {
      jest.advanceTimersByTime(700);
    });
  }
  await act(async () => root.unmount());
  jest.useRealTimers();
  expect(onRate).toHaveBeenCalledTimes(1);
  return [onRate.mock.calls[0][0], onCharacterComplete.mock.calls.length];
}

test.each([
  ["written without mistakes", "好", [0], "easy", 1],
  ["written with two mistakes", "好", [2], "hard", 1],
  ["skipped", "好", [SKIP], "again", 0],
  ["first of two skipped", "你好", [SKIP, 0], "again", 1],
  ["last of two skipped", "你好", [0, SKIP], "again", 1],
])("%s", async (_, front, steps, rating, attempts) => {
  expect(await ratingFor(front, steps)).toEqual([rating, attempts]);
});

test.each([
  ["登る, all written", true, "登る", 2],
  ["登る, kana given", false, "登る", 1],
  ["kana only, always written", false, "ここ", 2],
  ["時々, 々 has no strokes", true, "時々", 1],
])("%s", async (_, writeKana, front, count) => {
  mockWriteKana = writeKana;
  expect(await ratingFor(front, Array(count).fill(0))).toEqual(["easy", count]);
  mockWriteKana = true;
});
