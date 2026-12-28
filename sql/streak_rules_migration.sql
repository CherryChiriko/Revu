-- Migration: streak rules. Run last (after safety_migration.sql); safe to re-run.
-- Run it again if you ever re-run supabase_sql.sql, streak_patch.sql, streak_patch2 or
-- mastery_migration.sql: they bring back the versions that never lose or never freeze a streak.
--
-- The rules, per deck, on the learner's own calendar day:
--   active    today's goal is met (review_limit reviews OR learn_limit new cards): +1, once a day
--   inactive  not met yet, but there are enough cards to do it before midnight; number unchanged
--   frozen    not enough cards today to meet it; number unchanged
--   lost (0)  a day ended without meeting the goal although there were enough cards
-- The global streak follows the same rules: one deck meeting its goal is enough, and it is only
-- lost if at least one deck had enough cards. Days when the app wasn't opened count too.
BEGIN;

-- false = the streak hasn't been carried over from the day before yet. The card triggers can create
-- a day's row early (they use the UTC date), so a row existing doesn't mean it was carried over.
-- Rows that exist now count as done; new ones start as false.
ALTER TABLE public.daily_deck_stats ADD COLUMN IF NOT EXISTS streak_checked boolean NOT NULL DEFAULT true;
ALTER TABLE public.daily_user_stats ADD COLUMN IF NOT EXISTS streak_checked boolean NOT NULL DEFAULT true;
ALTER TABLE public.daily_deck_stats ALTER COLUMN streak_checked SET DEFAULT false;
ALTER TABLE public.daily_user_stats ALTER COLUMN streak_checked SET DEFAULT false;

-- Reviews of a deck that are, or will be, due before a moment.
CREATE OR REPLACE FUNCTION public.reviews_due_before(p_user_id uuid, p_deck_id uuid, p_before timestamptz)
RETURNS integer LANGUAGE sql STABLE SET search_path = public AS $$
  SELECT ((SELECT count(*) FROM card_a_progress WHERE user_id = p_user_id AND deck_id = p_deck_id
              AND due_date < p_before AND NOT coalesce(suspended, false))
        + (SELECT count(*) FROM card_c_progress WHERE user_id = p_user_id AND deck_id = p_deck_id
              AND due_date < p_before AND NOT coalesce(suspended, false)))::int;
$$;

-- Were there enough cards on that row's day to meet the goal before midnight?
-- What was done counts too: 6 reviewed + 4 left is enough for a goal of 10.
CREATE OR REPLACE FUNCTION public.streak_goal_possible(
  s public.daily_deck_stats, p_review_limit integer, p_learn_limit integer, p_user_timezone text)
RETURNS boolean LANGUAGE sql STABLE SET search_path = public AS $$
  SELECT greatest(coalesce(s.review_available_count, 0), coalesce(s.cards_reviewed, 0)
           + reviews_due_before(s.user_id, s.deck_id, (s.date + 1)::timestamp AT TIME ZONE p_user_timezone)
         ) >= p_review_limit
      OR greatest(coalesce(s.learn_available_count, 0),
                  coalesce(s.cards_learned, 0) + coalesce(s.new_count, 0)) >= p_learn_limit;
$$;

-- Creates today's rows, carries the streaks over (once a day), and sets inactive / frozen.
CREATE OR REPLACE FUNCTION public.ensure_today_stats_for_user(p_user_id uuid, p_user_timezone text)
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE
  v_tz text := coalesce(nullif(p_user_timezone, ''), 'UTC');
  v_today date := public.local_study_date(v_tz);
  v_review integer;
  v_learn integer;
  v_carry boolean;                     -- today's carry-over still has to be done
  v_deck uuid;
  l public.daily_deck_stats;           -- the deck's last tracked day before today
  g public.daily_user_stats;           -- same, for the global streak
  v_possible boolean;
  v_skipped boolean;                   -- enough cards on a later day without a row (app not opened)
  v_any_possible boolean := false;
  v_any_skipped boolean := false;
