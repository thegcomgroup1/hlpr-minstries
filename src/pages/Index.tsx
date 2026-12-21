import { Helmet } from "react-helmet-async";
import { StickyNav } from "@/components/landing/StickyNav";
import { Hero } from "@/components/landing/Hero";
import { ProofRow } from "@/components/landing/ProofRow";
import { SocialProofBar } from "@/components/landing/SocialProofBar";
import { PainPointSection } from "@/components/landing/PainPointSection";
import { RiskReversalStrip } from "@/components/landing/RiskReversalStrip";
import { ValueProps } from "@/components/landing/ValueProps";
import { Differentiator } from "@/components/landing/Differentiator";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { MinistryPortfolio } from "@/components/landing/MinistryPortfolio";
import { FounderSection } from "@/components/landing/FounderSection";
import { Pricing } from "@/components/landing/Pricing";
import { BoardPacket } from "@/components/landing/BoardPacket";
import { FudStrip } from "@/components/landing/FudStrip";
import { FinalCtaBand } from "@/components/landing/FinalCtaBand";
import { FAQ } from "@/components/landing/FAQ";
import { Footer } from "@/components/landing/Footer";
import { FAQS, PRICING_TIERS, VIDEO } from "@/lib/content";

const OG_IMAGE = "https://ministries.hlpr.io/og-home.jpg";

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "HLPR Ministries",
  url: "https://ministries.hlpr.io",
  logo: "https://ministries.hlpr.io/favicon.ico",
  description:
    "Custom website design, build, and management for churches, podcasts, and digital ministries.",
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  serviceType: "Custom church and ministry website design",
  provider: {
    "@type": "Organization",
    name: "HLPR Ministries",
    url: "https://ministries.hlpr.io",
  },
  areaServed: "US",
  audience: {
    "@type": "Audience",
    audienceType: "Pastors, ministry leaders, and creator-ministers",
  },
  offers: PRICING_TIERS.map((tier) => ({
    "@type": "Offer",
    name: tier.name,
    price: tier.price.replace("$", ""),
    priceCurrency: "USD",
    description: `${tier.price} ${tier.cadence}, ${tier.after}. Build included, no separate build fee.`,
  })),
};

const videoJsonLd = {
  "@context": "https://schema.org",
  "@type": "VideoObject",
  name: VIDEO.title,
  description: VIDEO.body,
  thumbnailUrl: [`https://i.ytimg.com/vi/${VIDEO.id}/maxresdefault.jpg`],
  uploadDate: "2026-11-24T14:46:51-08:00",
  duration: "PT2M0S",
  embedUrl: `https://www.youtube.com/embed/${VIDEO.id}`,
  contentUrl: `https://www.youtube.com/watch?v=${VIDEO.id}`,
  publisher: { "@type": "Organization", name: "HLPR Ministries" },
  sameAs: `https://www.youtube.com/watch?v=${VIDEO.id}`,
};

const Index = () => {
  return (
    <>
      <Helmet>
        <title>HLPR Ministries — Custom Church Website, Live in 14 Days</title>
        <meta
          name="description"
          content="Custom church website, live in 14 days — $228/mo first 12 months, then $153/mo, build included. Book a 30-minute call with Tim Godson, HLPR Ministries."
        />
        <link rel="canonical" href="https://ministries.hlpr.io/" />
        <meta property="og:title" content="HLPR Ministries — Custom Church Website, Live in 14 Days" />
        <meta
          property="og:description"
          content="Custom church website, live in 14 days — $228/mo first 12 months, then $153/mo, build included. Book a 30-minute call with Tim Godson, HLPR Ministries."
        />
        <meta property="og:url" content="https://ministries.hlpr.io/" />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={OG_IMAGE} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="HLPR Ministries — custom websites for ministries, live in 14 days" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="HLPR Ministries — Custom Church Website, Live in 14 Days" />
        <meta
          name="twitter:description"
          content="Custom church website, live in 14 days — $228/mo first 12 months, then $153/mo, build included. Book a 30-minute call with Tim Godson, HLPR Ministries."
        />
        <meta name="twitter:image" content={OG_IMAGE} />
        <script type="application/ld+json">{JSON.stringify(faqJsonLd)}</script>
        <script type="application/ld+json">{JSON.stringify(videoJsonLd)}</script>
        <script type="application/ld+json">{JSON.stringify(organizationJsonLd)}</script>
        <script type="application/ld+json">{JSON.stringify(serviceJsonLd)}</script>
      </Helmet>
      <StickyNav />
      <main id="main">
        <Hero />
        <ProofRow />
        <SocialProofBar />
        <PainPointSection />
        <RiskReversalStrip />
        <ValueProps />
        <Differentiator />
        <HowItWorks />
        <MinistryPortfolio />
        <FounderSection />
        <Pricing />
        <BoardPacket />
        <FudStrip />
        <FinalCtaBand />
        <FAQ />
      </main>
      <Footer />
    </>
  );
};

export default Index;
