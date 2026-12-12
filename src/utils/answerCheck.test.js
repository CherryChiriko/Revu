import { isCorrectAnswer, pickChoices } from "./answerCheck";

test("isCorrectAnswer ignores case/punctuation and accepts one meaning", () => {
  expect(isCorrectAnswer("  Hello! ", "hello")).toBe(true);
  expect(isCorrectAnswer("to eat", "to eat; to consume")).toBe(true);
  expect(isCorrectAnswer("eat", "to eat")).toBe(false);
  expect(isCorrectAnswer("", "x")).toBe(false);
});

test("pickChoices uses custom options, else deck answers, always includes correct", () => {
  const custom = pickChoices({ back: "cat", quiz_options: ["dog", "cow"] }, ["zzz"]);
  expect(custom.sort()).toEqual(["cat", "cow", "dog"]);

  const fromDeck = pickChoices({ back: "cat" }, ["cat", "car", "Car", "elephant", "cap", "x"]);
  expect(fromDeck).toHaveLength(4);
  expect(fromDeck).toContain("cat");
  expect(new Set(fromDeck.map((s) => s.toLowerCase())).size).toBe(4);
});
