# Architecture rules

- Bundle `react-helmet-async` through Vite's `ssr.noExternal` for prerendering; its ESM export uses a `.js` extension without declaring module type, which breaks native Node named imports.
- Use the shared click-to-play `VideoPlayer` in the homepage opening section and preview page; keeping one player implementation preserves consistent playback behavior.
- Every claim/checkout button on the public pages links to `CHECKOUT_URL` in `src/lib/content.ts`, and plan prices come from `PRICING_TIERS` there; plan-card buttons use `planCheckoutUrl()`; one constant decides where buyers are sent, so reverting to `GHL_CHECKOUT_FALLBACK_URL` is a one-line change.
- The on-site checkout (`/checkout`, `/checkout/success`) derives its plans from `PRICING_TIERS` via `src/lib/checkout.ts`, and takes payment only through Stripe Embedded Checkout created in the `create-checkout` function; card fields are never built by hand.
- On-site checkout is test-only until go-live is approved: `isTestCheckoutAvailable()` gates the page and `LIVE_CHECKOUT_ENABLED` in `supabase/functions/_shared/plans.ts` gates the server; both must change together at go-live.
- The month-13 price drop is a Stripe subscription schedule created after payment by `ensurePriceDropSchedule` (`supabase/functions/_shared/schedule.ts`), called from the payment webhook and the success check; the checkout session itself cannot carry phases, and the helper must stay safe to run twice.
- Legacy quoted pricing lives only in `LEGACY_PRICES` (`src/lib/checkout.ts`) and `LEGACY_PLANS` (`supabase/functions/_shared/plans.ts`) with `*_legacy_*` price IDs, reached by `?legacy=1`; public copy and `PRICING_TIERS` never carry it, so quoted prospects are honored without advertising old prices.
