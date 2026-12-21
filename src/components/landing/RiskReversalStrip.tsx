import { Clock, CreditCard, ShieldCheck } from "lucide-react";
import {
  BOOK_CALL_LABEL,
  BOOK_CALL_URL,
  BUSINESS,
  GROWTH_PRICE_CLARITY,
  OFFERS,
} from "@/lib/content";
import { CtaButton, PreviewLink, SecondaryCtaButton } from "./CtaButton";

export const RiskReversalStrip = () => {
  const items = [
    { icon: Clock, label: "Build included — no separate build fee" },
    { icon: CreditCard, label: "Live in 14 days, with a preview during the build" },
    { icon: ShieldCheck, label: "Month-to-month — cancel anytime" },
  ];

  return (
    <section
      aria-label="Risk reversal"
      className="bg-brand-navy text-brand-navy-foreground"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12 py-14 sm:py-16">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <p className="text-xs sm:text-sm uppercase tracking-wider font-semibold text-brand-amber">
              Our promise to your ministry
            </p>
            <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-bold text-balance leading-tight">
              Claim your plan. We build it. Live in 14 days.
            </h2>
            <ul className="mt-6 grid sm:grid-cols-3 gap-4">
              {items.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-start gap-3">
                  <Icon className="h-5 w-5 flex-shrink-0 text-brand-amber mt-0.5" aria-hidden />
                  <span className="text-sm sm:text-base font-medium">{label}</span>
                </li>
              ))}
            </ul>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {OFFERS.map((offer) => (
                <li
                  key={offer.title}
                  className="rounded-xl border border-brand-cream/20 bg-brand-cream/5 p-4"
                >
                  <p className="font-serif text-lg font-bold text-brand-amber">{offer.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-brand-cream/90">{offer.body}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-5 lg:text-right">
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-start lg:flex-col lg:items-end">
              <CtaButton href={BOOK_CALL_URL} label={BOOK_CALL_LABEL} size="lg" />
              <SecondaryCtaButton
                href={BUSINESS.ctaUrl}
                label={BUSINESS.ctaLabel}
                size="md"
                onDark
              />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-brand-cream/90">
              {GROWTH_PRICE_CLARITY}
            </p>
            <p className="mt-3">
              <PreviewLink onDark />
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
