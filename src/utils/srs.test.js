import {
  computeReview,
  easeToDifficulty,
  cardDifficulty,
  knownProgress,
  canMarkKnown,
} from "./srs";
import { getMasteryProgress, getMasteryStage } from "./cardMastery";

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

describe("knownProgress (I know this)", () => {
  test("first check in 3-5 weeks, solid but not mastered, not counted as studied", () => {
    for (let i = 0; i < 50; i++) {
      const known = knownProgress({}, NOW);
      expect(days(known.due_date)).toBeGreaterThanOrEqual(21);
      expect(days(known.due_date)).toBeLessThanOrEqual(35);
      expect(getMasteryStage(known)).toBe("solid");
      expect(known.last_studied).toBeNull();
    }
  });

  test("good at the first check pushes it out for months, again brings it back in days", () => {
    const known = knownProgress({}, NOW);
    const due = new Date(known.due_date);
    const good = computeReview(known, "good", due);
    expect(good.review_interval).toBeGreaterThan(known.review_interval * 2);
    expect(getMasteryStage(good)).not.toBe("mastered");
    expect(computeReview(known, "again", due).review_interval).toBeLessThan(7);
  });

  test("shows at least 50% completeness, above any familiar card", () => {
    expect(getMasteryProgress(knownProgress({}, NOW))).toBe(50);
    const familiar = { review_interval: 20, repetitions: 10 };
    expect(getMasteryProgress(familiar)).toBeLessThan(50);
    const mastered = { review_interval: 90, repetitions: 4 };
    expect(getMasteryProgress(mastered)).toBe(100);
  });

  test("a started card keeps its history", () => {
    const started = {
      review_interval: 3,
      repetitions: 2,
      lapses: 1,
      last_studied: "2026-12-10T10:00:00.000Z",
    };
    const known = knownProgress(started, NOW);
    expect(known).toMatchObject({
      repetitions: 2,
      lapses: 1,
      last_studied: started.last_studied,
      status: "waiting",
    });
    expect(getMasteryStage(known)).toBe("solid");
    const good = computeReview(known, "good", new Date(known.due_date));
    expect(good.review_interval).toBeGreaterThan(known.review_interval);

    // Last studied long ago: the gap before marking must not inflate the next interval
    const stale = { ...known, last_studied: "2026-01-01T10:00:00.000Z" };
    const next = computeReview(stale, "good", new Date(known.due_date));
    expect(next.stability).toBeCloseTo(good.stability, 5);
  });

  test("any unpaused card qualifies until it is solid", () => {
    expect(canMarkKnown({ status: "new" })).toBe(true);
    expect(canMarkKnown({ status: "due", review_interval: 3 })).toBe(true);
    expect(canMarkKnown({ status: "waiting", review_interval: 20 })).toBe(true);
    expect(canMarkKnown({ status: "due", review_interval: 21 })).toBe(false);
    expect(canMarkKnown({ status: "new", suspended: true })).toBe(false);
  });
});
