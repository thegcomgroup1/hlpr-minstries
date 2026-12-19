// Server-side copy of the checkout plans. The amount charged always comes
// from the price stored in the payment system; these numbers are only used
// for the disclosure text and metadata.
export const PLANS = {
  foundation: { name: "Foundation", priceId: "foundation_first12_monthly", laterPriceId: "foundation_month13_monthly", firstYear: 107, later: 57 },
  growth: { name: "Growth", priceId: "growth_first12_monthly", laterPriceId: "growth_month13_monthly", firstYear: 219, later: 147 },
  established: { name: "Established", priceId: "established_first12_monthly", laterPriceId: "established_month13_monthly", firstYear: 499, later: 349 },
} as const;

export type PlanId = keyof typeof PLANS;

// Go-live switch. Checkout only runs in the test environment until HLPR
// approves taking real payments; flip this only as part of that go-live.
export const LIVE_CHECKOUT_ENABLED = false;
