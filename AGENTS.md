# Architecture rules

- Bundle `react-helmet-async` through Vite's `ssr.noExternal` for prerendering; its ESM export uses a `.js` extension without declaring module type, which breaks native Node named imports.
- Use the shared click-to-play `VideoPlayer` in the homepage opening section and preview page; keeping one player implementation preserves consistent playback behavior.
- Every claim/checkout button links to `CHECKOUT_URL` in `src/lib/content.ts`, and plan prices come from `PRICING_TIERS` there; the checkout address is a placeholder that must be swappable in one place.
