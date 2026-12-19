-- Migration: per-deck answer mode used in review / recall phases.
DO $$ BEGIN CREATE TYPE public.answer_mode AS ENUM ('flip', 'freehand', 'text', 'quiz');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

ALTER TABLE public.decks ADD COLUMN IF NOT EXISTS answer_mode public.answer_mode NOT NULL DEFAULT 'flip';

-- If the earlier text version was applied, convert it in place (keeps saved choices).
ALTER TABLE public.decks DROP CONSTRAINT IF EXISTS decks_answer_mode_check;
ALTER TABLE public.decks ALTER COLUMN answer_mode DROP DEFAULT;
ALTER TABLE public.decks ALTER COLUMN answer_mode TYPE public.answer_mode USING answer_mode::text::public.answer_mode;
ALTER TABLE public.decks ALTER COLUMN answer_mode SET DEFAULT 'flip';
