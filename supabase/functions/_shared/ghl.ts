// GoHighLevel lead notifications for the checkout. The webhook addresses are
// backend secrets and are never logged or sent to the browser. Every call
// fails open: a GoHighLevel error or timeout must never affect a payment.
export type GhlHook = "GHL_CHECKOUT_STARTED_WEBHOOK_URL" | "GHL_CHECKOUT_COMPLETED_WEBHOOK_URL";

type Meta = Record<string, string | undefined> | null | undefined;

const SITE = "https://ministries.hlpr.io";
const label = (plan: string) => (plan ? plan[0].toUpperCase() + plan.slice(1) : "");

/** Contact and plan fields shared by both events, read from the checkout metadata. */
export function leadFields(meta: Meta) {
  const m = meta ?? {};
  const name = (m.contact_name ?? "").trim();
  const [firstName = "", ...rest] = name.split(/\s+/);
  const plan = m.plan ?? "";
  const legacy = m.pricing === "legacy_quoted";
  return {
    name,
    first_name: firstName,
    last_name: rest.join(" "),
    email: m.email ?? "",
    phone: m.phone ?? "",
    ministry_name: m.ministry_name ?? "",
    plan: legacy && plan ? `${plan}_legacy` : plan,
    plan_label: m.plan_label ?? label(plan),
    board_pending: m.board_pending === "true" ? "yes" : "no",
    board_vote_date: m.board_vote_date ?? "",
    board_contact_name: m.board_contact_name ?? "",
    board_contact_email: m.board_contact_email ?? "",
    sms_consent: m.sms_consent === "yes" ? "yes" : "no",
  };
}

export function checkoutStartedPayload(meta: Meta, startedAt: string): Record<string, string> {
  const m = meta ?? {};
  const legacy = m.pricing === "legacy_quoted";
  return {
    event: "checkout_started",
    ...leadFields(meta),
    plan_price: m.monthly_price_usd ?? "",
    month13_price: m.month13_price_usd ?? "",
    // The legacy link keeps the quoted prices when the buyer comes back.
    checkout_url: `${SITE}/checkout?plan=${m.plan ?? ""}${legacy ? "&legacy=1" : ""}`,
    source: "ministries.hlpr.io/checkout",
    started_at: startedAt,
  };
}

export function checkoutCompletedPayload(meta: Meta, sessionId: string, completedAt: string): Record<string, string> {
  return {
    event: "checkout_completed",
    ...leadFields(meta),
    stripe_session_id: sessionId,
    completed_at: completedAt,
  };
}

/** Posts flat JSON to a GoHighLevel webhook. Returns false instead of throwing. */
export async function postToGhl(hook: GhlHook, payload: Record<string, string>, timeoutMs = 3000): Promise<boolean> {
  const url = Deno.env.get(hook);
  if (!url || !url.startsWith("https://")) {
    console.warn(`GoHighLevel ${payload.event}: ${hook} is not set, skipped`);
    return false;
  }
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(timeoutMs),
    });
    await res.body?.cancel();
    if (!res.ok) console.error(`GoHighLevel ${payload.event}: responded ${res.status}`);
    return res.ok;
  } catch (err) {
    // Only the error name: the message can contain the webhook address.
    console.error(`GoHighLevel ${payload.event}: ${err instanceof Error ? err.name : "request failed"}`);
    return false;
  }
}
