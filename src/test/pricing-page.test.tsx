// @vitest-environment node
import { renderToString } from "react-dom/server";
import { HelmetProvider } from "react-helmet-async";
import { StaticRouter } from "react-router-dom/server";
import { describe, expect, it } from "vitest";
import PricingPage from "@/pages/PricingPage";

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
      build: "$500",
      monthly: "$57",
      included: "Unlimited content updates, done within one business day",
    },
    {
      name: "Growth",
      build: "$750",
      monthly: "$147",
      included: "12 branded graphics per month, published to Facebook and Instagram",
    },
    {
      name: "Established",
      build: "$1,500",
      monthly: "$349",
      included: "4 sermons published to YouTube per month from footage you provide",
    },
  ])("shows the $name build fee, monthly price, and included service", ({ name, build, monthly, included }) => {
    const markup = renderPage();
    expect(markup).toContain(name);
    expect(markup).toContain(`${build} one-time build`);
    expect(markup).toContain(monthly);
    expect(markup).toContain(included);
  });

  it("shows the published DIY and agency comparison ranges", () => {
    const markup = renderPage();
    expect(markup).toContain("$15–$30/month");
    expect(markup).toContain("$8,000–$25,000");
    expect(markup).toContain("$2,000–$5,000 a year for maintenance");
  });
});
