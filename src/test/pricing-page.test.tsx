// @vitest-environment node
import { renderToString } from "react-dom/server";
import { HelmetProvider } from "react-helmet-async";
import { StaticRouter } from "react-router-dom/server";
import { describe, expect, it } from "vitest";
import PricingPage from "@/pages/PricingPage";
import { FAQS } from "@/lib/content";

const renderPage = () =>
  renderToString(
    <HelmetProvider>
      <StaticRouter location="/pricing">
        <PricingPage />
      </StaticRouter>
    </HelmetProvider>
  );

describe("pricing page", () => {
  it.each([
    {
      name: "Foundation",
      intro: "$107",
      later: "$57",
      included: "Unlimited content updates, done within one business day",
    },
    {
      name: "Growth",
      intro: "$219",
      later: "$147",
      included: "12 branded graphics per month, published to Facebook and Instagram",
    },
    {
      name: "Established",
      intro: "$499",
      later: "$349",
      included: "4 sermons published to YouTube per month from footage you provide",
    },
  ])("shows the $name first-year price, later price, and included service", ({ name, intro, later, included }) => {
    const markup = renderPage();
    expect(markup).toContain(`Claim ${name} — ${intro}/mo`);
    expect(markup).toContain(`then ${later}/mo`);
    expect(markup).toContain(`Your price drops to ${later}/mo after month 12`);
    expect(markup).toContain(included);
  });

  it("includes the build with no separate build fee", () => {
    const markup = renderPage();
    expect(markup).toContain("Build included — no separate build fee");
    expect(markup).not.toContain("one-time build");
    expect(markup).toContain("$107–$499/month");
    expect(markup).toContain("then $57–$349/month");
  });

  it("sends every claim button to the checkout placeholder and marks Growth as recommended", () => {
    const markup = renderPage();
    const claimLinks = [...markup.matchAll(/<a href="([^"]*)"[^>]*aria-label="Claim [^"]*"/g)];
    expect(claimLinks.length).toBeGreaterThanOrEqual(5);
    for (const [, href] of claimLinks) expect(href).toBe("/pricing#checkout");
    expect(markup).toContain('id="checkout"');
    expect(markup.match(/Recommended/g)).toHaveLength(1);
  });

  it("offers a refund when the board does not approve", () => {
    const refund = FAQS.find((f) => f.q === "What if our board doesn't approve?");
    expect(refund?.a).toContain("refund");
  });

  it("shows the published DIY and agency comparison ranges", () => {
    const markup = renderPage();
    expect(markup).toContain("$15–$30/month");
    expect(markup).toContain("$8,000–$25,000");
    expect(markup).toContain("$2,000–$5,000 a year for maintenance");
  });
});
