import { Printer } from "lucide-react";
import {
  BOOK_15_LABEL,
  BOOK_15_URL,
  planCheckoutUrl,
} from "@/lib/content";
import { CtaButton, SecondaryCtaButton } from "./CtaButton";

const SUMMARY_ROWS = [
  {
    label: "What it is",
    value:
      "Custom church website designed, built, hosted, and managed for your ministry — plus 12 branded social posts per month on the Growth plan.",
  },
  {
    label: "Growth price",
    value:
      "$228/mo for the first 12 months, then $153/mo automatically from month 13.",
  },
  {
    label: "Build & launch",
    value: "Build included — no separate build fee. Live in 14 days.",
  },
  {
    label: "Terms",
    value:
      "Month-to-month — cancel anytime. If board approval is pending at checkout, check the board-pending box with your vote date (7–45 days) for a full refund if the board votes no.",
  },
  {
    label: "Next step",
    value: "15-minute call with Tim Godson",
  },
  {
    label: "Contact",
    value: "302-550-8521 · tim@hlpr.io · ministries.hlpr.io",
  },
];

export const BoardPacket = () => {
  return (
    <section id="board-packet" className="scroll-mt-24 bg-background py-20 sm:py-24">
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <div className="text-center print:hidden">
          <p className="text-xs sm:text-sm uppercase tracking-wider font-semibold text-brand-navy-soft">
            For church boards &amp; elders
          </p>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-navy text-balance leading-tight">
            Need board approval? Send them this.
          </h2>
        </div>

        <div
          id="board-packet-card"
          className="mt-10 rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-soft"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-navy-soft">
                HLPR for Ministries
              </p>
              <h3 className="mt-1 font-serif text-2xl font-bold text-brand-navy">
                One-Page Board Summary
              </h3>
            </div>
            <p className="text-xs font-medium text-brand-navy-soft">
              ministries.hlpr.io
            </p>
          </div>

          <dl className="mt-6 divide-y divide-border">
            {SUMMARY_ROWS.map((row) => (
              <div
                key={row.label}
                className="grid gap-1.5 py-3.5 sm:grid-cols-12 sm:gap-4"
              >
                <dt className="text-sm font-bold text-brand-navy sm:col-span-4">
                  {row.label}
                </dt>
                <dd className="text-sm leading-relaxed text-brand-navy-soft sm:col-span-8">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-border pt-6 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-border bg-muted px-5 py-3 text-sm font-semibold text-brand-navy transition-colors hover:bg-muted/80"
            >
              <Printer className="h-4 w-4" aria-hidden />
              <span>Print / save board packet</span>
            </button>
            <CtaButton href={BOOK_15_URL} label={BOOK_15_LABEL} size="md" />
            <SecondaryCtaButton
              href={planCheckoutUrl("Growth")}
              label="Claim Growth"
              size="md"
            />
          </div>
        </div>
      </div>
    </section>
  );
};