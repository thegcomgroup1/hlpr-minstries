import { z } from "zod";
import { PRICING_TIERS } from "./content";

export type PlanId = "foundation" | "growth" | "established";

export const DEFAULT_PLAN: PlanId = "growth";

const dollars = (text: string) => Number(text.match(/\$(\d+)/)?.[1]);

// Plans for the on-site checkout. Names and amounts come from PRICING_TIERS
// so the checkout can never show a different price than the pricing cards.
export const CHECKOUT_PLANS = PRICING_TIERS.map((tier) => ({
  id: tier.name.toLowerCase() as PlanId,
  name: tier.name,
  target: tier.target,
  recommended: tier.mostPopular,
  /** Monthly price for the first 12 months, in dollars. */
  firstYear: dollars(tier.price),
  /** Monthly price the plan drops to, on a schedule, from month 13. */
  later: dollars(tier.after),
}));

export type CheckoutPlan = (typeof CHECKOUT_PLANS)[number];

// Legacy quoted pricing: the prices prospects were quoted before the current
// ones. Reached only through the unlisted link /checkout?plan=<plan>&legacy=1,
// so those quotes are honored exactly. Never link to it from a public page.
const LEGACY_PRICES: Record<PlanId, { firstYear: number; later: number }> = {
  foundation: { firstYear: 107, later: 57 },
  growth: { firstYear: 219, later: 147 },
  established: { firstYear: 499, later: 349 },
};
export const LEGACY_CHECKOUT_PLANS: CheckoutPlan[] = CHECKOUT_PLANS.map((plan) => ({
  ...plan,
  ...LEGACY_PRICES[plan.id],
}));
export const LEGACY_LABEL = "Legacy quoted pricing";

export const plansFor = (legacy: boolean) => (legacy ? LEGACY_CHECKOUT_PLANS : CHECKOUT_PLANS);

export const parsePlan = (value: string | null | undefined): PlanId =>
  CHECKOUT_PLANS.find((p) => p.id === value?.toLowerCase())?.id ?? DEFAULT_PLAN;

export const getPlan = (id: PlanId, legacy = false): CheckoutPlan => plansFor(legacy).find((p) => p.id === id)!;

/** Exact checkout terms. Do not reword. */
export const BOARD_REFUND_TERMS =
  "If the board votes no on or before that board vote date, HLPR cancels and refunds in full all amounts paid under that checkout.";

export const BOARD_MIN_DAYS = 7;
export const BOARD_MAX_DAYS = 45;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const dayNumber = (iso: string) => Math.round(Date.parse(`${iso}T00:00:00Z`) / 86_400_000);

/** Whole days from one yyyy-mm-dd date to another. */
export const daysBetween = (fromIso: string, toIso: string) => dayNumber(toIso) - dayNumber(fromIso);

/** Returns an error message, or null when the vote date is 7–45 days from checkout. */
export function boardVoteDateError(voteDate: string, checkoutDate: string): string | null {
  if (!voteDate) return "Enter the board vote date.";
  if (!ISO_DATE.test(voteDate) || Number.isNaN(dayNumber(voteDate))) return "Enter a valid date.";
  const days = daysBetween(checkoutDate, voteDate);
  if (days < BOARD_MIN_DAYS) return "The board vote date must be at least 7 days from today.";
  if (days > BOARD_MAX_DAYS) return "The board vote date must be no more than 45 days from today.";
  return null;
}

const personName = z.string().trim().min(2, "Enter your name.").max(120, "Use 120 characters or fewer.");
const ministryName = z.string().trim().min(2, "Enter your ministry name.").max(120, "Use 120 characters or fewer.");
const email = z.string().trim().min(1, "Enter your email.").email("Enter a valid email, like name@church.org.").max(255);
const phone = z
  .string()
  .trim()
  .min(1, "Enter your phone number.")
  .max(25, "Enter a valid phone number.")
  .regex(/^[0-9+()\-.\s]+$/, "Use numbers only, like 302-550-8521.")
  .refine((v) => {
    const digits = v.replace(/\D/g, "").length;
    return digits >= 10 && digits <= 15;
  }, "Enter a full phone number with area code.");
const contactName = z.string().trim().min(2, "Enter the board contact's name.").max(120, "Use 120 characters or fewer.");
const contactEmail = z.string().trim().min(1, "Enter the board contact's email.").email("Enter a valid email for the board contact.").max(255);

export interface CheckoutFields {
  name: string;
  ministryName: string;
  email: string;
  phone: string;
  /** Optional text-message consent. Never preselected and never required. */
  smsConsent: boolean;
  boardPending: boolean;
  boardVoteDate: string;
  boardContactName: string;
  boardContactEmail: string;
}

export const EMPTY_FIELDS: CheckoutFields = {
  name: "",
  ministryName: "",
  email: "",
  phone: "",
  smsConsent: false,
  boardPending: false,
  boardVoteDate: "",
  boardContactName: "",
  boardContactEmail: "",
};

export type FieldName = Exclude<keyof CheckoutFields, "boardPending" | "smsConsent">;

const first = (schema: z.ZodTypeAny, value: string) => {
  const result = schema.safeParse(value);
  return result.success ? undefined : result.error.issues[0].message;
};

/** Every problem with what was typed, keyed by field. Empty when valid. */
export function validateCheckout(fields: CheckoutFields, checkoutDate: string): Partial<Record<FieldName, string>> {
  const errors: Partial<Record<FieldName, string>> = {
    name: first(personName, fields.name),
    ministryName: first(ministryName, fields.ministryName),
    email: first(email, fields.email),
    phone: first(phone, fields.phone),
  };
  if (fields.boardPending) {
    errors.boardVoteDate = boardVoteDateError(fields.boardVoteDate, checkoutDate) ?? undefined;
    errors.boardContactName = first(contactName, fields.boardContactName);
    errors.boardContactEmail = first(contactEmail, fields.boardContactEmail);
  }
  (Object.keys(errors) as FieldName[]).forEach((k) => errors[k] === undefined && delete errors[k]);
  return errors;
}

/** Optional text-message consent shown beside the phone field. */
export const SMS_CONSENT_TEXT =
  "Text me about completing this checkout and my HLPR plan. Message and data rates may apply. " +
  "Reply STOP to opt out. Consent is not a condition of purchase.";

export const consentText = (plan: CheckoutPlan, boardPending: boolean, legacy = false) =>
  (legacy ? `${LEGACY_LABEL}. ` : "") +
  `I agree to a recurring charge of $${plan.firstYear} per month for the HLPR ${plan.name} plan. ` +
  `It is month-to-month and I can cancel anytime. My price automatically drops to $${plan.later}/mo from month 13.` +
  (boardPending ? ` Board approval is pending: ${BOARD_REFUND_TERMS}` : "");

export const renewalDisclosure = (plan: CheckoutPlan) =>
  `You pay $${plan.firstYear} today, then $${plan.firstYear} each month for the first 12 months. ` +
  `From month 13, your price automatically drops to $${plan.later}/mo. Cancel anytime.`;
