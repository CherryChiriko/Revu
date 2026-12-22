-- Migration: let the official account remove an official deck from its own profile.
-- Run after shared_decks_migration.sql; safe to re-run.
--
-- An official deck holds the only copy of its cards, so it is never deleted from the app.
-- "Removing" it sets this flag: it leaves the owner's deck list, and stays on the marketplace
-- and in every learner's account. Opening it from the marketplace clears the flag.
ALTER TABLE public.decks
  ADD COLUMN IF NOT EXISTS hidden_by_owner boolean NOT NULL DEFAULT false;
