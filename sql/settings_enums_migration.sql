-- ============================================================
-- Migration: settings columns → enums, matching what Settings lets you pick.
-- Run AFTER fix_profile_defaults.sql and fix_profile_language.sql. One transaction.
--
--   date_format        monday | sunday                      (DisplaySection)
--   default_deck_view  large | compact                      (DisplaySection)
--   heatmap_metric     consistency | studied | learned      (UI hidden, still saved)
--   theme              dark | light | ocean | sakura        (src/assets/themes.js)
--   language           en | fr | NULL (= device language)   (src/i18n.js)
--   billing_interval   monthly | annual | NULL              (webhooks)
--
-- Adding an option later: ALTER TYPE ... ADD VALUE '...';  (outside a transaction)
-- ============================================================
BEGIN;

DO $$ BEGIN CREATE TYPE public.week_start AS ENUM ('monday', 'sunday');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.deck_view AS ENUM ('large', 'compact');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.heatmap_metric AS ENUM ('consistency', 'studied', 'learned');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.theme_id AS ENUM ('dark', 'light', 'ocean', 'sakura');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.ui_language AS ENUM ('en', 'fr');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.billing_interval AS ENUM ('monthly', 'annual');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Repair anything outside the allowed sets so the casts can't fail.
UPDATE public.profiles SET heatmap_metric = 'consistency'
  WHERE heatmap_metric IS NULL OR heatmap_metric NOT IN ('consistency', 'studied', 'learned');
UPDATE public.profiles SET theme = 'dark'
  WHERE theme IS NULL OR theme NOT IN ('dark', 'light', 'ocean', 'sakura');

-- The billing guard compares billing_interval; drop it while the type changes.
DROP TRIGGER IF EXISTS protect_billing_columns_trigger ON public.profiles;

ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_date_format_check,
  DROP CONSTRAINT IF EXISTS profiles_default_deck_view_check,
  DROP CONSTRAINT IF EXISTS profiles_language_check,
  DROP CONSTRAINT IF EXISTS profiles_billing_interval_check,
  ALTER COLUMN date_format DROP DEFAULT,
  ALTER COLUMN default_deck_view DROP DEFAULT,
  ALTER COLUMN heatmap_metric DROP DEFAULT,
  ALTER COLUMN theme DROP DEFAULT;

ALTER TABLE public.profiles
  ALTER COLUMN date_format       TYPE public.week_start       USING date_format::public.week_start,
  ALTER COLUMN default_deck_view TYPE public.deck_view        USING default_deck_view::public.deck_view,
  ALTER COLUMN heatmap_metric    TYPE public.heatmap_metric   USING heatmap_metric::public.heatmap_metric,
  ALTER COLUMN theme             TYPE public.theme_id         USING theme::public.theme_id,
  ALTER COLUMN language          TYPE public.ui_language      USING language::public.ui_language,
  ALTER COLUMN billing_interval  TYPE public.billing_interval USING billing_interval::public.billing_interval;

ALTER TABLE public.profiles
  ALTER COLUMN date_format       SET DEFAULT 'monday',  ALTER COLUMN date_format       SET NOT NULL,
  ALTER COLUMN default_deck_view SET DEFAULT 'large',   ALTER COLUMN default_deck_view SET NOT NULL,
  ALTER COLUMN heatmap_metric    SET DEFAULT 'consistency', ALTER COLUMN heatmap_metric SET NOT NULL,
  ALTER COLUMN theme             SET DEFAULT 'dark',    ALTER COLUMN theme             SET NOT NULL;

CREATE TRIGGER protect_billing_columns_trigger
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_billing_columns();

-- Same signature (the client is unchanged), but it now only updates the caller's own row:
-- before, any logged-in user could pass someone else's id.
CREATE OR REPLACE FUNCTION public.update_user_display_settings(
  p_user_id           uuid,
  p_date_format       text,
  p_default_deck_view text,
  p_heatmap_metric    text
)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF p_user_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'Not allowed';
  END IF;
  UPDATE public.profiles SET
    date_format       = p_date_format::week_start,
    default_deck_view = p_default_deck_view::deck_view,
    heatmap_metric    = p_heatmap_metric::heatmap_metric
  WHERE id = p_user_id;
END $$;

-- Pro themes are Pro-only in the DB too, not just in the UI.
CREATE OR REPLACE FUNCTION public.protect_pro_theme()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF coalesce(auth.role(), 'service_role') <> 'service_role'
     AND NEW.theme IN ('ocean', 'sakura')
     AND NEW.theme IS DISTINCT FROM OLD.theme
     AND NOT public.is_pro(NEW.id) THEN
    RAISE EXCEPTION 'This theme requires Pro';
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS protect_pro_theme_trigger ON public.profiles;
CREATE TRIGGER protect_pro_theme_trigger
  BEFORE UPDATE OF theme ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_pro_theme();

-- profiles.email follows auth.users.email (the password re-auth in Settings reads it).
CREATE OR REPLACE FUNCTION public.sync_profile_email()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.profiles SET email = NEW.email WHERE id = NEW.id;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS sync_profile_email_trigger ON auth.users;
CREATE TRIGGER sync_profile_email_trigger
  AFTER UPDATE OF email ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.sync_profile_email();

-- Fix rows that already drifted.
UPDATE public.profiles p SET email = u.email
  FROM auth.users u WHERE u.id = p.id AND p.email IS DISTINCT FROM u.email;

COMMIT;

-- Check: SELECT theme, language, date_format, default_deck_view, count(*) FROM profiles GROUP BY 1,2,3,4;
