export const ProofRow = () => {
  return (
    <section
      aria-label="Ministry track record summary"
      className="border-t border-border bg-brand-navy text-brand-cream"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12 py-4">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-center text-xs sm:text-sm font-medium leading-relaxed">
          <span>Ministry operations since 2019</span>
          <span className="text-brand-cream/40" aria-hidden>•</span>
          <span>Founder-led: Tim Godson</span>
          <span className="text-brand-cream/40" aria-hidden>•</span>
          <span>
            Recent builds live now: LifeWork Ministries • Eden Cove • Saved Singles Summit • Dunamis Marketing
          </span>
          <span className="text-brand-cream/40" aria-hidden>•</span>
          <a
            href="tel:+13025508521"
            className="font-semibold text-brand-cream underline underline-offset-4 hover:text-brand-blue transition-colors"
          >
            302-550-8521
          </a>
        </div>
      </div>
    </section>
  );
};