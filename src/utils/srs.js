// Spaced repetition scheduling with FSRS (https://github.com/open-spaced-repetition/ts-fsrs),
// the same open-source scheduler Anki ships. Cards are scheduled so the predicted
// chance of recalling them is ~90% when they come back.
//
// Progress rows still carry the legacy SM-2 fields (ease_factor, review_interval,
// repetitions) so mastery, stats and older code keep working. Cards reviewed only
// under SM-2 have no `stability` yet; they are converted the first time they are
// reviewed here (see fromLegacy).
import { createEmptyCard, fsrs, generatorParameters, Rating, State } from "ts-fsrs";

export const TARGET_RETENTION = 0.9;

const scheduler = fsrs(
  generatorParameters({
    request_retention: TARGET_RETENTION,
    enable_fuzz: true,
    // Day-based intervals only, like the previous scheduler: no same-session
    // minute steps, so "again" brings the card back tomorrow.
    enable_short_term: false,
  }),
);

const RATINGS = {
  again: Rating.Again,
  hard: Rating.Hard,
  good: Rating.Good,
  easy: Rating.Easy,
};

const DAY_MS = 86400 * 1000;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// SM-2 ease 1.3 (hardest) .. 3.0 (easiest)  ->  FSRS difficulty 10 .. 2.
export const easeToDifficulty = (ease) =>
  clamp(11 - ((ease - 1.3) / 1.7) * 9, 1, 10);

// Build an FSRS card from a progress row that has only SM-2 history.
export function fromLegacy(card, now) {
  const interval = card.review_interval ?? 0;
  const reps = card.repetitions ?? 0;
  if (reps === 0 && interval === 0) return createEmptyCard(now);

  const lastReview = card.last_studied
    ? new Date(card.last_studied)
    : new Date(now.getTime() - interval * DAY_MS);
  return {
    ...createEmptyCard(now),
    due: card.due_date ? new Date(card.due_date) : now,
    // At ~90% retention FSRS stability is roughly the interval in days.
    stability: Math.max(interval, 1),
    difficulty: easeToDifficulty(card.ease_factor ?? 2.5),
    scheduled_days: interval,
    reps,
    lapses: card.lapses ?? 0,
    state: State.Review,
    last_review: lastReview,
  };
}

const toFsrsCard = (card, now) =>
  card.stability == null
    ? fromLegacy(card, now)
    : {
        ...createEmptyCard(now),
        due: card.due_date ? new Date(card.due_date) : now,
        stability: card.stability,
        difficulty: card.difficulty,
        scheduled_days: card.review_interval ?? 0,
        reps: card.repetitions ?? 0,
        lapses: card.lapses ?? 0,
        state: card.fsrs_state ?? State.Review,
        // Normally both dates are the same. For a card marked as known, last_studied is
        // older (or null), so count from when it was marked: due date - interval.
        last_review: new Date(
          Math.max(
            card.last_studied ? Date.parse(card.last_studied) : 0,
            (card.due_date ? Date.parse(card.due_date) : now.getTime()) -
              (card.review_interval ?? 0) * DAY_MS,
          ),
        ),
      };

// Returns the progress-row fields to save after rating a card.
export const computeReview = (card, rating, now = new Date()) => {
  const grade = RATINGS[rating];
  if (!grade) throw new Error(`Unknown rating "${rating}"`);

  const { card: next } = scheduler.next(toFsrsCard(card, now), now, grade);

  return {
    ease_factor: card.ease_factor ?? 2.5, // legacy, no longer updated
    review_interval: next.scheduled_days,
    repetitions: next.reps,
    due_date: next.due.toISOString(),
    last_studied: now.toISOString(),
    stability: next.stability,
    difficulty: next.difficulty,
    fsrs_state: next.state,
    lapses: next.lapses,
  };
};

// "I already know this": a head start for a card the user already knows, new or started. First check in
// 3-5 weeks, spread out so a batch doesn't all come due on the same day; from there
// the normal schedule takes over ("again" brings it back within days).
// last_studied is left as it was: nothing was studied, so it must not count as activity.
const KNOWN_MIN_DAYS = 21; // = MASTERY_THRESHOLDS.solidInterval, so it counts as "solid"
const KNOWN_MAX_DAYS = 35;

// Cards already scheduled this far out are "solid": there is nothing to skip.
export const canMarkKnown = (card) =>
  !card.suspended && (card.review_interval ?? 0) < KNOWN_MIN_DAYS;

export const knownProgress = (card = {}, now = new Date()) => {
  const interval =
    KNOWN_MIN_DAYS +
    Math.floor(Math.random() * (KNOWN_MAX_DAYS - KNOWN_MIN_DAYS + 1));
  return {
    ease_factor: 2.5,
    stability: interval,
    difficulty: 3,
    fsrs_state: State.Review,
    lapses: card.lapses ?? 0,
    review_interval: interval,
    repetitions: Math.max(card.repetitions ?? 0, 1),
    due_date: new Date(now.getTime() + interval * DAY_MS).toISOString(),
    last_studied: card.last_studied ?? null,
    status: "waiting",
  };
};

// Weak cards: highest FSRS difficulty (or lowest legacy ease if never reviewed with FSRS).
export const WEAK_DIFFICULTY_THRESHOLD = 7;
export const cardDifficulty = (card) =>
  card.difficulty ?? easeToDifficulty(card.ease_factor ?? 2.5);
