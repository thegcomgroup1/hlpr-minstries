import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Helmet } from "react-helmet-async";
import { useSearchParams } from "react-router-dom";
import { addDays, format } from "date-fns";
import { Check, ChevronDown, Loader2, Lock, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { CheckoutHeader } from "@/components/checkout/CheckoutHeader";
import { StripeEmbeddedCheckout } from "@/components/checkout/StripeEmbeddedCheckout";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";
import { BUSINESS, GHL_CHECKOUT_FALLBACK_URL } from "@/lib/content";
import {
  BOARD_MAX_DAYS,
  BOARD_MIN_DAYS,
  BOARD_REFUND_TERMS,
  LEGACY_LABEL,
  EMPTY_FIELDS,
  SMS_CONSENT_TEXT,
  consentText,
  getPlan,
  parsePlan,
  plansFor,
  renewalDisclosure,
  validateCheckout,
  type CheckoutFields,
  type CheckoutPlan,
  type FieldName,
  type PlanId,
} from "@/lib/checkout";
import { getStripeEnvironment, isCheckoutAvailable } from "@/lib/stripe";
import { cn } from "@/lib/utils";

// What the visitor typed survives a refresh or a trip to the pricing page.
// Card details are never stored here; they only exist inside the payment form.
export const CHECKOUT_STORAGE_KEY = "hlpr_checkout_form";

const loadFields = (): CheckoutFields => {
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(CHECKOUT_STORAGE_KEY) ?? "null");
    // Text-message consent is never restored: it must be given fresh each time.
    return saved && typeof saved === "object" ? { ...EMPTY_FIELDS, ...saved, smsConsent: false } : EMPTY_FIELDS;
  } catch {
    return EMPTY_FIELDS;
  }
};

const FIELD_LABELS: Record<FieldName, string> = {
  name: "Your name",
  ministryName: "Ministry name",
  email: "Email",
  phone: "Phone",
  boardVoteDate: "Board vote date",
  boardContactName: "Board contact name",
  boardContactEmail: "Board contact email",
};

const Section = ({ title, children, id }: { title: string; children: ReactNode; id?: string }) => (
  <section aria-labelledby={id} className="border-t border-border pt-8 first:border-t-0 first:pt-0">
    <h2 id={id} className="font-serif text-xl font-bold text-brand-navy">
      {title}
    </h2>
    <div className="mt-4">{children}</div>
  </section>
);

const GuaranteeBox = ({ boardPending, className }: { boardPending: boolean; className?: string }) => (
  <div className={cn("rounded-xl border border-brand-navy/20 bg-background p-4", className)} data-testid="guarantee">
    <h3 className="text-sm font-bold text-brand-navy">Our guarantee</h3>
    <ul className="mt-3 space-y-2.5 text-sm text-brand-navy-soft">
      <li className="flex items-start gap-2.5">
        <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-navy" aria-hidden />
        <span>
          <span className="font-semibold text-brand-navy">Board-approval guarantee.</span>{" "}
          {boardPending ? "" : "Board approval pending? Add your board vote date at checkout. "}
          {BOARD_REFUND_TERMS}
        </span>
      </li>
      {["Build included — no separate build fee", "Live in 14 days", "Month-to-month, cancel anytime"].map((line) => (
        <li key={line} className="flex items-start gap-2.5">
          <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-navy" aria-hidden />
          <span>{line}</span>
        </li>
      ))}
    </ul>
  </div>
);

