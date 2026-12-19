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
      intro: "$112",
      later: "$60",
      included: "Unlimited content updates, done within one business day",
    },
    {
      name: "Growth",
      intro: "$228",
      later: "$153",
      included: "12 branded graphics per month, published to Facebook and Instagram",
    },
    {
      name: "Established",
      intro: "$518",
      later: "$363",
      included: "4 sermons published to YouTube per month from footage you provide",
    },
  ])("shows the $name first-year price, later price, and included service", ({ name, intro, later, included }) => {
    const markup = renderPage();
    expect(markup).toContain(`Claim ${name} — ${intro}/mo`);
    expect(markup).toContain(`then ${later}/mo`);
    expect(markup).toContain(`Your price automatically drops to ${later}/mo from month 13`);
    expect(markup).toContain(included);
  });

  it("includes the build with no separate build fee", () => {
    const markup = renderPage();
    expect(markup).toContain("Build included — no separate build fee");
    expect(markup).not.toContain("one-time build");
    expect(markup).toContain("$112–$518/month");
    expect(markup).toContain("your price automatically drops to $60–$363/month");
    expect(markup).not.toContain("manually");
  });

  it("sends every claim button to the on-site checkout with the right plan and marks Growth as recommended", () => {
    const markup = renderPage();
    const claimLinks = [...markup.matchAll(/<a href="([^"]*)"[^>]*aria-label="Claim [^"]*"/g)];
    expect(claimLinks.length).toBeGreaterThanOrEqual(5);
    for (const [link, href] of claimLinks) {
      const plan = link.match(/aria-label="Claim (Foundation|Growth|Established) — /)?.[1];
      // Plan-card buttons carry their plan; "Claim your plan" style buttons default to Growth.
      const generic = !plan || link.includes(`aria-label="Claim Growth — $228/mo"`) && !href.includes("?");
      expect(href).toBe(generic ? "/checkout" : `/checkout?plan=${plan!.toLowerCase()}`);
    }
    expect(claimLinks.map(([, href]) => href)).toEqual(
      expect.arrayContaining(["/checkout?plan=foundation", "/checkout?plan=growth", "/checkout?plan=established"])
    );
    expect(markup).not.toContain("links.hlpr.io");
    expect(markup).toContain('id="checkout"');
    expect(markup.match(/Recommended/g)).toHaveLength(1);
  });

  it("states the exact board-pending checkout refund terms", () => {
    const refund = FAQS.find((f) => f.q === "What if our board doesn't approve?");
    expect(refund?.a).toBe(
      "At checkout, if board approval is pending, check the board-pending box and provide the board vote date (7-45 days from checkout) and a board contact. If the board votes no on or before that board vote date, HLPR cancels and refunds in full all amounts paid under that checkout."
    );
  });

  it("shows the published DIY and agency comparison ranges", () => {
    const markup = renderPage();
    expect(markup).toContain("$15–$30/month");
    expect(markup).toContain("$8,000–$25,000");
    expect(markup).toContain("$2,000–$5,000 a year for maintenance");
  });
});
