-- Fix: new profiles got date_format = '''monday''::text' and default_deck_view = '''large''::text'
-- (defaults typed with quotes in the table editor are stored as literal text).
-- Also aligns study limit defaults with the app (10 reviews / 5 new cards). Safe to re-run.

ALTER TABLE public.profiles
  ALTER COLUMN date_format SET DEFAULT 'monday',
  ALTER COLUMN default_deck_view SET DEFAULT 'large',
  ALTER COLUMN heatmap_metric SET DEFAULT 'consistency',
  ALTER COLUMN review_limit SET DEFAULT 10,
  ALTER COLUMN learn_limit SET DEFAULT 5;

-- Repair rows that already got the broken text.
UPDATE public.profiles SET date_format = 'monday'
  WHERE date_format NOT IN ('monday', 'sunday');
UPDATE public.profiles SET default_deck_view = 'large'
  WHERE default_deck_view NOT IN ('large', 'compact');

-- Reject bad values from now on.
ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_date_format_check,
  ADD CONSTRAINT profiles_date_format_check
    CHECK (date_format IN ('monday', 'sunday')),
  DROP CONSTRAINT IF EXISTS profiles_default_deck_view_check,
  ADD CONSTRAINT profiles_default_deck_view_check
    CHECK (default_deck_view IN ('large', 'compact'));

-- Check: SELECT date_format, default_deck_view, count(*) FROM profiles GROUP BY 1, 2;
