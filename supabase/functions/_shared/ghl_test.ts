import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { checkoutCompletedPayload, checkoutStartedPayload, postToGhl } from "./ghl.ts";

const meta = {
  contact_name: "Pat Lee Rivers",
  ministry_name: "Grace Chapel",
  email: "pastor@grace.org",
  phone: "302-550-8521",
  plan: "growth",
  plan_label: "Growth",
  pricing: "standard",
  monthly_price_usd: "228",
  month13_price_usd: "153",
  board_pending: "true",
  board_vote_date: "2027-01-02",
  board_contact_name: "Dana Cole",
  board_contact_email: "dana@grace.org",
  sms_consent: "yes",
};

Deno.test("checkout_started is flat JSON with every agreed field", () => {
  assertEquals(checkoutStartedPayload(meta, "2026-12-19T23:00:00.000Z"), {
    event: "checkout_started",
    name: "Pat Lee Rivers",
    first_name: "Pat",
    last_name: "Lee Rivers",
    email: "pastor@grace.org",
    phone: "302-550-8521",
    ministry_name: "Grace Chapel",
    plan: "growth",
    plan_label: "Growth",
    board_pending: "yes",
    board_vote_date: "2027-01-02",
    board_contact_name: "Dana Cole",
    board_contact_email: "dana@grace.org",
    sms_consent: "yes",
    plan_price: "228",
    month13_price: "153",
    checkout_url: "https://ministries.hlpr.io/checkout?plan=growth",
    source: "ministries.hlpr.io/checkout",
    started_at: "2026-12-19T23:00:00.000Z",
  });
});

Deno.test("legacy plans use the legacy key and link; missing consent is 'no'", () => {
  const p = checkoutStartedPayload(
    { ...meta, pricing: "legacy_quoted", sms_consent: undefined, board_pending: "false", board_vote_date: undefined },
    "x",
  );
  assertEquals(p.plan, "growth_legacy");
  assertEquals(p.checkout_url, "https://ministries.hlpr.io/checkout?plan=growth&legacy=1");
  assertEquals(p.sms_consent, "no");
  assertEquals(p.board_pending, "no");
  assertEquals(p.board_vote_date, "");
});

Deno.test("checkout_completed carries the session id and the same contact fields", () => {
  const p = checkoutCompletedPayload(meta, "cs_test_123", "2026-12-19T23:05:00.000Z");
  assertEquals(p.event, "checkout_completed");
  assertEquals(p.stripe_session_id, "cs_test_123");
  assertEquals(p.completed_at, "2026-12-19T23:05:00.000Z");
  assertEquals(p.email, "pastor@grace.org");
  assertEquals(p.sms_consent, "yes");
  assertEquals("plan_price" in p, false);
});

Deno.test("GoHighLevel being down, slow or unset never throws", async () => {
  const realFetch = globalThis.fetch;
  const payload = checkoutStartedPayload(meta, "x");
  try {
    Deno.env.delete("GHL_CHECKOUT_STARTED_WEBHOOK_URL");
    assertEquals(await postToGhl("GHL_CHECKOUT_STARTED_WEBHOOK_URL", payload), false);

    Deno.env.set("GHL_CHECKOUT_STARTED_WEBHOOK_URL", "https://example.invalid/hook");
    globalThis.fetch = () => Promise.reject(new TypeError("network down"));
    assertEquals(await postToGhl("GHL_CHECKOUT_STARTED_WEBHOOK_URL", payload), false);

    globalThis.fetch = () => Promise.resolve(new Response("nope", { status: 500 }));
    assertEquals(await postToGhl("GHL_CHECKOUT_STARTED_WEBHOOK_URL", payload), false);

    // A hung request is cut off by the timeout instead of holding the checkout.
    globalThis.fetch = (_input, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => reject(new DOMException("timed out", "TimeoutError")));
      });
    const started = Date.now();
    assertEquals(await postToGhl("GHL_CHECKOUT_STARTED_WEBHOOK_URL", payload, 100), false);
    assertEquals(Date.now() - started < 2000, true);

    let sent: unknown;
    globalThis.fetch = (_input, init) => {
      sent = JSON.parse(String(init?.body));
      return Promise.resolve(new Response("ok"));
    };
    assertEquals(await postToGhl("GHL_CHECKOUT_STARTED_WEBHOOK_URL", payload), true);
    assertEquals(sent, payload);
  } finally {
    globalThis.fetch = realFetch;
    Deno.env.delete("GHL_CHECKOUT_STARTED_WEBHOOK_URL");
  }
});
