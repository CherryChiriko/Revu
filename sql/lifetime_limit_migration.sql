-- Migration: sell Lifetime to at most 300 people, web and Google Play together.
-- Run BEFORE deploying create-checkout-session, stripe-webhook and revenuecat-webhook. Safe to re-run.
BEGIN;

-- One row per real sale, written by the two webhooks. Plans you give away and test purchases
-- have no row, so they don't count. A refunded or deleted account frees its place.
CREATE TABLE IF NOT EXISTS public.lifetime_sales (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  store   text NOT NULL CHECK (store IN ('web', 'play')),
  sold_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.lifetime_sales ENABLE ROW LEVEL SECURITY; -- no policies: only the webhooks
REVOKE ALL ON public.lifetime_sales FROM anon, authenticated;
GRANT ALL ON public.lifetime_sales TO service_role;

-- Says only yes or no, so the number of sales stays private. To change the limit, edit 300 and re-run.
CREATE OR REPLACE FUNCTION public.lifetime_available()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT count(*) < 300 FROM lifetime_sales s
    JOIN profiles p ON p.id = s.user_id AND p.plan_id = 'lifetime';
$$;
REVOKE ALL ON FUNCTION public.lifetime_available() FROM public;
GRANT EXECUTE ON FUNCTION public.lifetime_available() TO anon, authenticated, service_role;

COMMIT;

-- How many are sold (run in the SQL editor):
--   SELECT s.store, count(*) FROM lifetime_sales s
--     JOIN profiles p ON p.id = s.user_id AND p.plan_id = 'lifetime' GROUP BY 1;
