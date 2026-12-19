import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.25.76";
import { createStripeClient } from "../_shared/stripe.ts";
import { ensurePriceDropSchedule } from "../_shared/schedule.ts";
import { LIVE_CHECKOUT_ENABLED, PLANS, planFor, type PlanId } from "../_shared/plans.ts";

const bodySchema = z.object({
  environment: z.enum(["sandbox", "live"]),
  sessionId: z.string().regex(/^cs_(test|live)_[A-Za-z0-9]{10,200}$/),
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const maskEmail = (email: string) => {
  const [name, domain] = email.split("@");
  if (!name || !domain) return "";
  return `${name.slice(0, 2)}${"•".repeat(Math.max(name.length - 2, 1))}@${domain}`;
};

// The success page asks here whether the payment really went through,
// instead of trusting that the browser landed on the page.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return json({ error: "Invalid request" }, 400);
  }
  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) return json({ error: "Invalid checkout reference." }, 400);
  const { environment, sessionId } = parsed.data;

  if (environment === "live" && !LIVE_CHECKOUT_ENABLED) {
    return json({ error: "Live payments are not turned on for this checkout yet." }, 403);
  }
  if (sessionId.startsWith("cs_live_") !== (environment === "live")) {
    return json({ error: "Invalid checkout reference." }, 400);
  }

  try {
    const stripe = createStripeClient(environment);
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const meta = session.metadata ?? {};
    const planId = (meta.plan in PLANS ? meta.plan : null) as PlanId | null;
    const legacy = meta.pricing === "legacy_quoted";
    const paid =
      session.status === "complete" &&
      (session.payment_status === "paid" || session.payment_status === "no_payment_required");

    // Normally the payment event has already scheduled the month-13 price
    // drop; this makes sure of it and reads the date.
    let priceDropDate: string | null = null;
    const subscriptionId = typeof session.subscription === "string" ? session.subscription : session.subscription?.id;
    if (paid && planId && subscriptionId) {
      try {
        const { dropAt } = await ensurePriceDropSchedule(stripe, subscriptionId, planId, legacy);
        priceDropDate = new Date(dropAt * 1000).toISOString();
      } catch (err) {
        console.error("price drop schedule failed:", subscriptionId, err instanceof Error ? err.message : err);
      }
    }

    return json({
      paid,
      priceDropDate,
      status: session.status,
      plan: planId,
      legacy,
      planName: planId ? PLANS[planId].name : null,
      laterPrice: planId ? planFor(planId, legacy).later : null,
      amountTotal: session.amount_total,
      currency: session.currency,
      ministryName: meta.ministry_name ?? null,
      email: meta.email ? maskEmail(meta.email) : null,
      boardPending: meta.board_pending === "true",
      boardVoteDate: meta.board_vote_date ?? null,
      testMode: !session.livemode,
    });
  } catch (err) {
    console.error("verify-checkout failed:", err instanceof Error ? err.message : err);
    return json({ error: "We couldn't confirm this payment." }, 404);
  }
});
