-- FSRS scheduling state (see src/utils/srs.js).
-- Nullable: rows reviewed only under SM-2 are converted by the app on their next review.
-- ease_factor / review_interval / repetitions stay and are still written for mastery & stats.
ALTER TABLE public.card_a_progress
  ADD COLUMN IF NOT EXISTS stability double precision,
  ADD COLUMN IF NOT EXISTS difficulty double precision,
  ADD COLUMN IF NOT EXISTS fsrs_state smallint,
  ADD COLUMN IF NOT EXISTS lapses integer NOT NULL DEFAULT 0;

ALTER TABLE public.card_c_progress
  ADD COLUMN IF NOT EXISTS stability double precision,
  ADD COLUMN IF NOT EXISTS difficulty double precision,
  ADD COLUMN IF NOT EXISTS fsrs_state smallint,
  ADD COLUMN IF NOT EXISTS lapses integer NOT NULL DEFAULT 0;
