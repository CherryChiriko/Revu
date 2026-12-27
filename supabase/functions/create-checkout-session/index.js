import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import Stripe from "npm:stripe@^14.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.0.0";

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') || '', {
  apiVersion: '2022-11-15',
  httpClient: Stripe.createFetchHttpClient(),
});

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    const jwt = authHeader?.replace('Bearer ', '');

    console.log('Authorization header present:', !!authHeader);

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') || '',
      Deno.env.get('SUPABASE_ANON_KEY') || ''
    );

    const { data: { user }, error: userError } = await supabase.auth.getUser(jwt);

    if (userError) {
      console.error('❌ auth.getUser() error:', userError);
    }
    console.log('Resolved user:', user?.id ?? 'NONE');

    if (!user) {
      console.error('❌ No authenticated user — refusing to create checkout session without client_reference_id');
      return new Response(JSON.stringify({ error: 'Not authenticated' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 401,
      });
    }

    const { planId, billingCycle } = await req.json();
    console.log('Requested plan:', planId, billingCycle);

    let priceId = '';
    
    // Resolve Stripe Price ID based on planId and billingCycle
    if (planId === 'pro') {
      priceId = billingCycle === 'annual'
        ? Deno.env.get('STRIPE_PRICE_PRO_ANNUAL')
        : Deno.env.get('STRIPE_PRICE_PRO_MONTHLY');
    } else if (planId === 'lifetime') {
      priceId = Deno.env.get('STRIPE_PRICE_LIFETIME');
    }

    if (!priceId) {
      throw new Error(`Invalid plan or price ID missing for ${planId} (${billingCycle})`);
    }

    if (planId === 'lifetime') {
      const { data: available, error: stockError } = await supabase.rpc('lifetime_available');
      if (stockError) throw stockError;
      if (!available) {
        return new Response(JSON.stringify({ error: 'Lifetime is sold out' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 409,
        });
      }
    }

    console.log('Creating checkout session with client_reference_id:', user.id);

    const session = await stripe.checkout.sessions.create({
      client_reference_id: user.id,
      line_items: [{ price: priceId, quantity: 1 }],
      mode: planId === 'lifetime' ? 'payment' : 'subscription',
      managed_payments: { enabled: false },
      // shortcut: people paying at the same time can pass the limit by a few; reserve places if that matters.
      // Stripe's minimum is 30 minutes; without this the page stays payable for 24 hours.
      ...(planId === 'lifetime' && { expires_at: Math.floor(Date.now() / 1000) + 31 * 60 }),
      success_url: `${req.headers.get('origin')}/settings?checkout=success`,
      cancel_url: `${req.headers.get('origin')}/settings?checkout=cancel`,
    });

    console.log('✅ Checkout session created:', session.id, 'client_reference_id:', session.client_reference_id);

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  } catch (error) {
    console.error('❌ create-checkout-session error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});