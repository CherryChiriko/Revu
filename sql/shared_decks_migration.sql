-- Migration: shared official decks. Run after marketplace_migration.sql; safe to re-run.
--
-- Official decks (is_official) are stored once. "Importing" one creates a linked deck
-- (is_linked) that holds only the user's own name, counts and streaks, plus one progress row
-- per card they have unlocked. The cards stay in the official deck (source_deck_id).
-- Decks published by users are still copied, because their owner can edit or delete them.

ALTER TABLE public.decks
  ADD COLUMN IF NOT EXISTS is_official boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_linked   boolean NOT NULL DEFAULT false;

-- One linked deck per user and official deck.
CREATE UNIQUE INDEX IF NOT EXISTS decks_one_link_per_user
  ON public.decks (user_id, source_deck_id) WHERE is_linked;

-- ── Guards ──────────────────────────────────────────────────────────────────────────────
-- auth.role() is 'authenticated'/'anon' for app users, 'service_role' for the seed script.
CREATE OR REPLACE FUNCTION public.guard_official_deck()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF coalesce(auth.role(), '') NOT IN ('authenticated', 'anon') THEN
    RETURN coalesce(NEW, OLD);
  END IF;
  IF TG_OP = 'DELETE' THEN
    IF OLD.is_official THEN RAISE EXCEPTION 'Official decks cannot be deleted'; END IF;
    RETURN OLD;
  END IF;
  IF NEW.is_official IS DISTINCT FROM (TG_OP = 'UPDATE' AND OLD.is_official) THEN
    RAISE EXCEPTION 'Only Revu can mark a deck as official';
  END IF;
  IF TG_OP = 'UPDATE' AND NEW.is_linked IS DISTINCT FROM OLD.is_linked THEN
    RAISE EXCEPTION 'is_linked cannot be changed';
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS decks_guard_official ON public.decks;
CREATE TRIGGER decks_guard_official
  BEFORE INSERT OR UPDATE OR DELETE ON public.decks
  FOR EACH ROW EXECUTE FUNCTION public.guard_official_deck();

-- Deleting an official card would delete every learner's progress on it.
CREATE OR REPLACE FUNCTION public.guard_official_card_delete()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF coalesce(auth.role(), '') IN ('authenticated', 'anon')
     AND EXISTS (SELECT 1 FROM decks WHERE id = OLD.deck_id AND is_official) THEN
    RAISE EXCEPTION 'Cards in an official deck cannot be deleted';
  END IF;
  RETURN OLD;
END $$;

DROP TRIGGER IF EXISTS cards_a_guard_official ON public.cards_a;
CREATE TRIGGER cards_a_guard_official BEFORE DELETE ON public.cards_a
  FOR EACH ROW EXECUTE FUNCTION public.guard_official_card_delete();
DROP TRIGGER IF EXISTS cards_c_guard_official ON public.cards_c;
CREATE TRIGGER cards_c_guard_official BEFORE DELETE ON public.cards_c
  FOR EACH ROW EXECUTE FUNCTION public.guard_official_card_delete();

-- ── Counts ──────────────────────────────────────────────────────────────────────────────
-- Keep the existing refresh_deck_counts as it is for normal decks: rename it once, then
-- put a function with the old name in front that sends linked decks to their own version.
DO $$
BEGIN
  IF to_regprocedure('public.refresh_own_deck_counts(uuid,text)') IS NULL THEN
    ALTER FUNCTION public.refresh_deck_counts(uuid, text) RENAME TO refresh_own_deck_counts;
  END IF;
END $$;

