import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.25.76";
import { createStripeClient } from "../_shared/stripe.ts";
import { LIVE_CHECKOUT_ENABLED, planFor } from "../_shared/plans.ts";
import { checkoutStartedPayload, postToGhl } from "../_shared/ghl.ts";

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const dayNumber = (iso: string) => Math.round(Date.parse(`${iso}T00:00:00Z`) / 86_400_000);

const bodySchema = z
  .object({
    environment: z.enum(["sandbox", "live"]),
    plan: z.enum(["foundation", "growth", "established"]),
    legacy: z.boolean().optional(),
    // Required by the checkout form; optional here so an older copy of the
    // page still open in a browser keeps working.
    name: z.string().trim().max(120).optional(),
    smsConsent: z.boolean().optional(),
    ministryName: z.string().trim().min(2).max(120),
    email: z.string().trim().toLowerCase().email().max(255),
    phone: z
      .string()
      .trim()
      .max(25)
      .regex(/^[0-9+()\-.\s]+$/)
      .refine((v) => {
        const digits = v.replace(/\D/g, "").length;
        return digits >= 10 && digits <= 15;
      }, "Phone must have 10 to 15 digits"),
    checkoutDate: z.string().regex(DATE),
    boardPending: z.boolean(),
    boardVoteDate: z.string().regex(DATE).optional(),
    boardContactName: z.string().trim().min(2).max(120).optional(),
    boardContactEmail: z.string().trim().toLowerCase().email().max(255).optional(),
    consent: z.literal(true),
  })
  .superRefine((v, ctx) => {
    const today = Math.floor(Date.now() / 86_400_000);
    // The visitor's local date can differ from the server's by one day.
    if (Math.abs(dayNumber(v.checkoutDate) - today) > 1) {
      ctx.addIssue({ code: "custom", path: ["checkoutDate"], message: "Checkout date is out of date. Refresh the page." });
    }
    if (!v.boardPending) return;
    if (!v.boardVoteDate) {
      ctx.addIssue({ code: "custom", path: ["boardVoteDate"], message: "Board vote date is required" });
    } else {
      const days = dayNumber(v.boardVoteDate) - dayNumber(v.checkoutDate);
      if (!(days >= 7 && days <= 45)) {
        ctx.addIssue({ code: "custom", path: ["boardVoteDate"], message: "Board vote date must be 7 to 45 days from checkout" });
      }
    }
    if (!v.boardContactName) ctx.addIssue({ code: "custom", path: ["boardContactName"], message: "Board contact name is required" });
    if (!v.boardContactEmail) ctx.addIssue({ code: "custom", path: ["boardContactEmail"], message: "Board contact email is required" });
  });

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

