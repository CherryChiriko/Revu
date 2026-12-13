import { computeReview, easeToDifficulty, cardDifficulty } from "./srs";

const NOW = new Date("2026-12-13T10:00:00Z");
const days = (iso) => (new Date(iso) - NOW) / 86400000;

describe("computeReview (FSRS)", () => {
  const newCard = { ease_factor: 2.5, review_interval: 0, repetitions: 0 };

  test("new card: ratings give increasing intervals, again comes back in ~1 day", () => {
    const a = computeReview(newCard, "again", NOW);
    const g = computeReview(newCard, "good", NOW);
    const e = computeReview(newCard, "easy", NOW);
    expect(days(a.due_date)).toBeLessThanOrEqual(1.01);
    expect(g.review_interval).toBeGreaterThanOrEqual(a.review_interval);
    expect(e.review_interval).toBeGreaterThan(g.review_interval);
    expect(g.stability).toBeGreaterThan(0);
    expect(g.repetitions).toBe(1);
  });

  test("legacy SM-2 card converts and keeps a sensible interval", () => {
    const legacy = {
      ease_factor: 2.5,
      review_interval: 20,
      repetitions: 5,
      last_studied: new Date(NOW - 20 * 86400000).toISOString(),
      due_date: NOW.toISOString(),
    };
    const g = computeReview(legacy, "good", NOW);
    expect(g.review_interval).toBeGreaterThan(20);
    expect(g.difficulty).toBeCloseTo(easeToDifficulty(2.5), 0);
    const a = computeReview(legacy, "again", NOW);
    expect(a.lapses).toBe(1);
    expect(a.review_interval).toBeLessThan(20);
  });

  test("chained FSRS reviews use stored stability", () => {
    const first = computeReview(newCard, "good", NOW);
    const later = new Date(first.due_date);
    const second = computeReview({ ...newCard, ...first }, "good", later);
    expect(second.stability).toBeGreaterThan(first.stability);
    expect(second.repetitions).toBe(2);
  });

  test("unknown rating throws", () => {
    expect(() => computeReview(newCard, "meh", NOW)).toThrow();
  });

  test("cardDifficulty falls back to ease", () => {
    expect(cardDifficulty({ ease_factor: 1.3 })).toBe(10);
    expect(cardDifficulty({ difficulty: 4, ease_factor: 1.3 })).toBe(4);
  });
});