const SummaryDetails = ({ plan, boardPending, legacy }: { plan: CheckoutPlan; boardPending: boolean; legacy: boolean }) => (
  <div>
    {legacy && (
      <p className="mb-3 inline-block rounded-full bg-brand-navy px-3 py-1 text-xs font-semibold text-brand-navy-foreground" data-testid="legacy-label">
        {LEGACY_LABEL}
      </p>
    )}
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="font-serif text-lg font-bold text-brand-navy">HLPR {plan.name} plan</p>
        <p className="mt-0.5 text-sm text-brand-navy-soft">{plan.target}</p>
      </div>
      <p className="text-right text-sm font-semibold text-brand-navy">${plan.firstYear}/mo</p>
    </div>

    <dl className="mt-5 space-y-3 border-t border-border pt-5 text-sm">
      <div className="flex items-baseline justify-between gap-4">
        <dt className="text-base font-bold text-brand-navy">Due today</dt>
        <dd className="font-serif text-2xl font-bold text-brand-navy" data-testid="due-today">
          ${plan.firstYear}
        </dd>
      </div>
      <div className="flex items-baseline justify-between gap-4">
        <dt className="text-brand-navy-soft">Then monthly, first 12 months</dt>
        <dd className="font-semibold text-brand-navy">${plan.firstYear}/mo</dd>
      </div>
      <div className="flex items-baseline justify-between gap-4">
        <dt className="text-brand-navy-soft">From month 13</dt>
        <dd className="font-semibold text-brand-navy">${plan.later}/mo</dd>
      </div>
    </dl>

    <p className="mt-4 rounded-lg bg-brand-navy/5 px-3 py-2.5 text-sm leading-snug text-brand-navy">
      Your price automatically drops to ${plan.later}/mo from month 13.
    </p>

    <GuaranteeBox boardPending={boardPending} className="mt-5" />
  </div>
);

