-- ============================================================
-- Migration: billing state as two enums, one source of truth.
-- Run AFTER fix_billing_guards.sql, in the Supabase SQL editor. Runs in one transaction.
--
--   plan_id              what the user has NOW      free | pro | lifetime
--   subscription_status  why                        none | active | canceling | past_due | expired
--   billing_interval     how often Pro bills        monthly | annual | NULL
--   pro_current_period_end  when Pro renews or ends
--
-- Rule (enforced): free users are 'none' or 'expired'; pro/lifetime users are the rest.
-- Removed duplicates: plan_tier (old Stripe column), pro_plan, pro_cancel_at_period_end.
-- ============================================================
BEGIN;

DO $$ BEGIN
  CREATE TYPE public.plan_id AS ENUM ('free', 'pro', 'lifetime');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.subscription_status AS ENUM
    ('none', 'active', 'canceling', 'past_due', 'expired');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- The guard trigger would block this backfill; it's recreated below.
DROP TRIGGER IF EXISTS protect_billing_columns_trigger ON public.profiles;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS plan_tier text,
  ADD COLUMN IF NOT EXISTS billing_interval text,
  ADD COLUMN IF NOT EXISTS pro_plan text,
  ADD COLUMN IF NOT EXISTS pro_cancel_at_period_end boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS plan_new public.plan_id,
  ADD COLUMN IF NOT EXISTS status_new public.subscription_status;

-- Merge what both webhooks wrote (Stripe used plan_tier, RevenueCat used plan_id).
-- Stripe 'canceled' means the subscription is over; "ends later" was active + cancel flag.
UPDATE public.profiles p SET
  plan_new = x.plan,
  status_new = CASE
    WHEN x.plan = 'lifetime' THEN 'active'
    WHEN x.plan = 'pro' AND p.subscription_status = 'past_due' THEN 'past_due'
    WHEN x.plan = 'pro' AND p.pro_cancel_at_period_end THEN 'canceling'
    WHEN x.plan = 'pro' THEN 'active'
    WHEN x.ever_paid THEN 'expired'
    ELSE 'none'
  END::public.subscription_status,
  billing_interval = CASE WHEN x.plan = 'pro'
                          THEN coalesce(p.billing_interval, p.pro_plan) END
FROM (
  SELECT id,
    CASE
      WHEN plan_id::text = 'lifetime' OR plan_tier = 'lifetime' THEN 'lifetime'
      WHEN (plan_id::text = 'pro' OR plan_tier IN ('pro', 'ai'))
           AND subscription_status::text IN ('active', 'trialing', 'past_due')
           AND coalesce(pro_current_period_end > now(), true) THEN 'pro'
      ELSE 'free'
    END::public.plan_id AS plan,
    (stripe_subscription_id IS NOT NULL
      OR plan_id::text <> 'free'
      OR coalesce(plan_tier, 'free') <> 'free'
      OR subscription_status::text IN ('canceled', 'expired', 'past_due')) AS ever_paid
  FROM public.profiles
) x
WHERE x.id = p.id;

DROP INDEX IF EXISTS public.idx_profiles_period_end;

ALTER TABLE public.profiles
  DROP COLUMN plan_id,
  DROP COLUMN subscription_status,
  DROP COLUMN plan_tier,
  DROP COLUMN pro_plan,
  DROP COLUMN pro_cancel_at_period_end;

ALTER TABLE public.profiles RENAME COLUMN plan_new TO plan_id;
ALTER TABLE public.profiles RENAME COLUMN status_new TO subscription_status;

ALTER TABLE public.profiles
  ALTER COLUMN plan_id SET DEFAULT 'free',
  ALTER COLUMN plan_id SET NOT NULL,
  ALTER COLUMN subscription_status SET DEFAULT 'none',
  ALTER COLUMN subscription_status SET NOT NULL,
  DROP CONSTRAINT IF EXISTS profiles_billing_interval_check,
  ADD CONSTRAINT profiles_billing_interval_check
    CHECK (billing_interval IS NULL OR billing_interval IN ('monthly', 'annual')),
  ADD CONSTRAINT profiles_plan_matches_status CHECK (
    (plan_id = 'free') = (subscription_status IN ('none', 'expired'))
  );

CREATE INDEX IF NOT EXISTS idx_profiles_period_end
  ON public.profiles (pro_current_period_end) WHERE plan_id = 'pro';

-- Billing columns: only the webhooks (service_role) or you in the SQL editor may change them.
CREATE OR REPLACE FUNCTION public.protect_billing_columns()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  -- no JWT role = direct DB connection (SQL editor)
  IF coalesce(auth.role(), 'service_role') = 'service_role' THEN RETURN NEW; END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.plan_id := 'free';
    NEW.subscription_status := 'none';
    NEW.billing_interval := NULL;
    NEW.pro_current_period_end := NULL;
    NEW.stripe_customer_id := NULL;
    NEW.stripe_subscription_id := NULL;
    NEW.imported_cards_this_month := 0;
    RETURN NEW;
  END IF;

  IF NEW.plan_id IS DISTINCT FROM OLD.plan_id
    OR NEW.subscription_status IS DISTINCT FROM OLD.subscription_status
    OR NEW.billing_interval IS DISTINCT FROM OLD.billing_interval
    OR NEW.pro_current_period_end IS DISTINCT FROM OLD.pro_current_period_end
    OR NEW.stripe_customer_id IS DISTINCT FROM OLD.stripe_customer_id
    OR NEW.stripe_subscription_id IS DISTINCT FROM OLD.stripe_subscription_id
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

CREATE TRIGGER protect_billing_columns_trigger
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_billing_columns();

CREATE OR REPLACE FUNCTION public.is_pro(p_user uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce((SELECT plan_id <> 'free' FROM profiles WHERE id = p_user), false);
$$;

COMMIT;

-- Check afterwards:
--   SELECT plan_id, subscription_status, count(*) FROM profiles GROUP BY 1, 2;
--   Your admin row should read: free | expired  (Pro ended 2026-10-09).
