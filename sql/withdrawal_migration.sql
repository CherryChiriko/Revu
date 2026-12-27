-- Migration: web purchases and the 14-day right to withdraw (EU rules).
-- Run BEFORE deploying the stripe-webhook and withdraw-purchase functions. Safe to re-run.
BEGIN;

CREATE TABLE IF NOT EXISTS public.web_purchases (
  id              text PRIMARY KEY,        -- Stripe checkout session
  user_id         uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  stripe_id       text NOT NULL,           -- sub_… (Pro) or pi_… (Lifetime)
  plan_id         public.plan_id NOT NULL,
  purchased_at    timestamptz NOT NULL DEFAULT now(),
  -- The legal 14 days end at midnight in the buyer's time zone, or later on a weekend or holiday.
  withdraw_until  timestamptz NOT NULL DEFAULT now() + interval '18 days',
  -- The statement, then the two steps that follow it. An empty step is retried.
  withdrawn_at    timestamptz,
  withdrawn_name  text,
  withdrawn_email text,
  refunded_at     timestamptz,
  acknowledged_at timestamptz              -- receipt emailed
);
CREATE INDEX IF NOT EXISTS web_purchases_user_idx ON public.web_purchases (user_id);

-- Buyers only read their own; the edge functions do the writing.
ALTER TABLE public.web_purchases ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.web_purchases FROM anon, authenticated;
GRANT SELECT ON public.web_purchases TO authenticated;
GRANT ALL ON public.web_purchases TO service_role;
DROP POLICY IF EXISTS "web_purchases: owner" ON public.web_purchases;
CREATE POLICY "web_purchases: owner" ON public.web_purchases
  FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

COMMIT;
