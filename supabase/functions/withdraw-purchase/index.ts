// Supabase Edge Function: withdraws the caller from a web purchase within the legal period.
// Records the statement, ends the plan, refunds it in full, then emails a dated receipt.
// Every step can be repeated, so if one fails the buyer presses the button again.
// Needs: sql/withdrawal_migration.sql, STRIPE_SECRET_KEY, SMTP_HOST, SMTP_USER, SMTP_PASS
// (SMTP_FROM if it differs from SMTP_USER). Supabase blocks ports 25 and 587, so this uses 465.
// Deploy: supabase functions deploy withdraw-purchase
import Stripe from "https://esm.sh/stripe@12.0.0?target=deno";
import { createClient } from "npm:@supabase/supabase-js@2";
import nodemailer from "npm:nodemailer@6";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
  apiVersion: "2022-11-15",
  httpClient: Stripe.createFetchHttpClient(),
});
const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);
const SMTP_PORT = Number(Deno.env.get("SMTP_PORT") || 465);

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });

type Purchase = {
  id: string;
  stripe_id: string;
  plan_id: string;
  purchased_at: string;
  withdraw_until: string;
  withdrawn_at: string | null;
  withdrawn_name: string;
  withdrawn_email: string;
  refunded_at: string | null;
  acknowledged_at: string | null;
};

async function save(id: string, update: Record<string, unknown>) {
  const { error } = await admin.from("web_purchases").update(update).eq("id", id);
  if (error) throw error;
}

async function refund(paymentIntent: string) {
  try {
    await stripe.refunds.create({ payment_intent: paymentIntent, reason: "requested_by_customer" });
  } catch (err) {
    // From an earlier attempt that failed further on, or refunded by hand in Stripe.
    if ((err as { code?: string }).code !== "charge_already_refunded") throw err;
  }
}

// shortcut: withdrawing from Lifetime goes back to Free even if it replaced a paid Pro period; give that back by hand
async function endAndRefund(purchase: Purchase, userId: string) {
  if (purchase.plan_id === "lifetime") {
    await refund(purchase.stripe_id);
    const { error } = await admin
      .from("profiles")
      .update({ plan_id: "free", subscription_status: "expired" })
      .eq("id", userId)
      .eq("plan_id", "lifetime");
    if (error) throw error;
    return;
  }
  // stripe-webhook moves the profile back to Free when the subscription ends
  const subscription = await stripe.subscriptions.retrieve(purchase.stripe_id);
  if (!["canceled", "incomplete_expired"].includes(subscription.status)) {
    await stripe.subscriptions.cancel(subscription.id);
  }
  const { data: invoices } = await stripe.invoices.list({
    subscription: subscription.id,
    status: "paid",
    limit: 100,
  });
  for (const invoice of invoices) {
    if (invoice.payment_intent && invoice.amount_paid > 0) {
      await refund(invoice.payment_intent as string);
    }
  }
}

function receipt(p: Purchase, lang: string) {
  const date = (iso: string) =>
    new Intl.DateTimeFormat(lang, { dateStyle: "long", timeStyle: "long", timeZone: "UTC" })
      .format(new Date(iso));
  const plan = p.plan_id === "lifetime" ? (lang === "fr" ? "À vie" : "Lifetime") : "Pro";
  return lang === "fr"
    ? {
      subject: "Revu : accusé de réception de votre rétractation",
      text: `Nous avons bien reçu votre rétractation le ${date(p.withdrawn_at!)}.

Votre déclaration : « Je me rétracte du contrat ci-dessous. »
Nom : ${p.withdrawn_name}
E-mail : ${p.withdrawn_email}
Contrat : Revu ${plan}, acheté le ${date(p.purchased_at)}
Référence : ${p.id}

L’offre a pris fin et nous avons lancé le remboursement intégral sur votre moyen de paiement d’origine. Votre banque peut mettre quelques jours à l’afficher.

Conservez cet e-mail : il prouve votre rétractation.`,
    }
    : {
      subject: "Revu: we received your withdrawal",
      text: `We received your withdrawal on ${date(p.withdrawn_at!)}.

Your statement: "I withdraw from the contract below."
Name: ${p.withdrawn_name}
Email: ${p.withdrawn_email}
Contract: Revu ${plan}, bought on ${date(p.purchased_at)}
Reference: ${p.id}

The plan has ended and we have started a full refund to your original payment method. Your bank may take a few days to show it.

Keep this email: it is your proof of withdrawal.`,
    };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });

  const jwt = req.headers.get("Authorization")?.replace("Bearer ", "");
  const { data: { user } } = await admin.auth.getUser(jwt);
  if (!user) return json({ error: "not authenticated" }, 401);

  const body = await req.json().catch(() => ({}));
  const name = String(body.name ?? "").trim().slice(0, 200);
  const email = String(body.email ?? "").trim().slice(0, 254);
  if (!name || !/^[^\s@,;<>]+@[^\s@,;<>]+$/.test(email)) return json({ error: "invalid name or email" }, 400);

  try {
    const load = async () => {
      const { data, error } = await admin
        .from("web_purchases")
        .select("*")
        .eq("id", String(body.purchaseId ?? ""))
        .eq("user_id", user.id)
        .maybeSingle();
      if (error) throw error;
      return data as Purchase | null;
    };

    let purchase = await load();
    if (!purchase) return json({ error: "purchase not found" }, 404);

    if (!purchase.withdrawn_at) {
      if (new Date(purchase.withdraw_until) < new Date()) return json({ error: "too late" }, 409);
      const { error } = await admin
        .from("web_purchases")
        .update({
          withdrawn_at: new Date().toISOString(),
          withdrawn_name: name,
          withdrawn_email: email,
        })
        .eq("id", purchase.id)
        .is("withdrawn_at", null); // the first statement counts
      if (error) throw error;
      purchase = (await load())!;
    } else if (!purchase.acknowledged_at && email !== purchase.withdrawn_email) {
      // The receipt never went out: let them correct the address.
      await save(purchase.id, { withdrawn_email: email });
      purchase.withdrawn_email = email;
    }

    if (!purchase.refunded_at) {
      await endAndRefund(purchase, user.id);
      await save(purchase.id, { refunded_at: new Date().toISOString() });
    }

    if (!purchase.acknowledged_at) {
      const sender = Deno.env.get("SMTP_FROM") || Deno.env.get("SMTP_USER");
      await nodemailer.createTransport({
        host: Deno.env.get("SMTP_HOST"),
        port: SMTP_PORT,
        secure: SMTP_PORT === 465,
        auth: { user: Deno.env.get("SMTP_USER"), pass: Deno.env.get("SMTP_PASS") },
      }).sendMail({
        from: { name: "Revu", address: sender! },
        to: purchase.withdrawn_email,
        bcc: sender, // the owner's copy
        ...receipt(purchase, body.lang === "fr" ? "fr" : "en"),
      });
      await save(purchase.id, { acknowledged_at: new Date().toISOString() });
    }
    return json({ ok: true });
  } catch (err) {
    console.error("[withdraw-purchase] failed for", user.id, body.purchaseId, err);
    return json({ error: "withdrawal incomplete" }, 500);
  }
});
