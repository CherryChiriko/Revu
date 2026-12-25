import { isCorrectAnswer, isReadingCard, pickChoices } from "./answerCheck";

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

const zh = (typed, front, back) => isCorrectAnswer(typed, back, front, "Chinese");
const ja = (typed, front, back) => isCorrectAnswer(typed, back, front, "Japanese");

test.each([
  ["nǐ hǎo", true], ["nǐhǎo", true], ["ni3hao3", true], ["NI3 HAO3", true], ["ni3hǎo", true],
  ["ni2hao3", true], // spoken tone change
  ["ni2hao", false], ["ni3hao", false], ["nihao3", false], // a tone is missing
  ["nihao", false], ["ni4hao3", false], ["ni3hao4", false], ["ni3ha3", false], ["hello", false], ["3", false],
])("pinyin for 你好: %s -> %s", (typed, ok) => {
  expect(zh(typed, "你好", "nǐ hǎo")).toBe(ok);
  expect(zh(typed, "你好", "nǐhǎo")).toBe(ok);
});

test("pinyin: neutral tone, ü, 儿, two readings, 不 and 一", () => {
  expect(zh("ma", "吗", "ma")).toBe(true);
  expect(zh("ma5", "吗", "ma")).toBe(true);
  expect(zh("ma1", "吗", "ma")).toBe(false);
  expect(zh("ma1ma", "妈妈", "mā ma")).toBe(true);
  expect(zh("mama5", "妈妈", "mā ma")).toBe(false);
  for (const typed of ["nv3", "nü3", "nu:3", "nǚ"]) expect(zh(typed, "女", "nǚ")).toBe(true);
  expect(zh("nu3", "女", "nǚ")).toBe(false);
  expect(zh("yi1dian3r", "一点儿", "yī diǎn r")).toBe(true);
  expect(zh("zhi1", "只", "zhī / zhǐ")).toBe(true);
  expect(zh("bu2 qu4", "不去", "bù qù")).toBe(true);
  expect(zh("bu2 guan3", "不管", "bù guǎn")).toBe(false);
  expect(zh("yi2 ding4", "一定", "yī dìng")).toBe(true);
  expect(isCorrectAnswer("ni3hao3", "nǐ hǎo", "你好", "English")).toBe(false);
});

test("kana: romaji spellings, never the front itself", () => {
  expect(ja("shi", "し", "shi")).toBe(true);
  expect(ja("si", "し", "shi")).toBe(true);
  expect(ja("chi", "し", "shi")).toBe(false);
  expect(ja("し", "し", "shi")).toBe(false);
  expect(ja("shi", "シ", "shi")).toBe(true);
  expect(ja("ji", "ぢ", "ji / di")).toBe(true);
  expect(ja("di", "ぢ", "ji / di")).toBe(true);
  expect(ja("n", "ん", "n")).toBe(true);
  expect(ja("noboru", "登る", "のぼる")).toBe(true);
  expect(ja("neko", "ねこ", "cat")).toBe(false);
});

test("audio waits only when the answer is the reading", () => {
  expect(isReadingCard({ front: "你好", back: "nǐ hǎo" }, "Chinese")).toBe(true);
  expect(isReadingCard({ front: "你好", back: "hello" }, "Chinese")).toBe(false);
  expect(isReadingCard({ front: "し", back: "shi" }, "Japanese")).toBe(true);
  expect(isReadingCard({ front: "ぢ", back: "ji / di" }, "Japanese")).toBe(true);
  expect(isReadingCard({ front: "登る", back: "to climb" }, "Japanese")).toBe(false);
  expect(isReadingCard({ front: "nǐ hǎo", back: "你好" }, "Chinese")).toBe(false);
});
