-- ============================================================
-- Fix: "record new has no field pro_plan" / plan gating holes.
-- Safe to re-run. Run in the Supabase SQL editor.
-- ============================================================

-- 1. The billing trigger reads these columns; if any is missing, every
--    profiles write (and anything that touches profiles) errors out.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS plan_id text NOT NULL DEFAULT 'free',
  ADD COLUMN IF NOT EXISTS subscription_status text NOT NULL DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS pro_current_period_end timestamptz,
  ADD COLUMN IF NOT EXISTS pro_cancel_at_period_end boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS stripe_customer_id text,
  ADD COLUMN IF NOT EXISTS stripe_subscription_id text,
  ADD COLUMN IF NOT EXISTS pro_plan text,
  ADD COLUMN IF NOT EXISTS import_usage_month text,
  ADD COLUMN IF NOT EXISTS imported_cards_this_month integer NOT NULL DEFAULT 0;

-- 2. Billing columns: client can't set them on INSERT (signup made anyone Pro)
--    nor change them on UPDATE; client can't lower this month's import counter.
CREATE OR REPLACE FUNCTION public.protect_billing_columns()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.role() = 'service_role' THEN RETURN NEW; END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.plan_id := 'free';
    NEW.subscription_status := 'active';
    NEW.pro_current_period_end := NULL;
    NEW.pro_cancel_at_period_end := false;
    NEW.stripe_customer_id := NULL;
    NEW.stripe_subscription_id := NULL;
    NEW.pro_plan := NULL;
    NEW.imported_cards_this_month := 0;
    RETURN NEW;
  END IF;

  IF NEW.plan_id IS DISTINCT FROM OLD.plan_id
    OR NEW.subscription_status IS DISTINCT FROM OLD.subscription_status
    OR NEW.pro_current_period_end IS DISTINCT FROM OLD.pro_current_period_end
    OR NEW.pro_cancel_at_period_end IS DISTINCT FROM OLD.pro_cancel_at_period_end
    OR NEW.stripe_customer_id IS DISTINCT FROM OLD.stripe_customer_id
    OR NEW.stripe_subscription_id IS DISTINCT FROM OLD.stripe_subscription_id
    OR NEW.pro_plan IS DISTINCT FROM OLD.pro_plan
  THEN
    RAISE EXCEPTION 'Billing fields can only be modified by the billing system';
  END IF;

  IF NEW.import_usage_month IS DISTINCT FROM OLD.import_usage_month
     AND NEW.import_usage_month IS DISTINCT FROM to_char(now(), 'YYYY-MM') THEN
    RAISE EXCEPTION 'Invalid import usage month';
  END IF;

  IF NEW.import_usage_month IS NOT DISTINCT FROM OLD.import_usage_month
     AND NEW.imported_cards_this_month < OLD.imported_cards_this_month THEN
    RAISE EXCEPTION 'Import usage cannot be decreased';
  END IF;

  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS protect_billing_columns_trigger ON public.profiles;
CREATE TRIGGER protect_billing_columns_trigger
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_billing_columns();

-- 3. Single source of truth for "is Pro" on the server (expired = free).
CREATE OR REPLACE FUNCTION public.is_pro(p_user uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(
    (SELECT plan_id <> 'free' AND subscription_status <> 'expired'
       FROM profiles WHERE id = p_user),
    false);
$$;

CREATE OR REPLACE FUNCTION public.guard_deck_cover()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.cover IS NOT NULL
     AND (TG_OP = 'INSERT' OR NEW.cover IS DISTINCT FROM OLD.cover)
     AND auth.role() <> 'service_role'
     AND NOT public.is_pro(NEW.user_id) THEN
    RAISE EXCEPTION 'Custom deck covers are a Pro feature';
  END IF;
  RETURN NEW;
END $$;

-- 4. Custom multiple-choice options for the quiz study mode.
ALTER TABLE public.cards_a
  ADD COLUMN IF NOT EXISTS quiz_options text[];

-- Self-checks (as a normal signed-in user):
--   INSERT INTO profiles (id, username, plan_id) VALUES (auth.uid(), 'x', 'pro');  -- row lands as 'free'
--   UPDATE profiles SET imported_cards_this_month = 0 WHERE id = auth.uid();       -- must error if > 0
