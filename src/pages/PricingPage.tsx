import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Check } from "lucide-react";
import { StickyNav } from "@/components/landing/StickyNav";
import { Pricing } from "@/components/landing/Pricing";
import { Footer } from "@/components/landing/Footer";
import { CtaButton, PreviewLink } from "@/components/landing/CtaButton";
import {
  BUSINESS,
  planCheckoutUrl,
  PRICING_COMPARISON,
  PRICING_TIERS,
} from "@/lib/content";
import { cn } from "@/lib/utils";

const canonical = `https://${BUSINESS.domain}/pricing`;
const title = "Church Website Pricing & Plans | HLPR for Ministries";
const description =
  "Compare HLPR's three church website plans — from $112/mo with the build included and no separate build fee — with DIY website builders and traditional agencies.";

const pricingJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: title,
  description,
  url: canonical,
  mainEntity: {
    "@type": "Service",
    name: "Church website design and management",
    provider: {
      "@type": "Organization",
      name: BUSINESS.name,
      url: `https://${BUSINESS.domain}/`,
    },
    offers: PRICING_TIERS.map((tier) => ({
      "@type": "Offer",
      name: tier.name,
      url: new URL(planCheckoutUrl(tier.name), `https://${BUSINESS.domain}`).toString(),
      price: tier.price.replace("$", ""),
      priceCurrency: "USD",
      description: `${tier.target} ${tier.price} ${tier.cadence}, ${tier.after}. Build included, no separate build fee.`,
    })),
  },
};

const PricingPage = () => {
  // Direct /pricing#checkout links still land on the on-site plan section.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <div id="top" className="min-h-screen bg-background">
      <Helmet prioritizeSeoTags>
        <title>{title}</title>
        <meta name="robots" content="index,follow" />
        <meta name="description" content={description} />
        <link rel="canonical" href={canonical} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={canonical} />
        <meta property="og:site_name" content={BUSINESS.name} />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <script type="application/ld+json">{JSON.stringify(pricingJsonLd)}</script>
      </Helmet>

      <StickyNav />
      <main id="main">
        <section className="bg-gradient-cream pb-16 pt-32 sm:pb-20 sm:pt-40">
          <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-navy-soft sm:text-sm">
              Church website pricing
            </p>
            <h1 className="mt-4 font-serif text-4xl font-bold leading-tight tracking-tight text-balance text-brand-navy sm:text-5xl lg:text-6xl">
              A clear price for a website that stays current.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-brand-navy-soft">
              Choose the level of help your ministry needs. The build is
              included in every plan — no separate build fee — and your
              price automatically drops to the lower rate from month 13.
            </p>
            <div className="mt-8 flex flex-col items-center gap-3">
              <CtaButton
                href={BUSINESS.ctaUrl}
                label={BUSINESS.ctaLabel}
                size="lg"
              />
              <p className="text-sm text-brand-navy-soft">
                {BUSINESS.riskReversalShort}
              </p>
              <PreviewLink />
            </div>
          </div>
        </section>

        <div id="plans">
          <Pricing showComparisonLink={false} />
        </div>

        <section className="bg-background py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-navy-soft sm:text-sm">
                Compare your options
              </p>
              <h2 className="mt-3 font-serif text-3xl font-bold leading-tight text-balance text-brand-navy sm:text-4xl lg:text-5xl">
                DIY, done-for-you, or a traditional agency?
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-brand-navy-soft">
                The right choice depends on your budget, your team, and how
                much time you can give the website after launch.
              </p>
            </div>

            <div className="mt-12 grid gap-6 lg:grid-cols-3 lg:gap-8">
              {PRICING_COMPARISON.map((option) => (
                <article
                  key={option.name}
                  className={cn(
                    "rounded-2xl border p-7 shadow-soft sm:p-8",
                    option.featured
                      ? "border-brand-navy bg-brand-navy text-brand-cream shadow-elevated"
                      : "border-border bg-card"
                  )}
                >
                  <p
                    className={cn(
                      "text-xs font-semibold uppercase tracking-wider",
                      option.featured ? "text-brand-cream/75" : "text-brand-navy-soft"
                    )}
                  >
                    {option.eyebrow}
                  </p>
                  <h3
                    className={cn(
                      "mt-3 font-serif text-2xl font-bold",
                      option.featured ? "text-brand-cream" : "text-brand-navy"
                    )}
                  >
                    {option.name}
                  </h3>
                  <p
                    className={cn(
                      "mt-5 font-serif text-3xl font-bold tracking-tight",
                      option.featured ? "text-brand-cream" : "text-brand-navy"
                    )}
                  >
                    {option.price}
                  </p>
                  <p
                    className={cn(
                      "mt-2 text-sm leading-relaxed",
                      option.featured ? "text-brand-cream/80" : "text-brand-navy-soft"
                    )}
                  >
                    {option.priceNote}
                  </p>

                  <dl className="mt-7 space-y-5">
                    {option.details.map((detail) => (
                      <div key={detail.label} className="flex gap-3">
                        <Check
                          className={cn(
                            "mt-0.5 h-5 w-5 flex-shrink-0",
                            option.featured ? "text-brand-cream" : "text-brand-navy"
                          )}
                          aria-hidden
                        />
                        <div>
                          <dt
                            className={cn(
                              "text-sm font-semibold",
                              option.featured ? "text-brand-cream" : "text-brand-navy"
                            )}
                          >
                            {detail.label}
                          </dt>
                          <dd
                            className={cn(
                              "mt-1 text-sm leading-relaxed",
                              option.featured ? "text-brand-cream/80" : "text-brand-navy-soft"
                            )}
                          >
                            {detail.value}
                          </dd>
                        </div>
                      </div>
                    ))}
                  </dl>

                  <p
                    className={cn(
                      "mt-8 border-t pt-6 text-sm leading-relaxed",
                      option.featured
                        ? "border-brand-cream/20 text-brand-cream/85"
                        : "border-border text-brand-navy-soft"
                    )}
                  >
                    <strong
                      className={cn(
                        "font-semibold",
                        option.featured ? "text-brand-cream" : "text-brand-navy"
                      )}
                    >
                      Best for:
                    </strong>{" "}
                    {option.bestFor}
                  </p>
                </article>
              ))}
            </div>

            <p className="mt-8 max-w-3xl text-sm leading-relaxed text-brand-navy-soft">
              Competitor ranges are typical market costs, not quotes from a
              specific provider. Your actual cost depends on the scope and
              ongoing support you choose.
            </p>
          </div>
        </section>

        <section className="bg-brand-navy py-16 text-brand-navy-foreground sm:py-20">
          <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
            <h2 className="font-serif text-3xl font-bold leading-tight text-balance sm:text-4xl">
              Pick your plan. We start building.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-brand-cream/90 sm:text-lg">
              {BUSINESS.riskReversal}
            </p>
            <div className="mt-8 flex flex-col items-center gap-3">
              <CtaButton
                href={BUSINESS.ctaUrl}
                label={BUSINESS.ctaLabel}
                size="lg"
              />
              <p className="text-sm text-brand-cream/90">
                No contract · Month to month · Cancel anytime
              </p>
              <PreviewLink onDark />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default PricingPage;