BEGIN
  SELECT greatest(review_limit, 1), greatest(learn_limit, 1) INTO v_review, v_learn
    FROM profiles WHERE id = p_user_id;
  v_review := coalesce(v_review, 10);
  v_learn := coalesce(v_learn, 5);

  INSERT INTO daily_user_stats (user_id, date, global_streak, max_global_streak, streak_state,
                                cards_reviewed, cards_learned, updated_at)
  VALUES (p_user_id, v_today, 0, 0, 'inactive', 0, 0, now())
  ON CONFLICT (user_id, date) DO NOTHING;
  SELECT NOT streak_checked INTO v_carry
    FROM daily_user_stats WHERE user_id = p_user_id AND date = v_today;

  FOR v_deck IN SELECT id FROM decks WHERE user_id = p_user_id LOOP
    INSERT INTO daily_deck_stats (user_id, deck_id, date, deck_streak, max_streak, streak_state,
                                  cards_reviewed, cards_learned, review_available_count,
                                  learn_available_count, updated_at)
    VALUES (p_user_id, v_deck, v_today, 0, 0, 'inactive', 0, 0, 0, 0, now())
    ON CONFLICT (user_id, deck_id, date) DO NOTHING;

    IF v_carry THEN
      SELECT * INTO l FROM daily_deck_stats
       WHERE user_id = p_user_id AND deck_id = v_deck AND date < v_today AND streak_checked
       ORDER BY date DESC LIMIT 1;
      IF FOUND THEN
        v_possible := streak_goal_possible(l, v_review, v_learn, v_tz);
        v_skipped := l.date < v_today - 1
          AND (coalesce(l.new_count, 0) >= v_learn
               OR reviews_due_before(p_user_id, v_deck, v_today::timestamp AT TIME ZONE v_tz) >= v_review);
        v_any_possible := v_any_possible OR v_possible;
        v_any_skipped := v_any_skipped OR v_skipped;

        UPDATE daily_deck_stats d SET
          deck_streak = CASE WHEN v_skipped OR (v_possible AND l.streak_state IS DISTINCT FROM 'active')
                             THEN 0 ELSE coalesce(l.deck_streak, 0) END,
          max_streak = greatest(coalesce(d.max_streak, 0), coalesce(l.max_streak, 0)),
          -- may hold counts from last night (rows created early); recounted just below
          review_available_count = 0,
          learn_available_count = 0,
          streak_checked = true
        WHERE d.user_id = p_user_id AND d.deck_id = v_deck AND d.date = v_today AND NOT d.streak_checked;
      END IF;
    END IF;
    UPDATE daily_deck_stats SET streak_checked = true
     WHERE user_id = p_user_id AND deck_id = v_deck AND date = v_today AND NOT streak_checked;

    PERFORM public.refresh_deck_counts(v_deck, v_tz);
  END LOOP;

  IF v_carry THEN
    SELECT * INTO g FROM daily_user_stats
     WHERE user_id = p_user_id AND date < v_today AND streak_checked
     ORDER BY date DESC LIMIT 1;
    UPDATE daily_user_stats u SET
      global_streak = CASE WHEN v_any_skipped OR (v_any_possible AND g.streak_state IS DISTINCT FROM 'active')
                           THEN 0 ELSE coalesce(g.global_streak, 0) END,
      max_global_streak = greatest(coalesce(u.max_global_streak, 0), coalesce(g.max_global_streak, 0)),
      streak_checked = true
    WHERE u.user_id = p_user_id AND u.date = v_today AND NOT u.streak_checked;
  END IF;

  -- Goal not met yet: is there still enough to do today? (nothing to freeze at 0)
  UPDATE daily_deck_stats d SET streak_state = x.state
    FROM (SELECT s.id, CASE WHEN coalesce(s.deck_streak, 0) > 0
                             AND NOT streak_goal_possible(s, v_review, v_learn, v_tz)
                            THEN 'frozen' ELSE 'inactive' END AS state
            FROM daily_deck_stats s WHERE s.user_id = p_user_id AND s.date = v_today) x
   WHERE d.id = x.id AND d.streak_state IS DISTINCT FROM 'active'
     AND d.streak_state IS DISTINCT FROM x.state;

  UPDATE daily_user_stats u SET streak_state = x.state
    FROM (SELECT t.id, CASE WHEN coalesce(t.global_streak, 0) > 0
                             AND NOT EXISTS (SELECT 1 FROM daily_deck_stats s
                                              WHERE s.user_id = p_user_id AND s.date = v_today
                                                AND streak_goal_possible(s, v_review, v_learn, v_tz))
                            THEN 'frozen' ELSE 'inactive' END AS state
            FROM daily_user_stats t WHERE t.user_id = p_user_id AND t.date = v_today) x
   WHERE u.id = x.id AND u.streak_state IS DISTINCT FROM 'active'
     AND u.streak_state IS DISTINCT FROM x.state;
END $$;

