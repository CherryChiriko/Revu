-- Migration: private data stays private, and accounts can be deleted completely.
-- Run after partial_import_migration.sql and character_limit_migration.sql; safe to re-run.
--
-- Before this, anyone holding the public anon key could read every email, private deck and
-- study record. Old app versions can no longer log in with a username (email still works), so
-- deploy the functions username-login and delete-account, and the app, right after running it.
BEGIN;

-- ── Row access ──────────────────────────────────────────────────────────────────────────
-- Policies add up, so one old "allow everyone" policy would undo the rest: drop them all.
DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT tablename, policyname FROM pg_policies
            WHERE schemaname = 'public'
              AND tablename IN ('profiles', 'decks', 'cards_a', 'cards_c', 'card_a_progress',
                                'card_c_progress', 'daily_user_stats', 'daily_deck_stats')
  LOOP
    EXECUTE format('DROP POLICY %I ON public.%I', r.policyname, r.tablename);
  END LOOP;
END $$;

ALTER TABLE public.profiles         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.decks            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cards_a          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cards_c          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.card_a_progress  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.card_c_progress  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_user_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_deck_stats ENABLE ROW LEVEL SECURITY;

-- No delete policy on profiles: accounts are deleted by delete_account() below.
CREATE POLICY "profiles: owner read" ON public.profiles
  FOR SELECT TO authenticated USING (id = (SELECT auth.uid()));
CREATE POLICY "profiles: owner insert" ON public.profiles
  FOR INSERT TO authenticated WITH CHECK (id = (SELECT auth.uid()));
CREATE POLICY "profiles: owner update" ON public.profiles
  FOR UPDATE TO authenticated USING (id = (SELECT auth.uid())) WITH CHECK (id = (SELECT auth.uid()));

CREATE POLICY "decks: owner" ON public.decks
  FOR ALL TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));
-- Official decks stay readable when unpublished: learners' linked decks use their cards.
CREATE POLICY "decks: public read" ON public.decks
  FOR SELECT USING (is_public OR is_official);

CREATE POLICY "cards_a: owner" ON public.cards_a
  FOR ALL TO authenticated
  USING (deck_id IN (SELECT id FROM public.decks WHERE user_id = (SELECT auth.uid())))
  WITH CHECK (deck_id IN (SELECT id FROM public.decks WHERE user_id = (SELECT auth.uid())));
CREATE POLICY "cards_a: public read" ON public.cards_a
  FOR SELECT USING (deck_id IN (SELECT id FROM public.decks WHERE is_public OR is_official));

CREATE POLICY "cards_c: owner" ON public.cards_c
  FOR ALL TO authenticated
  USING (deck_id IN (SELECT id FROM public.decks WHERE user_id = (SELECT auth.uid())))
  WITH CHECK (deck_id IN (SELECT id FROM public.decks WHERE user_id = (SELECT auth.uid())));
CREATE POLICY "cards_c: public read" ON public.cards_c
  FOR SELECT USING (deck_id IN (SELECT id FROM public.decks WHERE is_public OR is_official));

CREATE POLICY "card_a_progress: owner" ON public.card_a_progress
  FOR ALL TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "card_c_progress: owner" ON public.card_c_progress
  FOR ALL TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "daily_user_stats: owner" ON public.daily_user_stats
  FOR ALL TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "daily_deck_stats: owner" ON public.daily_deck_stats
  FOR ALL TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));

-- Sign-up and Settings check whether a username is free; they can no longer look at the rows.
CREATE OR REPLACE FUNCTION public.username_taken(p_username text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM profiles WHERE username = p_username);
$$;
GRANT EXECUTE ON FUNCTION public.username_taken(text) TO anon, authenticated;

-- ── Account deletion ────────────────────────────────────────────────────────────────────
-- As before, plus skip_refresh: recounting a deck after each deleted card is far too slow.
CREATE OR REPLACE FUNCTION public._trg_cards_refresh()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF current_setting('revu.skip_refresh', true) IS DISTINCT FROM 'on'
     AND coalesce(NEW.deck_id, OLD.deck_id) IS NOT NULL THEN
    PERFORM public.refresh_deck_counts(coalesce(NEW.deck_id, OLD.deck_id), 'UTC');
  END IF;
  RETURN coalesce(NEW, OLD);
END $$;

-- Deletes the login and everything stored for it, or nothing if any step fails.
-- Called by the delete-account function, which first removes uploads and the Stripe customer.
CREATE OR REPLACE FUNCTION public.delete_account(p_user uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE tbl text;
BEGIN
  IF EXISTS (SELECT 1 FROM decks WHERE user_id = p_user AND is_official) THEN
    RAISE EXCEPTION 'This account owns official decks that other learners use';
  END IF;
  PERFORM set_config('revu.skip_refresh', 'on', true);

  -- Every table with a user_id, so tables added later are covered too.
  FOR tbl IN
    SELECT c.table_name FROM information_schema.columns c
      JOIN information_schema.tables t USING (table_schema, table_name)
     WHERE c.table_schema = 'public' AND t.table_type = 'BASE TABLE'
       AND c.column_name = 'user_id' AND c.data_type = 'uuid' AND c.table_name <> 'decks'
  LOOP
    EXECUTE format('DELETE FROM public.%I WHERE user_id = $1', tbl) USING p_user;
  END LOOP;

  DELETE FROM cards_a WHERE deck_id IN (SELECT id FROM decks WHERE user_id = p_user);
  DELETE FROM cards_c WHERE deck_id IN (SELECT id FROM decks WHERE user_id = p_user);
  DELETE FROM decks WHERE user_id = p_user;
  DELETE FROM profiles WHERE id = p_user;
  DELETE FROM auth.users WHERE id = p_user;
  PERFORM set_config('revu.skip_refresh', 'off', true);
END $$;
REVOKE ALL ON FUNCTION public.delete_account(uuid) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.delete_account(uuid) TO service_role;

COMMIT;

-- Check as a stranger; the first must be 0, the second only published/official decks:
--   BEGIN; SET LOCAL ROLE anon;
--   SELECT count(*) FROM profiles; SELECT count(*) FROM decks; ROLLBACK;
