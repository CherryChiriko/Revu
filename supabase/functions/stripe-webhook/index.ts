import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@12.0.0?target=deno";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.0.0";

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') || '', {
  apiVersion: '2022-11-15',
  httpClient: Stripe.createFetchHttpClient(),
});

const supabaseAdmin = createClient(
  Deno.env.get('SUPABASE_URL') || '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''
);

function getPeriodEnd(subscription: Stripe.Subscription): number | null {
  const itemPeriodEnd = subscription.items?.data?.[0]?.current_period_end;
  if (itemPeriodEnd) return itemPeriodEnd;

  if ((subscription as any).current_period_end) {
    return (subscription as any).current_period_end;
  }

  return null;
}

function safeToISOString(unixSeconds: number | null): string | null {
  if (!unixSeconds) return null;
  return new Date(unixSeconds * 1000).toISOString();
}

// Stripe subscription -> our billing columns (enums in sql/plan_enums_migration.sql).
// plan_id says what they have now; subscription_status says why.
function billingFromSubscription(subscription: Stripe.Subscription) {
  const recurring = subscription.items?.data?.[0]?.price?.recurring?.interval;
  const periodEnd = safeToISOString(getPeriodEnd(subscription));

  switch (subscription.status) {
    case 'active':
    case 'trialing':
      return {
        plan_id: 'pro',
        subscription_status: subscription.cancel_at_period_end ? 'canceling' : 'active',
        billing_interval: recurring === 'year' ? 'annual' : 'monthly',
        pro_current_period_end: periodEnd,
      };
    case 'past_due':
      // Stripe is retrying the card; keep Pro meanwhile
      return { plan_id: 'pro', subscription_status: 'past_due', pro_current_period_end: periodEnd };
    case 'incomplete':
      return null; // first payment not done yet; wait for the next event
    default: // canceled, unpaid, incomplete_expired, paused
      return {
        plan_id: 'free',
        subscription_status: 'expired',
        billing_interval: null,
        pro_current_period_end: periodEnd,
      };
  }
}

// Writes the update unless the user owns Lifetime (a subscription event must never downgrade it).
async function applyToProfile(column: 'id' | 'stripe_customer_id', value: string, update: Record<string, unknown>) {
  const { error } = await supabaseAdmin
    .from('profiles')
    .update(update)
    .eq(column, value)
    .neq('plan_id', 'lifetime');
  if (error) throw new Error(`DB update failed: ${error.message}`);
}

serve(async (req) => {
  const signature = req.headers.get('stripe-signature');
  const body = await req.text();

    let event;
  try {
    event = await stripe.webhooks.constructEventAsync(
      body,
      signature || '',
      Deno.env.get('STRIPE_WEBHOOK_SECRET') || ''
    );
  } catch (err: any) {
    console.error('Signature verification FAILED:', err.message);
    return new Response(`Webhook Error: ${err.message}`, { status: 400 });
  }

  console.log('Event verified. Type:', event.type, 'ID:', event.id);

  // Stripe retries and can resend; handle each event once.
  const { data: seen } = await supabaseAdmin
    .from('processed_stripe_events')
    .select('event_id')
    .eq('event_id', event.id)
    .maybeSingle();
  if (seen) return new Response(JSON.stringify({ received: true, duplicate: true }), { status: 200 });

  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.client_reference_id;
      if (!userId) {
        console.error('No client_reference_id on session, cannot map to a user.');
        return new Response(JSON.stringify({ received: true, warning: 'no client_reference_id' }), { status: 200 });
      }

      // Remember the purchase, so the buyer can withdraw from it (withdraw-purchase function).
      const stripeId = (session.mode === 'payment' ? session.payment_intent : session.subscription) as string | null;
      if (stripeId) { // none when a coupon covered the whole price
        const { error: purchaseError } = await supabaseAdmin.from('web_purchases').upsert({
          id: session.id,
          user_id: userId,
          stripe_id: stripeId,
          plan_id: session.mode === 'payment' ? 'lifetime' : 'pro',
        }, { onConflict: 'id', ignoreDuplicates: true });
        if (purchaseError) throw new Error(`Saving the purchase failed: ${purchaseError.message}`);
      }

      if (session.mode === 'payment') {
        // Lifetime: one-time payment, never expires
        const { data: profile, error: readError } = await supabaseAdmin
          .from('profiles')
          .select('stripe_subscription_id')
          .eq('id', userId)
          .single();
        if (readError) throw new Error(`DB read failed: ${readError.message}`);

        const { error } = await supabaseAdmin.from('profiles').update({
          // one-time payments may have no customer; keep the existing one
          ...(session.customer ? { stripe_customer_id: session.customer as string } : {}),
          plan_id: 'lifetime',
          subscription_status: 'active',
          billing_interval: null,
          pro_current_period_end: null,
        }).eq('id', userId);
        if (error) throw new Error(`DB update failed: ${error.message}`);

        // Counts towards the sales limit; test payments don't.
        if (event.livemode) {
          const { error: saleError } = await supabaseAdmin.from('lifetime_sales')
            .upsert({ user_id: userId, store: 'web' });
          if (saleError) throw new Error(`Saving the sale failed: ${saleError.message}`);
        }

        // Stop the Pro subscription, or they would keep paying for it on top of Lifetime.
        if (profile.stripe_subscription_id) {
          const old = await stripe.subscriptions.retrieve(profile.stripe_subscription_id);
          if (!['canceled', 'incomplete_expired'].includes(old.status)) {
            await stripe.subscriptions.cancel(old.id);
          }
        }
      } else {
        const subscription = await stripe.subscriptions.retrieve(session.subscription as string);
        const billing = billingFromSubscription(subscription);
        await applyToProfile('id', userId, {
          stripe_customer_id: session.customer as string,
          stripe_subscription_id: subscription.id,
          ...(billing ?? {}),
        });
      }
    }

    else if (
      event.type === 'customer.subscription.updated' ||
      event.type === 'customer.subscription.deleted'
    ) {
      // events can arrive out of order: use the subscription's current state, not the event's copy
      const subscription = await stripe.subscriptions.retrieve((event.data.object as Stripe.Subscription).id);
      const billing = billingFromSubscription(subscription);
      if (billing) await applyToProfile('stripe_customer_id', subscription.customer as string, billing);
    }

    await supabaseAdmin
      .from('processed_stripe_events')
      .insert({ event_id: event.id, event_type: event.type });

    return new Response(JSON.stringify({ received: true }), { status: 200 });
  } catch (err: any) {
    console.error('❌ Unexpected error processing event:', err);
    return new Response(`Handler error: ${err.message}`, { status: 500 });
  }
});