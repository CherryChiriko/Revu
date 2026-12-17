-- profiles.language = the UI language the user picked in Settings.
-- NULL = never picked → the app uses the device/system language.
-- The old default 'en' was never a real choice (the app didn't save it), so it's cleared.
-- Run once; re-running would also clear choices made since.

ALTER TABLE public.profiles
  ALTER COLUMN language DROP NOT NULL,
  ALTER COLUMN language SET DEFAULT NULL;

UPDATE public.profiles SET language = NULL;

ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_language_check,
  ADD CONSTRAINT profiles_language_check
    CHECK (language IS NULL OR language IN ('en', 'fr'));
