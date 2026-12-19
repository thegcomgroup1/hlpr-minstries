import { type StripeEnv, createStripeClient, verifyWebhook } from "../_shared/stripe.ts";
import { ensurePriceDropSchedule } from "../_shared/schedule.ts";
import { PLANS, type PlanId } from "../_shared/plans.ts";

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
