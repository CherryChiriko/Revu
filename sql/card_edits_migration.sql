-- Migration: learners can edit the cards of an official deck, for themselves only.
-- Run after shared_decks_migration.sql; safe to re-run.
--
-- The card itself stays shared. card_edits holds only the fields this learner changed, e.g.
-- {"back": "hi"}, so later corrections to the official card still reach the other fields.
-- The existing owner-only rules on these tables cover the new column.
BEGIN;
ALTER TABLE public.card_a_progress ADD COLUMN IF NOT EXISTS card_edits jsonb
  CHECK (jsonb_typeof(card_edits) = 'object');
ALTER TABLE public.card_c_progress ADD COLUMN IF NOT EXISTS card_edits jsonb
  CHECK (jsonb_typeof(card_edits) = 'object');
COMMIT;
