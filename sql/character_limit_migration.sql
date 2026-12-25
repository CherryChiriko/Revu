-- Free plan: enforce the daily limit of new character cards in the database.
-- Run after fix_billing_guards.sql / plan_enums_migration.sql (needs is_pro). Safe to re-run.
--
-- The app allows 5 a day in the user's own timezone. The database can't trust a timezone sent by
-- the client, so it checks rolling windows no honest user can exceed: 24 hours touch at most
-- 2 local days (10 cards), 7 days touch at most 8 (40 cards). One hour less allows for DST.
-- Keep in step with MAX_CHARACTER_PRACTICE_CARDS in src/utils/tierLimits.js.
BEGIN;

-- First time each card was studied. '-infinity' = doesn't count towards the limit.
CREATE TABLE IF NOT EXISTS public.character_first_studies (
  user_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  card_id    uuid NOT NULL,
  studied_at timestamptz NOT NULL,
  PRIMARY KEY (user_id, card_id)
);
-- No policies: only the trigger below may read or write it.
ALTER TABLE public.character_first_studies ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.guard_character_limit()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  counts boolean := coalesce(auth.role(), '') IN ('authenticated', 'anon')
                    AND NOT public.is_pro(NEW.user_id);
BEGIN
  -- Reviewing a card marked "I already know this" is not learning a new one.
  IF TG_OP = 'UPDATE' THEN
    counts := counts AND coalesce(OLD.repetitions, 0) = 0
                     AND OLD.due_date IS NULL AND OLD.last_studied IS NULL;
  END IF;

  -- Two requests at once must not both pass the check.
  PERFORM pg_advisory_xact_lock(hashtextextended('character_limit:' || NEW.user_id, 0));

  INSERT INTO character_first_studies (user_id, card_id, studied_at)
  VALUES (NEW.user_id, NEW.card_id, CASE WHEN counts THEN now() ELSE '-infinity' END)
  ON CONFLICT DO NOTHING;

  -- Already studied before (review, undo of a reset): always allowed.
  IF NOT FOUND OR NOT counts THEN RETURN NULL; END IF;

  IF (SELECT count(*) FILTER (WHERE studied_at > now() - interval '23 hours') > 10
          OR count(*) > 40
        FROM character_first_studies
       WHERE user_id = NEW.user_id AND studied_at > now() - interval '167 hours') THEN
    RAISE EXCEPTION 'Daily limit of new characters reached';
  END IF;
  RETURN NULL;
END $$;

-- AFTER, because an upsert fires BEFORE INSERT triggers even when it ends up updating.
DROP TRIGGER IF EXISTS card_c_progress_guard_limit ON public.card_c_progress;
CREATE TRIGGER card_c_progress_guard_limit
  AFTER INSERT OR UPDATE ON public.card_c_progress
  FOR EACH ROW WHEN (NEW.last_studied IS NOT NULL)
  EXECUTE FUNCTION public.guard_character_limit();

-- Cards studied before this migration don't count.
INSERT INTO public.character_first_studies (user_id, card_id, studied_at)
SELECT user_id, card_id, '-infinity' FROM public.card_c_progress WHERE last_studied IS NOT NULL
ON CONFLICT DO NOTHING;

COMMIT;
