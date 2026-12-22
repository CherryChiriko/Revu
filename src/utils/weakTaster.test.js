import { canUseFreeWeak, markFreeWeakUsed } from "./weakTaster";

test("one free Weak Cards session per user every 7 days", () => {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  expect(canUseFreeWeak("a", now)).toBe(true);
  markFreeWeakUsed("a", now);
  expect(canUseFreeWeak("a", now + 6 * day)).toBe(false);
  expect(canUseFreeWeak("a", now + 7 * day)).toBe(true);
  expect(canUseFreeWeak("b", now)).toBe(true);
});
