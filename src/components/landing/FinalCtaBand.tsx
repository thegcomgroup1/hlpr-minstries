import {
  BOOK_CALL_LABEL,
  BOOK_CALL_URL,
  BUSINESS,
  FINAL_CTA,
  GROWTH_PRICE_CLARITY,
} from "@/lib/content";
import { CtaButton, PreviewLink, SecondaryCtaButton } from "./CtaButton";
import { StainedGlassArch } from "./visuals";

export const FinalCtaBand = () => {
  return (
    <section className="relative overflow-hidden bg-brand-navy text-brand-navy-foreground py-24 sm:py-32">
      <div
        className="pointer-events-none absolute -right-32 top-0 hidden md:block w-[520px] opacity-25"
        aria-hidden
      >
        <StainedGlassArch />
      </div>
      <div
        className="pointer-events-none absolute -left-40 bottom-0 hidden md:block w-[420px] opacity-20 rotate-180"
        aria-hidden
      >
        <StainedGlassArch />
      </div>

      <div className="relative mx-auto max-w-4xl px-5 sm:px-8 text-center">
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-balance leading-tight">
          {FINAL_CTA.headline}
        </h2>
        <p className="mt-5 text-base sm:text-lg text-brand-cream/90 max-w-2xl mx-auto leading-relaxed">
          {FINAL_CTA.sub}
        </p>
        <div className="mt-9 flex flex-col items-center gap-3">
          <div className="flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
            <CtaButton href={BOOK_CALL_URL} label={BOOK_CALL_LABEL} size="xl" className="w-full sm:w-auto" />
            <SecondaryCtaButton
              href={BUSINESS.ctaUrl}
              label={BUSINESS.ctaLabel}
              size="lg"
              onDark
              className="w-full sm:w-auto"
            />
          </div>
          <p className="max-w-2xl text-xs leading-relaxed text-brand-cream/90 sm:text-sm">
            {GROWTH_PRICE_CLARITY}
          </p>
          <PreviewLink onDark />
        </div>
      </div>
    </section>
  );
};