const Checkout = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const planId = parsePlan(searchParams.get("plan"));
  // Unlisted link for prospects who were quoted the earlier prices.
  const legacy = searchParams.get("legacy") === "1";
  const plan = getPlan(planId, legacy);

  const [fields, setFields] = useState<CheckoutFields>(loadFields);
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"editing" | "creating" | "payment">("editing");
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const paymentRef = useRef<HTMLHeadingElement>(null);
  const submitting = useRef(false);

  const today = useMemo(() => format(new Date(), "yyyy-MM-dd"), []);
  const minVote = useMemo(() => format(addDays(new Date(), BOARD_MIN_DAYS), "yyyy-MM-dd"), []);
  const maxVote = useMemo(() => format(addDays(new Date(), BOARD_MAX_DAYS), "yyyy-MM-dd"), []);

  const errors = useMemo(() => validateCheckout(fields, today), [fields, today]);
  const missing = Object.keys(errors) as FieldName[];
  const canSubmit = missing.length === 0 && consent;
  const locked = status !== "editing";

  useEffect(() => {
    try {
      window.sessionStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify(fields));
    } catch {
      /* storage unavailable — the form still works */
    }
  }, [fields]);

  useEffect(() => {
    if (status === "payment") {
      paymentRef.current?.focus();
      paymentRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [status]);

  const setField = <K extends keyof CheckoutFields>(key: K, value: CheckoutFields[K]) =>
    setFields((prev) => ({ ...prev, [key]: value }));
  const touch = (key: FieldName) => setTouched((prev) => ({ ...prev, [key]: true }));
  const errorFor = (key: FieldName) => (touched[key] ? errors[key] : undefined);

  const choosePlan = (id: PlanId) => {
    if (locked || id === planId) return;
    setConsent(false); // the agreement names the plan, so it must be given again
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set("plan", id);
        return next;
      },
      { replace: true }
    );
  };

  const toggleBoard = (on: boolean) => {
    setConsent(false); // the agreement changes with the board terms
    setField("boardPending", on);
  };

  const editDetails = () => {
    setClientSecret(null);
    setStatus("editing");
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting.current || status !== "editing") return;
    if (!canSubmit) {
      setTouched(Object.fromEntries(missing.map((k) => [k, true])));
      return;
    }
    submitting.current = true;
    setStatus("creating");
    setServerError(null);
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: {
          environment: getStripeEnvironment(),
          plan: planId,
          legacy,
          name: fields.name,
          smsConsent: fields.smsConsent,
          ministryName: fields.ministryName,
          email: fields.email,
          phone: fields.phone,
          checkoutDate: today,
          boardPending: fields.boardPending,
          ...(fields.boardPending && {
            boardVoteDate: fields.boardVoteDate,
            boardContactName: fields.boardContactName,
            boardContactEmail: fields.boardContactEmail,
          }),
          consent: true,
        },
      });
      if (error || !data?.clientSecret) {
        let message = "We couldn't open the secure payment form. Please try again.";
        try {
          const body = await (error as { context?: Response })?.context?.json();
          if (body?.error) message = body.error;
        } catch {
          /* keep the default message */
        }
        throw new Error(message);
      }
      setClientSecret(data.clientSecret);
      setStatus("payment");
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("editing");
    } finally {
      submitting.current = false;
    }
  };

  const textField = (
    key: FieldName,
    props: React.ComponentProps<typeof Input>,
    hint?: string
  ) => {
    const error = errorFor(key);
    const id = `checkout-${key}`;
    return (
      <div>
        <Label htmlFor={id} className="text-sm font-semibold text-brand-navy">
          {FIELD_LABELS[key]}
        </Label>
        <Input
          id={id}
          name={key}
          required
          disabled={locked}
          value={fields[key]}
          onChange={(e) => {
            setField(key, e.target.value);
            if (key === "boardVoteDate") touch(key);
          }}
          onBlur={() => touch(key)}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className={cn(
            "mt-1.5 h-12 bg-background text-base",
            error && "border-destructive focus-visible:ring-destructive"
          )}
          {...props}
        />
        {hint && !error && (
          <p id={`${id}-hint`} className="mt-1.5 text-xs text-brand-navy-soft">
            {hint}
          </p>
        )}
        {error && (
          <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm font-medium text-destructive">
            {error}
          </p>
        )}
      </div>
    );
  };

  const payHint = canSubmit
    ? "Next: enter your card in the secure payment form."
    : `To continue: ${[
        ...missing.map((k) => FIELD_LABELS[k].toLowerCase()),
        ...(consent ? [] : ["check the agreement box"]),
      ].join(" · ")}`;

  // The same button sits under the form on desktop and in the sticky bar on phones.
  const payButton = (hintId: string) => (
    <button
      type="submit"
      form="checkout-form"
      disabled={!canSubmit || status === "creating"}
      aria-describedby={`${hintId} renewal-disclosure`}
      className={cn(
        "inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-xl px-6 text-lg font-bold tracking-tight",
        "bg-brand-amber text-brand-amber-foreground shadow-cta transition-colors hover:bg-brand-amber-hover",
        "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-amber/40",
        "disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:bg-brand-amber"
      )}
    >
      {status === "creating" ? (
        <>
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
          Opening secure payment…
        </>
      ) : (
        <>
          <Lock className="h-5 w-5" aria-hidden />
          Claim {plan.name} — ${plan.firstYear} today
        </>
      )}
    </button>
  );

  const head = (
    <Helmet>
      <title>{`Secure checkout | ${BUSINESS.name}`}</title>
      <meta name="robots" content="noindex, nofollow" />
    </Helmet>
  );

  if (!isCheckoutAvailable()) {
    return (
      <div className="min-h-screen bg-background">
        {head}
        <CheckoutHeader />
        <main className="mx-auto max-w-xl px-5 py-16 text-center">
          <h1 className="font-serif text-3xl font-bold text-brand-navy">This checkout isn't open yet.</h1>
          <p className="mt-4 text-brand-navy-soft">You can claim your plan through our current checkout.</p>
          <a
            href={GHL_CHECKOUT_FALLBACK_URL}
            className="mt-8 inline-flex min-h-[48px] items-center justify-center rounded-xl bg-brand-amber px-7 py-3 font-bold text-brand-amber-foreground shadow-cta hover:bg-brand-amber-hover"
          >
            {BUSINESS.ctaLabelShort}
          </a>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {head}
      <PaymentTestModeBanner />
      <CheckoutHeader />

      {/* Phone: sticky, collapsible order summary */}
      <div className="sticky top-0 z-20 border-b border-border bg-brand-cream lg:hidden">
        <button
          type="button"
          onClick={() => setSummaryOpen((o) => !o)}
          aria-expanded={summaryOpen}
          aria-controls="mobile-summary"
          className="flex min-h-[52px] w-full items-center justify-between gap-3 px-4 text-left"
        >
          <span className="flex items-center gap-1.5 text-sm font-semibold text-brand-navy">
            {summaryOpen ? "Hide" : "Show"} order summary
            <ChevronDown className={cn("h-4 w-4 transition-transform", summaryOpen && "rotate-180")} aria-hidden />
          </span>
          <span className="text-sm text-brand-navy">
            {plan.name} · <span className="font-serif text-lg font-bold">${plan.firstYear}</span> today
          </span>
        </button>
        {summaryOpen && (
          <div id="mobile-summary" className="max-h-[70svh] overflow-y-auto border-t border-border px-4 py-5">
            <SummaryDetails plan={plan} boardPending={fields.boardPending} legacy={legacy} />
          </div>
        )}
      </div>

      <div className="mx-auto grid max-w-6xl lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
        <main className={cn("px-4 py-8 sm:px-8 sm:py-10 lg:pr-12", status !== "payment" && "pb-36 lg:pb-10")}>
          <h1 className="font-serif text-2xl font-bold text-brand-navy sm:text-3xl">Claim your plan</h1>
          <p className="mt-2 text-sm text-brand-navy-soft">
            Build included, live in 14 days. Takes about two minutes.
          </p>

          <form id="checkout-form" onSubmit={handleSubmit} noValidate className="mt-8 space-y-8">
            <Section title="1. Choose your plan" id="plan-heading">
              <fieldset disabled={locked}>
                <legend className="sr-only">Plan</legend>
                <div className="space-y-3">
                  {plansFor(legacy).map((option) => {
                    const selected = option.id === planId;
                    return (
                      <label
                        key={option.id}
                        className={cn(
                          "flex min-h-[64px] cursor-pointer items-center gap-4 rounded-xl border bg-card px-4 py-3 transition-colors",
                          "focus-within:ring-2 focus-within:ring-brand-navy focus-within:ring-offset-2",
                          selected ? "border-brand-navy ring-1 ring-brand-navy" : "border-border hover:border-brand-navy/50",
                          locked && "cursor-not-allowed opacity-70"
                        )}
                      >
                        <input
                          type="radio"
                          name="plan"
                          value={option.id}
                          checked={selected}
                          onChange={() => choosePlan(option.id)}
                          className="h-5 w-5 flex-shrink-0 accent-[hsl(var(--brand-navy))]"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-brand-navy">{option.name}</span>
                            {option.recommended && (
                              <span className="rounded-full bg-brand-navy px-2 py-0.5 text-xs font-semibold text-brand-navy-foreground">
                                Recommended
                              </span>
                            )}
                          </span>
                          <span className="mt-0.5 block text-sm text-brand-navy-soft">{option.target}</span>
                        </span>
                        <span className="flex-shrink-0 text-right">
                          <span className="block font-serif text-lg font-bold text-brand-navy">
                            ${option.firstYear}/mo
                          </span>
                          <span className="block text-sm font-semibold text-brand-navy">
                            then ${option.later}/mo
                          </span>
                          <span className="block text-xs text-brand-navy-soft">from month 13</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </Section>

            <Section title="2. Contact" id="contact-heading">
              <div className="space-y-4">
                {textField("name", { type: "text", autoComplete: "name", maxLength: 120 })}
                {textField("ministryName", { type: "text", autoComplete: "organization", maxLength: 120 })}
                <div className="grid gap-4 sm:grid-cols-2">
                  {textField(
                    "email",
                    { type: "email", inputMode: "email", autoComplete: "email", maxLength: 255 },
                    "Your receipt and build updates go here."
                  )}
                  {textField("phone", { type: "tel", inputMode: "tel", autoComplete: "tel", maxLength: 25 })}
                </div>
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="sms-consent"
                    checked={fields.smsConsent}
                    onCheckedChange={(v) => setField("smsConsent", v === true)}
                    disabled={locked}
                    className="mt-0.5 h-5 w-5"
                  />
                  <Label htmlFor="sms-consent" className="cursor-pointer text-sm font-normal leading-relaxed text-brand-navy-soft">
                    <span className="font-semibold text-brand-navy">Optional.</span> {SMS_CONSENT_TEXT}
                  </Label>
                </div>
              </div>
            </Section>

            <Section title="3. Board approval" id="board-heading">
              <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-4 py-3">
                <Label htmlFor="board-pending" className="cursor-pointer text-base font-semibold text-brand-navy">
                  Board approval pending
                  <span className="mt-0.5 block text-sm font-normal text-brand-navy-soft">
                    Turn on if your board still needs to vote.
                  </span>
                </Label>
                <Switch
                  id="board-pending"
                  checked={fields.boardPending}
                  onCheckedChange={toggleBoard}
                  disabled={locked}
                />
              </div>

              {fields.boardPending && (
                <div className="mt-4 space-y-4 rounded-xl border border-border bg-brand-cream/60 p-4">
                  {textField(
                    "boardVoteDate",
                    { type: "date", min: minVote, max: maxVote, autoComplete: "off" },
                    "Must be 7 to 45 days from today."
                  )}
                  <div className="grid gap-4 sm:grid-cols-2">
                    {textField("boardContactName", { type: "text", autoComplete: "off", maxLength: 120 })}
                    {textField("boardContactEmail", {
                      type: "email",
                      inputMode: "email",
                      autoComplete: "off",
                      maxLength: 255,
                    })}
                  </div>
                  <p className="text-sm font-medium leading-relaxed text-brand-navy" data-testid="board-terms">
                    {BOARD_REFUND_TERMS}
                  </p>
                </div>
              )}
            </Section>

            <Section title="4. Review and pay" id="pay-heading">
              <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-4">
                <Checkbox
                  id="consent"
                  checked={consent}
                  onCheckedChange={(v) => setConsent(v === true)}
                  disabled={locked}
                  aria-required="true"
                  className="mt-0.5 h-5 w-5"
                />
                <Label htmlFor="consent" className="cursor-pointer text-sm font-normal leading-relaxed text-brand-navy">
                  {consentText(plan, fields.boardPending, legacy)}
                </Label>
              </div>

              {serverError && (
                <p
                  role="alert"
                  className="mt-4 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
                >
                  {serverError} Nothing was charged and your details are still here.
                </p>
              )}

              {status !== "payment" && (
                <div className="mt-5 hidden lg:block">
                  {payButton("pay-requirements")}
                  <p id="pay-requirements" aria-live="polite" className="mt-2 text-center text-sm text-brand-navy-soft">
                    {payHint}
                  </p>
                </div>
              )}

              <p id="renewal-disclosure" className="mt-4 text-sm leading-relaxed text-brand-navy" data-testid="renewal-disclosure">
                {renewalDisclosure(plan)}
              </p>

              {status === "payment" && clientSecret && (
                <div className="mt-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3
                      ref={paymentRef}
                      tabIndex={-1}
                      className="scroll-mt-20 font-serif text-lg font-bold text-brand-navy focus:outline-none"
                    >
                      Payment — ${plan.firstYear} today
                    </h3>
                    <button
                      type="button"
                      onClick={editDetails}
                      className="min-h-[44px] text-sm font-semibold text-brand-navy underline underline-offset-4"
                    >
                      Edit plan or details
                    </button>
                  </div>
                  <p className="mt-1 text-sm text-brand-navy-soft">
                    All transactions are secure and encrypted. Card details never touch our servers.
                  </p>
                  <div className="mt-4 overflow-hidden rounded-xl border border-border bg-white" data-testid="payment-form">
                    <StripeEmbeddedCheckout clientSecret={clientSecret} />
                  </div>
                </div>
              )}

              {status !== "payment" && (
                <p className="mt-3 flex items-start gap-2 text-sm text-brand-navy-soft">
                  <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden />
                  All transactions are secure and encrypted. Card details never touch our servers.
                </p>
              )}

              <GuaranteeBox boardPending={fields.boardPending} className="mt-6 lg:hidden" />

              <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-border pt-5 text-xs font-medium text-brand-navy-soft">
                {[
                  "Secure Stripe checkout",
                  "Build included, no build fee",
                  "Live in 14 days",
                  "Cancel anytime",
                  ...(fields.boardPending ? ["Board-approval full-refund terms"] : []),
                ].map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-brand-navy" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-brand-navy-soft">
                Questions?{" "}
                <a href="mailto:tim@hlpr.io" className="font-semibold text-brand-navy underline underline-offset-2">
                  tim@hlpr.io
                </a>{" "}
                /{" "}
                <a href="tel:+13025508521" className="font-semibold text-brand-navy underline underline-offset-2">
                  302-550-8521
                </a>
              </p>
            </Section>
          </form>
        </main>

        {/* Phone: sticky continue/pay bar */}
        {status !== "payment" && (
          <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden">
            {payButton("pay-requirements-mobile")}
            <p id="pay-requirements-mobile" aria-live="polite" className="mt-1.5 text-center text-xs text-brand-navy-soft">
              {payHint}
            </p>
          </div>
        )}

        {/* Desktop: sticky order summary */}
        <aside
          aria-label="Order summary"
          className="hidden border-l border-border bg-brand-cream lg:block"
        >
          <div className="sticky top-0 px-10 py-10">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-brand-navy-soft">Order summary</h2>
            <div className="mt-4">
              <SummaryDetails plan={plan} boardPending={fields.boardPending} legacy={legacy} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Checkout;
