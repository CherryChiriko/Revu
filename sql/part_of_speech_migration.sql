-- Migration: part of speech on character cards. Safe to re-run.
-- English, comma-separated when a word has several: 'noun', 'verb, noun', 'measure word'.
-- The app translates each one (locales: partOfSpeech.*).
ALTER TABLE public.cards_c ADD COLUMN IF NOT EXISTS part_of_speech text;
