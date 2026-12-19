// Server-side copy of the checkout plans. The amount charged always comes
// from the price stored in the payment system; create-checkout refuses to
// open a payment when that price does not match the amount listed here.
const plan = (name: string, key: string, firstYear: number, later: number) => ({
  name,
  priceId: `${key}_first12_monthly`,
  laterPriceId: `${key}_month13_monthly`,
  firstYear,
  later,
});

export const PLANS = {
  foundation: plan("Foundation", "foundation", 112, 60),
  growth: plan("Growth", "growth", 228, 153),
  established: plan("Established", "established", 518, 363),
} as const;

// Legacy quoted pricing, honored through the unlisted ?legacy=1 checkout link.
export const LEGACY_PLANS = {
  foundation: plan("Foundation", "foundation_legacy", 107, 57),
  growth: plan("Growth", "growth_legacy", 219, 147),
  established: plan("Established", "established_legacy", 499, 349),
} as const;

export type PlanId = keyof typeof PLANS;

export const planFor = (id: PlanId, legacy: boolean) => (legacy ? LEGACY_PLANS : PLANS)[id];

// Go-live switch. HLPR approved real payments on 2026-12-19; set this to
// false to refuse real payments again without touching the test checkout.
export const LIVE_CHECKOUT_ENABLED = true;
