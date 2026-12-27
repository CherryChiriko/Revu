-- Migration: reports for marketplace decks, and no acting on other people's accounts.
-- Run after privacy_migration.sql; safe to re-run.
BEGIN;

-- ── Deck reports (Google Play requires reporting and blocking for user content) ──────────
-- Read them in the Supabase table editor. To take a deck down: is_public = false.
CREATE TABLE IF NOT EXISTS public.deck_reports (
  user_id        uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, -- who reported
  deck_id        uuid NOT NULL, -- no FK: the report outlives the deck
  publisher_id   uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reason         text NOT NULL CHECK (char_length(reason) BETWEEN 1 AND 1000),
  hide_publisher boolean NOT NULL DEFAULT false, -- the reporter no longer sees their decks
  created_at     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, deck_id)
);
ALTER TABLE public.deck_reports ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "deck_reports: owner" ON public.deck_reports;
CREATE POLICY "deck_reports: owner" ON public.deck_reports
  FOR ALL TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));
GRANT SELECT, INSERT, UPDATE ON public.deck_reports TO authenticated;

-- ── Functions that take a user id ───────────────────────────────────────────────────────
-- They ran with full rights, so anyone could pass someone else's id and change that account.
-- Run as the caller instead: the row policies then only let people change their own rows.
DO $$
DECLARE f regprocedure;
BEGIN
  FOR f IN SELECT p.oid::regprocedure FROM pg_proc p
            WHERE p.pronamespace = 'public'::regnamespace AND p.proname IN (
              'update_user_study_settings', 'update_avatar_state', 'update_avatar_history',
              'log_character_practice_session', 'log_daily_activity', 'ensure_today_stats_for_user',
              'refresh_daily_stats_for_user', 'refresh_today_availability_for_user',
              'update_streaks_after_session')
  LOOP
    EXECUTE format('ALTER FUNCTION %s SECURITY INVOKER', f);
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM public, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated', f);
  END LOOP;

  -- Maintenance jobs that touch every user's rows: only for the database itself (pg_cron).
  FOR f IN SELECT p.oid::regprocedure FROM pg_proc p
            WHERE p.pronamespace = 'public'::regnamespace
              AND p.proname IN ('resolve_inactive_streaks', 'cleanup_old_analytics_events')
  LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM public, anon, authenticated', f);
  END LOOP;
END $$;

COMMIT;