// Only send the customer back to a site we recognise.
function siteOrigin(req: Request): string {
  const origin = req.headers.get("origin") ?? "";
  const allowed =
    origin === "https://ministries.hlpr.io" ||
    /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.(lovable\.app|lovableproject\.com|lovable\.dev)$/.test(origin) ||
    /^http:\/\/localhost:\d+$/.test(origin);
  return allowed ? origin : "https://ministries.hlpr.io";
}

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
  if (!parsed.success) {
    return json({ error: "Please check the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors }, 400);
  }
  const input = parsed.data;

  if (input.environment === "live" && !LIVE_CHECKOUT_ENABLED) {
    return json({ error: "Live payments are not turned on for this checkout yet." }, 403);
  }

  const legacy = input.legacy === true;
  const plan = planFor(input.plan, legacy);

  // Everything HLPR needs to honor the board refund travels with the
  // subscription. The month-13 price drop is scheduled once payment succeeds.
  const metadata: Record<string, string> = {
    contact_name: input.name ?? "",
    ministry_name: input.ministryName,
    email: input.email,
    phone: input.phone,
    sms_consent: input.smsConsent === true ? "yes" : "no",
    plan: input.plan,
    plan_label: plan.name,
    pricing: legacy ? "legacy_quoted" : "standard",
    monthly_price_usd: String(plan.firstYear),
    month13_price_usd: String(plan.later),
    price_id: plan.priceId,
    month13_price_id: plan.laterPriceId,
    month13_switch: "scheduled",
    board_pending: String(input.boardPending),
    checkout_date: input.checkoutDate,
    consent_at: new Date().toISOString(),
  };
  if (input.boardPending) {
    metadata.board_vote_date = input.boardVoteDate!;
    metadata.board_contact_name = input.boardContactName!;
    metadata.board_contact_email = input.boardContactEmail!;
  }

  // Tell GoHighLevel the checkout started, before the payment form opens.
  // It runs alongside the payment setup, is cut off after 3 seconds and
  // never throws, so it cannot block, fail or repeat a payment.
  const leadSent = postToGhl(
    "GHL_CHECKOUT_STARTED_WEBHOOK_URL",
    checkoutStartedPayload(metadata, new Date().toISOString()),
  );

  try {
    const stripe = createStripeClient(input.environment);

    const prices = await stripe.prices.list({ lookup_keys: [plan.priceId] });
    if (!prices.data.length) throw new Error(`Price not found: ${plan.priceId}`);
    const price = prices.data[0];
    if (price.unit_amount !== plan.firstYear * 100) {
      throw new Error(`Price ${plan.priceId} is ${price.unit_amount}, expected ${plan.firstYear * 100}`);
    }
    // The month-13 price is only used after payment, when the drop is
    // scheduled. Refuse to take a payment that could not get its price drop.
    const later = await stripe.prices.list({ lookup_keys: [plan.laterPriceId] });
    if (later.data[0]?.unit_amount !== plan.later * 100) {
      throw new Error(`Price ${plan.laterPriceId} is ${later.data[0]?.unit_amount ?? "missing"}, expected ${plan.later * 100}`);
    }

    // Reuse the customer for this email so retries do not create duplicates.
    // A customer that already has a subscription keeps its original record;
    // the new details still travel on the new subscription.
    const existing = await stripe.customers.list({ email: input.email, limit: 1 });
    let customerId: string;
    if (existing.data.length) {
      customerId = existing.data[0].id;
      const subs = await stripe.subscriptions.list({ customer: customerId, status: "all", limit: 1 });
      if (!subs.data.length) {
        await stripe.customers.update(customerId, { name: input.ministryName, phone: input.phone, metadata });
      }
    } else {
      const created = await stripe.customers.create({
        email: input.email,
        name: input.ministryName,
        phone: input.phone,
        metadata,
      });
      customerId = created.id;
    }

    const disclosure =
      (legacy ? "Legacy quoted pricing. " : "") +
      `You pay $${plan.firstYear} today, then $${plan.firstYear} each month for the first 12 months. ` +
      `From month 13, your price automatically drops to $${plan.later}/mo. Month-to-month, cancel anytime.` +
      (input.boardPending
        ? " If the board votes no on or before that board vote date, HLPR cancels and refunds in full all amounts paid under that checkout."
        : "");

    const session = await stripe.checkout.sessions.create({
      line_items: [{ price: price.id, quantity: 1 }],
      mode: "subscription",
      ui_mode: "embedded_page",
      return_url: `${siteOrigin(req)}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      customer: customerId,
      metadata,
      subscription_data: { metadata },
      custom_text: { submit: { message: disclosure } },
      // Always charge the exact US dollar price shown on the page.
      adaptive_pricing: { enabled: false },
      // Card only (this includes Apple Pay and Google Pay where the device
      // supports them) keeps the form free of extra payment brands.
      payment_method_types: ["card"],
    });

    await leadSent;
    return json({ clientSecret: session.client_secret });
  } catch (err) {
    await leadSent;
    console.error("create-checkout failed:", err instanceof Error ? err.message : err);
    return json({ error: "We couldn't open the secure payment form. Please try again." }, 500);
  }
});
