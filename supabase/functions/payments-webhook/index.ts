import { type StripeEnv, createStripeClient, verifyWebhook } from "../_shared/stripe.ts";
import { ensurePriceDropSchedule } from "../_shared/schedule.ts";
import { PLANS, type PlanId } from "../_shared/plans.ts";
import { checkoutCompletedPayload, postToGhl } from "../_shared/ghl.ts";

// Tells GoHighLevel a checkout was paid so its rescue messages stop. Sent once
// per checkout: the session is marked after a successful send, so a repeated
// delivery of the same event is skipped. Any failure here is logged only.
async function notifyCheckoutCompleted(env: StripeEnv, sessionId: string, eventMetadata: Record<string, string>) {
  try {
    const stripe = createStripeClient(env);
    let metadata = eventMetadata;
    try {
      metadata = (await stripe.checkout.sessions.retrieve(sessionId)).metadata ?? eventMetadata;
    } catch (err) {
      console.error("GoHighLevel checkout_completed: could not re-read session", err instanceof Error ? err.name : err);
    }
    if (metadata.ghl_completed_at) {
      console.log("GoHighLevel checkout_completed already sent:", sessionId);
      return;
    }
    const completedAt = new Date().toISOString();
    const sent = await postToGhl(
      "GHL_CHECKOUT_COMPLETED_WEBHOOK_URL",
      checkoutCompletedPayload(metadata, sessionId, completedAt),
      5000,
    );
    if (sent) await stripe.checkout.sessions.update(sessionId, { metadata: { ghl_completed_at: completedAt } });
    console.log("GoHighLevel checkout_completed:", sessionId, sent ? "sent" : "not sent");
  } catch (err) {
    console.error("GoHighLevel checkout_completed failed:", err instanceof Error ? err.message : err);
  }
}

// Receives payment events. The checkout stores everything HLPR needs
// (ministry, plan, board terms, consent time) on the subscription itself,
// so this handler verifies the sender and, once a checkout is paid,
// schedules the price drop from month 13.
Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

  const rawEnv = new URL(req.url).searchParams.get("env");
  if (rawEnv !== "sandbox" && rawEnv !== "live") {
    console.error("Webhook received with invalid or missing env query parameter:", rawEnv);
    return new Response(JSON.stringify({ received: true, ignored: "invalid env" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }
  const env: StripeEnv = rawEnv;

  try {
    const event = await verifyWebhook(req, env);
    const object = event.data.object ?? {};
    console.log("Payment event:", event.type, env, object.id ?? "", object.metadata?.plan ?? "");

    if (event.type === "checkout.session.completed" && object.id) {
      await notifyCheckoutCompleted(env, object.id, object.metadata ?? {});
    }

    const paidCheckout =
      (event.type === "checkout.session.completed" && object.payment_status !== "unpaid") ||
      event.type === "checkout.session.async_payment_succeeded";
    const plan = object.metadata?.plan;
    if (paidCheckout && object.mode === "subscription" && object.subscription && plan in PLANS) {
      const { scheduleId, dropAt } = await ensurePriceDropSchedule(
        createStripeClient(env),
        object.subscription,
        plan as PlanId,
        object.metadata?.pricing === "legacy_quoted",
      );
      console.log("Price drop scheduled:", object.subscription, scheduleId, new Date(dropAt * 1000).toISOString());
    }
    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("Webhook error:", e instanceof Error ? e.message : e);
    return new Response("Webhook error", { status: 400 });
  }
});
