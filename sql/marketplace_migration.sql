-- Migration: deck marketplace (free decks only)
-- Users publish decks they own; anyone can browse; signed-in users import a copy.

ALTER TABLE public.decks
  ADD COLUMN IF NOT EXISTS is_public boolean NOT NULL DEFAULT false,
  -- set on imported decks (and copies of them); no FK so deleting the original keeps the mark
  ADD COLUMN IF NOT EXISTS source_deck_id uuid;

-- A deck that came from the marketplace can never be published, and the mark can't be removed.
CREATE OR REPLACE FUNCTION public.guard_deck_publish()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND OLD.source_deck_id IS NOT NULL
     AND NEW.source_deck_id IS DISTINCT FROM OLD.source_deck_id THEN
    RAISE EXCEPTION 'source_deck_id cannot be changed';
  END IF;
  IF NEW.is_public AND NEW.source_deck_id IS NOT NULL THEN
    RAISE EXCEPTION 'This deck comes from the marketplace and cannot be published';
  END IF;
  -- Catches re-uploads (export + re-import): only checked when a deck goes public.
  IF NEW.is_public AND (TG_OP = 'INSERT' OR NOT OLD.is_public)
     AND public.deck_matches_public_deck(NEW.id, NEW.user_id) THEN
    RAISE EXCEPTION 'This deck matches a deck already on the marketplace';
  END IF;
  RETURN NEW;
END $$;

-- True when >= 80% of this deck's card fronts appear in one public deck owned by someone else.
-- shortcut: exact front match only, so lightly edited copies pass; upgrade to fuzzy match if abused.
CREATE OR REPLACE FUNCTION public.deck_matches_public_deck(p_deck_id uuid, p_owner uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH mine AS (
    SELECT DISTINCT front FROM cards_a WHERE deck_id = p_deck_id
    UNION SELECT DISTINCT front FROM cards_c WHERE deck_id = p_deck_id
  ),
  total AS (SELECT count(*) AS n FROM mine)
  SELECT EXISTS (
    SELECT 1
    FROM decks d
    JOIN (SELECT deck_id, front FROM cards_a UNION SELECT deck_id, front FROM cards_c) o
      ON o.deck_id = d.id
    JOIN mine m ON m.front = o.front
    WHERE d.is_public AND d.user_id <> p_owner AND d.id <> p_deck_id
    GROUP BY d.id
    HAVING count(DISTINCT o.front) >= 0.8 * (SELECT n FROM total)
  ) AND (SELECT n FROM total) > 0;
$$;

CREATE INDEX IF NOT EXISTS idx_cards_a_front ON public.cards_a (front);
CREATE INDEX IF NOT EXISTS idx_cards_c_front ON public.cards_c (front);

DROP TRIGGER IF EXISTS decks_guard_publish ON public.decks;
CREATE TRIGGER decks_guard_publish
  BEFORE INSERT OR UPDATE ON public.decks
  FOR EACH ROW EXECUTE FUNCTION public.guard_deck_publish();

-- Public read access (adds to the existing owner policies)
DROP POLICY IF EXISTS "decks: public read" ON public.decks;
CREATE POLICY "decks: public read" ON public.decks
  FOR SELECT USING (is_public);

DROP POLICY IF EXISTS "cards_a: public read" ON public.cards_a;
CREATE POLICY "cards_a: public read" ON public.cards_a
  FOR SELECT USING (EXISTS (SELECT 1 FROM public.decks d WHERE d.id = deck_id AND d.is_public));

DROP POLICY IF EXISTS "cards_c: public read" ON public.cards_c;
CREATE POLICY "cards_c: public read" ON public.cards_c
  FOR SELECT USING (EXISTS (SELECT 1 FROM public.decks d WHERE d.id = deck_id AND d.is_public));

-- Copies a public deck (cards + fresh progress) to the caller. Returns the new deck id.
CREATE OR REPLACE FUNCTION public.import_deck(p_deck_id uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  uid uuid := auth.uid();
  src public.decks;
  new_id uuid;
  n int;
  prof public.profiles;
  month text := to_char(now(), 'YYYY-MM');
  used int;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;

  SELECT * INTO src FROM decks WHERE id = p_deck_id AND is_public;
  IF NOT FOUND THEN RAISE EXCEPTION 'Deck not found'; END IF;
  IF src.user_id = uid THEN RAISE EXCEPTION 'You already own this deck'; END IF;
  IF EXISTS (SELECT 1 FROM decks WHERE user_id = uid AND source_deck_id = p_deck_id) THEN
    RAISE EXCEPTION 'You already imported this deck';
  END IF;

  -- Monthly import limit, same rule as the app's CSV import (free = 200 cards/month).
  SELECT * INTO prof FROM profiles WHERE id = uid FOR UPDATE;
  used := CASE WHEN prof.import_usage_month = month THEN prof.imported_cards_this_month ELSE 0 END;
  IF coalesce(prof.plan_id, 'free') = 'free' AND used + src.cards_count > 200 THEN
    RAISE EXCEPTION 'Free imports are limited to 200 cards per month. You have % remaining.',
      greatest(0, 200 - used);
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
  UPDATE profiles SET import_usage_month = month, imported_cards_this_month = used + n
    WHERE id = uid;
  RETURN new_id;
END $$;

REVOKE ALL ON FUNCTION public.import_deck(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.import_deck(uuid) TO authenticated;

-- Self-checks (run manually):
--   UPDATE decks SET is_public = true WHERE source_deck_id IS NOT NULL;  -- must error
--   As user B: create a deck with the same fronts as a public deck of user A, then
--   UPDATE decks SET is_public = true WHERE id = '<B deck>';             -- must error
--   As a free user with 190 imports this month: SELECT import_deck('<20-card deck>'); -- must error
