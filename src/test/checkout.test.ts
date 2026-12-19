import { describe, expect, it } from "vitest";
import { CHECKOUT_URL } from "@/lib/content";
import {
  BOARD_REFUND_TERMS,
  CHECKOUT_PLANS,
  EMPTY_FIELDS,
  boardVoteDateError,
  consentText,
  getPlan,
  parsePlan,
  renewalDisclosure,
  validateCheckout,
} from "@/lib/checkout";

const TODAY = "2026-12-19";
const valid = { ...EMPTY_FIELDS, ministryName: "Grace Chapel", email: "pastor@grace.org", phone: "302-550-8521" };

describe("checkout plans", () => {
  it.each([
    ["foundation", 107, 57],
    ["growth", 219, 147],
    ["established", 499, 349],
  ] as const)("%s charges $%i/mo for 12 months, then $%i/mo", (id, firstYear, later) => {
    expect(getPlan(id)).toMatchObject({ firstYear, later });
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
  it("requires ministry name, a real email and a full phone number", () => {
    expect(Object.keys(validateCheckout(EMPTY_FIELDS, TODAY)).sort()).toEqual(["email", "ministryName", "phone"]);
    expect(validateCheckout({ ...valid, email: "pastor@grace" }, TODAY).email).toBeTruthy();
    expect(validateCheckout({ ...valid, phone: "550-8521" }, TODAY).phone).toBeTruthy();
    expect(validateCheckout({ ...valid, phone: "call me" }, TODAY).phone).toBeTruthy();
    expect(validateCheckout({ ...valid, phone: "(302) 550-8521" }, TODAY).phone).toBeUndefined();
  });
});

describe("disclosures", () => {
  it("states the scheduled automatic price drop from month 13", () => {
    const growth = getPlan("growth");
    const text = `${consentText(growth, true)} ${renewalDisclosure(growth)}`;
    expect(text).toContain("My price automatically drops to $147/mo from month 13");
    expect(text).toContain("From month 13, your price automatically drops to $147/mo");
    expect(text).toContain("$219 today, then $219 each month for the first 12 months");
    expect(text).not.toMatch(/manually/i);
  });

  it("adds the exact board refund terms only when board approval is pending", () => {
    expect(BOARD_REFUND_TERMS).toBe(
      "If the board votes no on or before that board vote date, HLPR cancels and refunds in full all amounts paid under that checkout."
    );
    expect(consentText(getPlan("growth"), true)).toContain(BOARD_REFUND_TERMS);
    expect(consentText(getPlan("growth"), false)).not.toContain("board");
  });
});

describe("live site buttons", () => {
  it("still point at the existing GoHighLevel checkout", () => {
    expect(CHECKOUT_URL).toBe("https://links.hlpr.io/preview/tqkUghwJ2z6aVo48DmCL");
  });
});