-- As before, except that +1 is added to the number carried over above, which already
-- accounts for missed days, instead of to yesterday's.
CREATE OR REPLACE FUNCTION public.update_streaks_after_session(
  p_user_id uuid, p_deck_results jsonb, p_review_limit integer, p_learn_limit integer,
  p_user_timezone text)
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE
  v_today date := public.local_study_date(p_user_timezone);
  r record;
  v_goal_met boolean := false;
  v_total_xp integer := 0;
BEGIN
  IF p_review_limit <= 0 OR p_learn_limit <= 0 THEN
    RAISE EXCEPTION 'review and learn limits must be positive';
  END IF;

  PERFORM public.ensure_today_stats_for_user(p_user_id, p_user_timezone);

  FOR r IN
    SELECT (value->>'deck_id')::uuid AS deck_id,
           greatest(coalesce((value->>'cards_reviewed')::integer, 0), 0) AS cards_reviewed,
           greatest(coalesce((value->>'cards_learned')::integer, 0), 0) AS cards_learned,
           greatest(coalesce((value->>'xp_earned')::integer, 0), 0) AS xp_earned
      FROM jsonb_array_elements(coalesce(p_deck_results, '[]'::jsonb))
  LOOP
    IF NOT EXISTS (SELECT 1 FROM decks d WHERE d.id = r.deck_id AND d.user_id = p_user_id) THEN
      RAISE EXCEPTION 'deck % does not belong to user %', r.deck_id, p_user_id;
    END IF;

    UPDATE daily_deck_stats d SET
      cards_reviewed = d.cards_reviewed + r.cards_reviewed,
      cards_learned = d.cards_learned + r.cards_learned,
      updated_at = now()
    WHERE d.user_id = p_user_id AND d.deck_id = r.deck_id AND d.date = v_today;

    UPDATE daily_user_stats u SET
      cards_reviewed = coalesce(u.cards_reviewed, 0) + r.cards_reviewed,
      cards_learned = coalesce(u.cards_learned, 0) + r.cards_learned,
      updated_at = now()
    WHERE u.user_id = p_user_id AND u.date = v_today;

    v_total_xp := v_total_xp + r.xp_earned;

    UPDATE daily_deck_stats d SET
      deck_streak = coalesce(d.deck_streak, 0) + 1,
      max_streak = greatest(coalesce(d.max_streak, 0), coalesce(d.deck_streak, 0) + 1),
      streak_state = 'active',
      updated_at = now()
    WHERE d.user_id = p_user_id AND d.deck_id = r.deck_id AND d.date = v_today
      AND d.streak_state IS DISTINCT FROM 'active'
      AND (d.cards_reviewed >= p_review_limit OR d.cards_learned >= p_learn_limit);
    v_goal_met := v_goal_met OR FOUND;

    PERFORM public.refresh_deck_counts(r.deck_id, p_user_timezone);
  END LOOP;

  IF v_total_xp > 0 THEN
    UPDATE daily_user_stats u SET total_xp = coalesce(u.total_xp, 0) + v_total_xp, updated_at = now()
     WHERE u.user_id = p_user_id AND u.date = v_today;
    UPDATE profiles SET lifetime_xp = lifetime_xp + v_total_xp WHERE id = p_user_id;
  END IF;

  IF v_goal_met THEN
    UPDATE daily_user_stats u SET
      global_streak = coalesce(u.global_streak, 0) + 1,
      max_global_streak = greatest(coalesce(u.max_global_streak, 0), coalesce(u.global_streak, 0) + 1),
      streak_state = 'active',
      updated_at = now()
    WHERE u.user_id = p_user_id AND u.date = v_today AND u.streak_state IS DISTINCT FROM 'active';
  END IF;
END $$;

REVOKE ALL ON FUNCTION public.reviews_due_before(uuid, uuid, timestamptz) FROM public, anon;
REVOKE ALL ON FUNCTION public.streak_goal_possible(public.daily_deck_stats, integer, integer, text) FROM public, anon;
REVOKE ALL ON FUNCTION public.ensure_today_stats_for_user(uuid, text) FROM public, anon;
REVOKE ALL ON FUNCTION public.update_streaks_after_session(uuid, jsonb, integer, integer, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.reviews_due_before(uuid, uuid, timestamptz) TO authenticated;
GRANT EXECUTE ON FUNCTION public.streak_goal_possible(public.daily_deck_stats, integer, integer, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.ensure_today_stats_for_user(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_streaks_after_session(uuid, jsonb, integer, integer, text) TO authenticated;

COMMIT;
