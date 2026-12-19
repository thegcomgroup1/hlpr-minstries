import { type StripeEnv, verifyWebhook } from "../_shared/stripe.ts";

// Receives payment events. The checkout stores everything HLPR needs
// (ministry, plan, board terms, consent time) on the subscription itself,
// so this handler only verifies the sender and records what happened.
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
    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("Webhook error:", e instanceof Error ? e.message : e);
    return new Response("Webhook error", { status: 400 });
  }
});
