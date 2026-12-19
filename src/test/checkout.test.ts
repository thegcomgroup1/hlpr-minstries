import { describe, expect, it } from "vitest";
import { CHECKOUT_URL, GHL_CHECKOUT_FALLBACK_URL, planCheckoutUrl } from "@/lib/content";
import {
  BOARD_REFUND_TERMS,
  CHECKOUT_PLANS,
  EMPTY_FIELDS,
  SMS_CONSENT_TEXT,
  boardVoteDateError,
  consentText,
  getPlan,
  parsePlan,
  renewalDisclosure,
  validateCheckout,
} from "@/lib/checkout";

const TODAY = "2026-12-19";
const valid = { ...EMPTY_FIELDS, name: "Pat Rivers", ministryName: "Grace Chapel", email: "pastor@grace.org", phone: "302-550-8521" };

describe("checkout plans", () => {
  it.each([
    ["foundation", 112, 60],
    ["growth", 228, 153],
    ["established", 518, 363],
  ] as const)("%s charges $%i/mo for 12 months, then $%i/mo", (id, firstYear, later) => {
    expect(getPlan(id)).toMatchObject({ firstYear, later });
  });

  it.each([
    ["foundation", 107, 57],
    ["growth", 219, 147],
    ["established", 499, 349],
  ] as const)("legacy quoted pricing keeps %s at $%i/mo, then $%i/mo", (id, firstYear, later) => {
    expect(getPlan(id, true)).toMatchObject({ firstYear, later });
    expect(consentText(getPlan(id, true), false, true)).toMatch(/^Legacy quoted pricing\. I agree to a recurring charge of \$/);
    expect(consentText(getPlan(id), false)).not.toContain("Legacy");
  });

  it("recommends Growth only and makes it the default", () => {
    expect(CHECKOUT_PLANS.filter((p) => p.recommended).map((p) => p.id)).toEqual(["growth"]);
    expect(parsePlan(null)).toBe("growth");
    expect(parsePlan("nonsense")).toBe("growth");
    expect(parsePlan("foundation")).toBe("foundation");
    expect(parsePlan("established")).toBe("established");
  });
});

describe("board vote date", () => {
  it("rejects 6 days and 46 days from checkout", () => {
    expect(boardVoteDateError("2026-12-25", TODAY)).toMatch(/at least 7 days/);
    expect(boardVoteDateError("2027-02-03", TODAY)).toMatch(/no more than 45 days/);
  });

  it("accepts 7 days and 45 days from checkout", () => {
    expect(boardVoteDateError("2026-12-26", TODAY)).toBeNull();
    expect(boardVoteDateError("2027-02-02", TODAY)).toBeNull();
  });

  it("is only required when board approval is pending", () => {
    expect(validateCheckout(valid, TODAY)).toEqual({});
    expect(Object.keys(validateCheckout({ ...valid, boardPending: true }, TODAY)).sort()).toEqual([
      "boardContactEmail",
      "boardContactName",
      "boardVoteDate",
    ]);
  });
});

describe("contact fields", () => {
  it("requires your name, ministry name, a real email and a full phone number", () => {
    expect(Object.keys(validateCheckout(EMPTY_FIELDS, TODAY)).sort()).toEqual(["email", "ministryName", "name", "phone"]);
    expect(validateCheckout({ ...valid, name: " " }, TODAY).name).toBe("Enter your name.");
    expect(validateCheckout({ ...valid, email: "pastor@grace" }, TODAY).email).toBeTruthy();
    expect(validateCheckout({ ...valid, phone: "550-8521" }, TODAY).phone).toBeTruthy();
    expect(validateCheckout({ ...valid, phone: "call me" }, TODAY).phone).toBeTruthy();
    expect(validateCheckout({ ...valid, phone: "(302) 550-8521" }, TODAY).phone).toBeUndefined();
  });
});

describe("text-message consent", () => {
  it("starts unchecked and is never required to continue", () => {
    expect(EMPTY_FIELDS.smsConsent).toBe(false);
    expect(validateCheckout({ ...valid, smsConsent: false }, TODAY)).toEqual({});
    expect(validateCheckout({ ...valid, smsConsent: true }, TODAY)).toEqual({});
  });

  it("states rates, STOP and that it is not a condition of purchase", () => {
    expect(SMS_CONSENT_TEXT).toContain("Text me about completing this checkout and my HLPR plan");
    expect(SMS_CONSENT_TEXT).toMatch(/message and data rates may apply/i);
    expect(SMS_CONSENT_TEXT).toContain("Reply STOP to opt out");
    expect(SMS_CONSENT_TEXT).toContain("Consent is not a condition of purchase");
  });
});

describe("disclosures", () => {
  it("states the scheduled automatic price drop from month 13", () => {
    const growth = getPlan("growth");
    const text = `${consentText(growth, true)} ${renewalDisclosure(growth)}`;
    expect(text).toContain("My price automatically drops to $153/mo from month 13");
    expect(text).toContain("From month 13, your price automatically drops to $153/mo");
    expect(text).toContain("$228 today, then $228 each month for the first 12 months");
    expect(text).not.toMatch(/manually/i);
    expect(text).not.toMatch(/processing|fee/i);
  });

  it("adds the exact board refund terms only when board approval is pending", () => {
    expect(BOARD_REFUND_TERMS).toBe(
      "If the board votes no on or before that board vote date, HLPR cancels and refunds in full all amounts paid under that checkout."
    );
    expect(consentText(getPlan("growth"), true)).toContain(BOARD_REFUND_TERMS);
    expect(consentText(getPlan("growth"), false)).not.toContain("board");
  });
});

describe("site claim buttons", () => {
  it("use the internal checkout and preselect the matching plan", () => {
    expect(CHECKOUT_URL).toBe("/checkout");
    expect(planCheckoutUrl("Foundation")).toBe("/checkout?plan=foundation");
    expect(planCheckoutUrl("Growth")).toBe("/checkout?plan=growth");
    expect(planCheckoutUrl("Established")).toBe("/checkout?plan=established");
  });

  it("keeps the exact GoHighLevel checkout address as an unused fallback", () => {
    expect(GHL_CHECKOUT_FALLBACK_URL).toBe("https://links.hlpr.io/preview/tqkUghwJ2z6aVo48DmCL");
  });
});

describe("checkout environment", () => {
  it("takes test payments with a test token and real payments with a live token", async () => {
    const { environmentForToken } = await import("@/lib/stripe");
    expect(environmentForToken("pk_test_abc")).toBe("sandbox");
    expect(environmentForToken("pk_live_abc")).toBe("live");
  });
  it("stays closed without a recognised token", async () => {
    const { environmentForToken } = await import("@/lib/stripe");
    expect(environmentForToken(undefined)).toBeNull();
    expect(environmentForToken("sk_live_abc")).toBeNull();
  });
});
