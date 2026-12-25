-- Migration: import only some cards of a marketplace deck, and add the rest later.
-- Run after shared_decks_migration.sql and part_of_speech_migration.sql; safe to re-run.
BEGIN;

-- Which marketplace card a copied card came from, so it is recognised even after an edit.
ALTER TABLE public.cards_a ADD COLUMN IF NOT EXISTS source_card_id uuid;
ALTER TABLE public.cards_c ADD COLUMN IF NOT EXISTS source_card_id uuid;

-- The caller's deck that imports of this marketplace deck go to, or NULL.
-- Clones of an imported deck carry the same source_deck_id: the oldest one is the import.
CREATE OR REPLACE FUNCTION public.imported_deck_id(p_deck_id uuid)
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT d.id FROM decks d JOIN decks s ON s.id = d.source_deck_id
   WHERE s.id = p_deck_id AND d.user_id = auth.uid() AND d.is_linked = s.is_official
     AND (d.is_linked OR d.study_mode IS NOT DISTINCT FROM s.study_mode)
   ORDER BY d.created_at, d.id LIMIT 1;
$$;

-- Cards of a public deck, in deck order. owned = already in the caller's deck.
-- Copies made before source_card_id existed are matched on their text.
CREATE OR REPLACE FUNCTION public.public_deck_cards(p_deck_id uuid)
RETURNS TABLE (card_id uuid, front text, back text, owned boolean, pos bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH mine AS (SELECT public.imported_deck_id(p_deck_id) AS id),
  src AS (SELECT id FROM decks WHERE id = p_deck_id AND is_public),
  c AS (
    SELECT id, front, back, created_at,
           id IN (SELECT p.card_id FROM card_a_progress p WHERE p.user_id = auth.uid())
           OR id IN (SELECT x.source_card_id FROM cards_a x
                      WHERE x.deck_id = (SELECT id FROM mine) AND x.source_card_id IS NOT NULL)
           OR (front, coalesce(back, '')) IN (
                SELECT x.front, coalesce(x.back, '') FROM cards_a x
                 WHERE x.deck_id = (SELECT id FROM mine) AND x.source_card_id IS NULL) AS owned
      FROM cards_a WHERE deck_id = (SELECT id FROM src)
    UNION ALL
    SELECT id, front, back, created_at,
           id IN (SELECT p.card_id FROM card_c_progress p WHERE p.user_id = auth.uid())
           OR id IN (SELECT x.source_card_id FROM cards_c x
                      WHERE x.deck_id = (SELECT id FROM mine) AND x.source_card_id IS NOT NULL)
           OR (front, coalesce(back, '')) IN (
                SELECT x.front, coalesce(x.back, '') FROM cards_c x
                 WHERE x.deck_id = (SELECT id FROM mine) AND x.source_card_id IS NULL)
      FROM cards_c WHERE deck_id = (SELECT id FROM src)
  )
  SELECT id, front, back, coalesce(owned, false), row_number() OVER (ORDER BY created_at, id) FROM c;
$$;

REVOKE ALL ON FUNCTION public.imported_deck_id(uuid) FROM public, anon;
REVOKE ALL ON FUNCTION public.public_deck_cards(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.imported_deck_id(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.public_deck_cards(uuid) TO authenticated;

-- Adds cards of a public deck to the caller's deck, creating it the first time. Cards already
-- there are skipped. p_card_ids = the chosen cards; NULL = the next ones the plan allows.
-- Official decks are linked, decks published by users are copied. Free = 200 cards a month.
-- Returns the id of the caller's deck.
DROP FUNCTION IF EXISTS public.import_deck(uuid); -- two versions would make calls ambiguous
CREATE OR REPLACE FUNCTION public.import_deck(p_deck_id uuid, p_card_ids uuid[] DEFAULT NULL)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  free_limit constant int := 200;
  uid uuid := auth.uid();
  src public.decks;
  target uuid;
  picked uuid[];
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

  target := public.imported_deck_id(p_deck_id);
  picked := ARRAY(SELECT card_id FROM public.public_deck_cards(p_deck_id)
                   WHERE NOT owned AND (p_card_ids IS NULL OR card_id = ANY (p_card_ids))
                   ORDER BY pos);
  IF cardinality(picked) > remaining THEN
    IF p_card_ids IS NOT NULL OR (remaining = 0 AND target IS NULL) THEN
      RAISE EXCEPTION 'Free imports are limited to % cards per month. You have % remaining.',
        free_limit, remaining;
    END IF;
    picked := picked[1:remaining];
  END IF;
  IF cardinality(picked) = 0 THEN
    IF target IS NULL THEN RAISE EXCEPTION 'No cards to import'; END IF;
    RETURN target;
  END IF;

  IF target IS NULL THEN
    INSERT INTO decks (user_id, name, description, language, study_mode, tags,
                       cards_count, new_count, due_count, waiting_count, mastered_count,
                       suspended_count, active_cards_count, status, created_at,
                       source_deck_id, is_linked)
    VALUES (uid, src.name, src.description, src.language, src.study_mode, src.tags,
            0, 0, 0, 0, 0, 0, 0, 'learning', now(), src.id, src.is_official)
    RETURNING id INTO target;
  END IF;

  -- Refresh counts once at the end instead of once per card.
  PERFORM set_config('revu.skip_refresh', 'on', true);
  IF NOT src.is_official THEN
    IF src.study_mode = 'C' THEN
      WITH c AS (
        INSERT INTO cards_c (front, reading, back, part_of_speech, "audioUrl", tones,
                             "strokeColors", created_at, deck_id, source_card_id)
        SELECT front, reading, back, part_of_speech, "audioUrl", tones,
               "strokeColors", now(), target, id
          FROM cards_c WHERE id = ANY (picked)
        RETURNING id
      )
      SELECT array_agg(id) INTO picked FROM c;
    ELSE
      WITH c AS (
        INSERT INTO cards_a (front, back, "audioUrl", created_at, deck_id, source_card_id)
        SELECT front, back, "audioUrl", now(), target, id
          FROM cards_a WHERE id = ANY (picked)
        RETURNING id
      )
      SELECT array_agg(id) INTO picked FROM c;
    END IF;
  END IF;

  IF src.study_mode = 'C' THEN
    INSERT INTO card_c_progress (user_id, card_id, deck_id, status, ease_factor,
                                 review_interval, repetitions, suspended)
    SELECT uid, id, target, 'new', 2.5, 0, 0, false FROM unnest(picked) AS id;
  ELSE
    INSERT INTO card_a_progress (user_id, card_id, deck_id, status, ease_factor,
                                 review_interval, repetitions, suspended)
    SELECT uid, id, target, 'new', 2.5, 0, 0, false FROM unnest(picked) AS id;
  END IF;
  PERFORM set_config('revu.skip_refresh', 'off', true);
  PERFORM public.refresh_deck_counts(target, 'UTC');

  UPDATE profiles SET import_usage_month = month,
                      imported_cards_this_month = used + cardinality(picked)
    WHERE id = uid;
  RETURN target;
END $$;

REVOKE ALL ON FUNCTION public.import_deck(uuid, uuid[]) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.import_deck(uuid, uuid[]) TO authenticated;

COMMIT;
