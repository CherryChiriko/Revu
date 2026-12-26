-- Migration: per-deck exception to the "auto-play word audio" setting.
-- NULL follows the general setting, true/false overrides it for this deck.
ALTER TABLE public.decks ADD COLUMN IF NOT EXISTS auto_play_audio boolean;
