-- Migration: deck covers (Pro). NULL = show the language flag.
ALTER TABLE public.decks
  ADD COLUMN IF NOT EXISTS cover text;

ALTER TABLE public.decks
  DROP CONSTRAINT IF EXISTS decks_cover_length_check,
  ADD CONSTRAINT decks_cover_length_check CHECK (cover IS NULL OR char_length(cover) <= 16);

-- Only Pro / lifetime users may set a custom cover.
CREATE OR REPLACE FUNCTION public.guard_deck_cover()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.cover IS NOT NULL
     AND (TG_OP = 'INSERT' OR NEW.cover IS DISTINCT FROM OLD.cover)
     AND auth.role() <> 'service_role'
     AND coalesce((SELECT plan_id FROM profiles WHERE id = NEW.user_id), 'free') = 'free' THEN
    RAISE EXCEPTION 'Custom deck covers are a Pro feature';
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS decks_guard_cover ON public.decks;
CREATE TRIGGER decks_guard_cover
  BEFORE INSERT OR UPDATE ON public.decks
  FOR EACH ROW EXECUTE FUNCTION public.guard_deck_cover();
