-- One-time repair: daily totals and XP that were counted more than once per session.
-- Deploy the app fix first, then run STEP 1, read the result, and only then run STEP 2.
--
-- Rebuilt from card_review_events (one row per rated card, kept for 90 days). Totals are only
-- ever lowered, and days without events are left alone. If one session of a day was logged and
-- another wasn't, that day would come out too low: check the preview.
-- XP has no per-card record, so it is scaled down by the same ratio as the day's cards.
-- Streaks and study time are not changed.
-- shortcut: one timezone for all users; if some live elsewhere, run it per user with theirs.

-- ── STEP 1: preview. Changes nothing except creating the table stats_repair. ────────────────
CREATE TABLE public.stats_repair AS
WITH events AS (
  -- a repeated save could log the same rating twice
  SELECT DISTINCT user_id, deck_id, card_id, session_type, reviewed_at,
         (reviewed_at AT TIME ZONE 'Australia/Sydney')::date AS date
    FROM public.card_review_events
), counted AS (
  -- deck_id NULL = the user's total for the day
  SELECT user_id, deck_id, date,
         count(*) FILTER (WHERE session_type = 'review')::int AS reviewed,
         count(*) FILTER (WHERE session_type = 'learn')::int  AS learned
    FROM events
   GROUP BY GROUPING SETS ((user_id, date), (user_id, deck_id, date))
), stored AS (
  SELECT user_id, NULL::uuid AS deck_id, date, coalesce(cards_reviewed, 0) AS reviewed,
         coalesce(cards_learned, 0) AS learned, coalesce(total_xp, 0) AS xp
    FROM public.daily_user_stats
  UNION ALL
  SELECT user_id, deck_id, date, cards_reviewed, cards_learned, 0 FROM public.daily_deck_stats
), fixed AS (
  SELECT s.user_id, s.deck_id, s.date,
         s.reviewed AS old_reviewed, least(s.reviewed, c.reviewed) AS new_reviewed,
         s.learned  AS old_learned,  least(s.learned, c.learned)   AS new_learned,
         s.xp       AS old_xp
    FROM stored s
    JOIN counted c ON c.user_id = s.user_id AND c.date = s.date
                  AND c.deck_id IS NOT DISTINCT FROM s.deck_id
)
SELECT *, round(old_xp * (new_reviewed + new_learned)::numeric
                / (old_reviewed + old_learned))::int AS new_xp
  FROM fixed
 WHERE new_reviewed + new_learned < old_reviewed + old_learned;

-- Not readable through the app's API.
ALTER TABLE public.stats_repair ENABLE ROW LEVEL SECURITY;

SELECT * FROM public.stats_repair ORDER BY user_id, date, deck_id NULLS FIRST;

-- ── STEP 2: apply. Run once. ────────────────────────────────────────────────────────────────
/*
BEGIN;
UPDATE public.daily_user_stats s
   SET cards_reviewed = s.cards_reviewed - (r.old_reviewed - r.new_reviewed),
       cards_learned  = s.cards_learned  - (r.old_learned - r.new_learned),
       total_xp       = s.total_xp       - (r.old_xp - r.new_xp)
  FROM public.stats_repair r
 WHERE r.deck_id IS NULL AND s.user_id = r.user_id AND s.date = r.date;

UPDATE public.daily_deck_stats s
   SET cards_reviewed = s.cards_reviewed - (r.old_reviewed - r.new_reviewed),
       cards_learned  = s.cards_learned  - (r.old_learned - r.new_learned)
  FROM public.stats_repair r
 WHERE s.user_id = r.user_id AND s.deck_id = r.deck_id AND s.date = r.date;

UPDATE public.profiles p
   SET lifetime_xp = greatest(0, p.lifetime_xp - r.extra)
  FROM (SELECT user_id, sum(old_xp - new_xp)::int AS extra FROM public.stats_repair GROUP BY 1) r
 WHERE p.id = r.user_id;

-- Keeps the old values (to undo by hand) and stops STEP 2 from being applied twice.
ALTER TABLE public.stats_repair RENAME TO stats_repair_done;
COMMIT;
*/