-- A linked deck's cards are the user's progress rows for it.
CREATE OR REPLACE FUNCTION public.refresh_linked_deck_counts(p_deck_id uuid, p_user_timezone text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_user uuid;
  v_today date := public.local_study_date(p_user_timezone);
  c record;
BEGIN
  SELECT user_id INTO v_user FROM decks WHERE id = p_deck_id AND is_linked;
  IF v_user IS NULL THEN RETURN; END IF;

  -- waiting -> due once the date has passed (the app reads status when it loads a session)
  UPDATE card_a_progress SET status = 'due'
    WHERE user_id = v_user AND deck_id = p_deck_id AND status = 'waiting'
      AND due_date <= now() AND NOT coalesce(suspended, false);
  UPDATE card_c_progress SET status = 'due'
    WHERE user_id = v_user AND deck_id = p_deck_id AND status = 'waiting'
      AND due_date <= now() AND NOT coalesce(suspended, false);

  WITH p AS (
    SELECT status, coalesce(suspended, false) AS susp, coalesce(review_interval, 0) AS ivl,
           coalesce(repetitions, 0) AS reps, last_studied
      FROM card_a_progress WHERE user_id = v_user AND deck_id = p_deck_id
    UNION ALL
    SELECT status, coalesce(suspended, false), coalesce(review_interval, 0),
           coalesce(repetitions, 0), last_studied
      FROM card_c_progress WHERE user_id = v_user AND deck_id = p_deck_id
  ), m AS (
    SELECT *, ivl >= public.card_mastered_interval_days()
              AND reps >= public.card_mastered_min_reps() AS mastered
      FROM p
  )
  SELECT count(*)::int AS total,
         (count(*) FILTER (WHERE NOT susp AND status = 'new'))::int AS new,
         (count(*) FILTER (WHERE NOT susp AND status = 'waiting'))::int AS waiting,
         (count(*) FILTER (WHERE NOT susp AND status = 'due'))::int AS due,
         (count(*) FILTER (WHERE susp))::int AS susp,
         (count(*) FILTER (WHERE NOT susp AND reps >= 1
            AND ivl < public.card_solid_interval_days()))::int AS familiar,
         (count(*) FILTER (WHERE NOT susp AND NOT mastered
            AND ivl >= public.card_solid_interval_days()))::int AS solid,
         (count(*) FILTER (WHERE NOT susp AND mastered))::int AS mastered,
         max(last_studied)::date AS last_reviewed
    INTO c FROM m;

  UPDATE decks d SET
    cards_count = c.total, new_count = c.new, waiting_count = c.waiting, due_count = c.due,
    suspended_count = c.susp, familiar_count = c.familiar, solid_count = c.solid,
    mastered_count = c.mastered, active_cards_count = c.total - c.susp,
    last_reviewed = c.last_reviewed,
    status = CASE WHEN c.total > c.susp AND c.mastered = c.total - c.susp
                  THEN 'mastered' ELSE 'learning' END,
    mastered_at = CASE WHEN c.total > c.susp AND c.mastered = c.total - c.susp
                       THEN coalesce(d.mastered_at, now()) END
  WHERE d.id = p_deck_id;

  INSERT INTO daily_deck_stats AS s (user_id, deck_id, date, new_count, waiting_count, due_count,
                                     suspended_count, review_available_count,
                                     learn_available_count, updated_at)
  VALUES (v_user, p_deck_id, v_today, c.new, c.waiting, c.due, c.susp, c.due, c.new, now())
  ON CONFLICT (user_id, deck_id, date) DO UPDATE SET
    new_count = excluded.new_count, waiting_count = excluded.waiting_count,
    due_count = excluded.due_count, suspended_count = excluded.suspended_count,
    review_available_count = greatest(s.review_available_count, excluded.due_count),
    learn_available_count = greatest(s.learn_available_count, excluded.new_count),
    updated_at = now();
END $$;

CREATE OR REPLACE FUNCTION public.refresh_deck_counts(p_deck_id uuid, p_user_timezone text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM decks WHERE id = p_deck_id AND is_linked) THEN
    PERFORM public.refresh_linked_deck_counts(p_deck_id, p_user_timezone);
  ELSE
    PERFORM public.refresh_own_deck_counts(p_deck_id, p_user_timezone);
  END IF;
END $$;

REVOKE ALL ON FUNCTION public.refresh_linked_deck_counts(uuid, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.refresh_linked_deck_counts(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.refresh_deck_counts(uuid, text) TO authenticated;

-- After a progress change, refresh the learner's deck. This used to look up the card's deck,
-- which for a shared card is the official one: wrong counts, and every learner in the same row.
CREATE OR REPLACE FUNCTION public._trg_card_progress_refresh()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  v_deck_id uuid;
BEGIN
  IF pg_trigger_depth() > 1 OR current_setting('revu.skip_refresh', true) = 'on' THEN
    RETURN coalesce(NEW, OLD);
  END IF;
  v_deck_id := coalesce(NEW.deck_id, OLD.deck_id);
  IF v_deck_id IS NULL THEN
    IF TG_TABLE_NAME = 'card_a_progress' THEN
      SELECT deck_id INTO v_deck_id FROM cards_a WHERE id = coalesce(NEW.card_id, OLD.card_id);
    ELSE
      SELECT deck_id INTO v_deck_id FROM cards_c WHERE id = coalesce(NEW.card_id, OLD.card_id);
    END IF;
  END IF;
  IF v_deck_id IS NOT NULL THEN
    PERFORM public.refresh_deck_counts(v_deck_id, 'UTC');
  END IF;
  RETURN coalesce(NEW, OLD);
END $$;

-- ── Import ──────────────────────────────────────────────────────────────────────────────
-- Official deck: links it and unlocks as many cards as the plan allows this month (free =
-- 200 imported cards a month in total). Calling it again unlocks the next ones.
-- User-published deck: copies it, all or nothing, as before.
-- Returns the id of the caller's deck.
CREATE OR REPLACE FUNCTION public.import_deck(p_deck_id uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  free_limit constant int := 200;
  uid uuid := auth.uid();
  src public.decks;
  new_id uuid;
  n int;
  prof public.profiles;
  month text := to_char(now(), 'YYYY-MM');
  used int;
  remaining int; -- NULL = no limit
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;

  SELECT * INTO src FROM decks WHERE id = p_deck_id AND is_public;
  IF NOT FOUND THEN RAISE EXCEPTION 'Deck not found'; END IF;
  IF src.user_id = uid THEN RAISE EXCEPTION 'You already own this deck'; END IF;

  -- The row lock also makes two simultaneous imports wait for each other.
  SELECT * INTO prof FROM profiles WHERE id = uid FOR UPDATE;
  used := CASE WHEN prof.import_usage_month = month
               THEN coalesce(prof.imported_cards_this_month, 0) ELSE 0 END;
  IF coalesce(prof.plan_id, 'free') = 'free' THEN
    remaining := greatest(0, free_limit - used);
  END IF;

  IF src.is_official THEN
    SELECT id INTO new_id FROM decks
      WHERE user_id = uid AND source_deck_id = src.id AND is_linked;

    IF new_id IS NULL THEN
      IF remaining = 0 THEN
        RAISE EXCEPTION 'You have used your % free imported cards for this month', free_limit;
      END IF;
      INSERT INTO decks (user_id, name, description, language, study_mode, tags,
                         cards_count, new_count, due_count, waiting_count, mastered_count,
                         suspended_count, active_cards_count, status, created_at,
                         source_deck_id, is_linked)
      VALUES (uid, src.name, src.description, src.language, src.study_mode, src.tags,
              0, 0, 0, 0, 0, 0, 0, 'learning', now(), src.id, true)
      RETURNING id INTO new_id;
    END IF;

    -- Refresh counts once at the end instead of once per card.
    PERFORM set_config('revu.skip_refresh', 'on', true);
    IF src.study_mode = 'C' THEN
      INSERT INTO card_c_progress (user_id, card_id, deck_id, status, ease_factor,
                                   review_interval, repetitions, suspended)
      SELECT uid, c.id, new_id, 'new', 2.5, 0, 0, false
        FROM cards_c c
       WHERE c.deck_id = src.id
         AND NOT EXISTS (SELECT 1 FROM card_c_progress p WHERE p.user_id = uid AND p.card_id = c.id)
       ORDER BY c.created_at, c.id LIMIT remaining;
    ELSE
      INSERT INTO card_a_progress (user_id, card_id, deck_id, status, ease_factor,
                                   review_interval, repetitions, suspended)
      SELECT uid, c.id, new_id, 'new', 2.5, 0, 0, false
        FROM cards_a c
       WHERE c.deck_id = src.id
         AND NOT EXISTS (SELECT 1 FROM card_a_progress p WHERE p.user_id = uid AND p.card_id = c.id)
       ORDER BY c.created_at, c.id LIMIT remaining;
    END IF;
    GET DIAGNOSTICS n = ROW_COUNT;
    PERFORM set_config('revu.skip_refresh', 'off', true);
    PERFORM public.refresh_deck_counts(new_id, 'UTC');

  ELSE
    IF EXISTS (SELECT 1 FROM decks WHERE user_id = uid AND source_deck_id = p_deck_id) THEN
      RAISE EXCEPTION 'You already imported this deck';
    END IF;
    IF src.cards_count > remaining THEN
      RAISE EXCEPTION 'Free imports are limited to % cards per month. You have % remaining.',
        free_limit, remaining;
    END IF;

    INSERT INTO decks (user_id, name, description, language, study_mode, tags,
                       cards_count, new_count, due_count, waiting_count, mastered_count,
                       suspended_count, active_cards_count, status, created_at, source_deck_id)
    VALUES (uid, src.name, src.description, src.language, src.study_mode, src.tags,
            0, 0, 0, 0, 0, 0, 0, 'learning', now(), src.id)
    RETURNING id INTO new_id;

    IF src.study_mode = 'C' THEN
      WITH c AS (
        INSERT INTO cards_c (front, reading, back, "audioUrl", tones, "strokeColors", created_at, deck_id)
        SELECT front, reading, back, "audioUrl", tones, "strokeColors", now(), new_id
        FROM cards_c WHERE deck_id = src.id
        RETURNING id
      )
      INSERT INTO card_c_progress (user_id, card_id, deck_id, status, ease_factor,
                                   review_interval, repetitions, suspended)
      SELECT uid, id, new_id, 'new', 2.5, 0, 0, false FROM c;
    ELSE
      WITH c AS (
        INSERT INTO cards_a (front, back, "audioUrl", created_at, deck_id)
        SELECT front, back, "audioUrl", now(), new_id
        FROM cards_a WHERE deck_id = src.id
        RETURNING id
      )
      INSERT INTO card_a_progress (user_id, card_id, deck_id, status, ease_factor,
                                   review_interval, repetitions, suspended)
      SELECT uid, id, new_id, 'new', 2.5, 0, 0, false FROM c;
    END IF;
    GET DIAGNOSTICS n = ROW_COUNT;
    UPDATE decks SET cards_count = n, new_count = n, active_cards_count = n WHERE id = new_id;
  END IF;

  UPDATE profiles SET import_usage_month = month, imported_cards_this_month = used + n
    WHERE id = uid;
  RETURN new_id;
END $$;

REVOKE ALL ON FUNCTION public.import_deck(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.import_deck(uuid) TO authenticated;
