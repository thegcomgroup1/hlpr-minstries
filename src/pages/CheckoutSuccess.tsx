import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { CheckoutHeader } from "@/components/checkout/CheckoutHeader";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";
import { BUSINESS } from "@/lib/content";
import { getStripeEnvironment, isTestCheckoutAvailable } from "@/lib/stripe";
import { CHECKOUT_STORAGE_KEY } from "./Checkout";

interface VerifiedCheckout {
  paid: boolean;
  legacy: boolean;
  priceDropDate: string | null;
  status: string | null;
  plan: string | null;
  planName: string | null;
  laterPrice: number | null;
  amountTotal: number | null;
  currency: string | null;
  ministryName: string | null;
  email: string | null;
  boardPending: boolean;
  boardVoteDate: string | null;
  testMode: boolean;
}

const money = (cents: number | null, currency: string | null) =>
  cents == null
    ? ""
    : new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: (currency ?? "usd").toUpperCase(),
        minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
      }).format(cents / 100);

const CheckoutSuccess = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const available = isTestCheckoutAvailable();

  // The payment is confirmed with the payment system on the server.
  // Landing on this page proves nothing by itself, and asking again on a
  // refresh or a second visit is safe: it only reads the result.
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["verify-checkout", sessionId],
    enabled: !!sessionId && available,
    retry: 1,
    queryFn: async (): Promise<VerifiedCheckout> => {
      const { data, error } = await supabase.functions.invoke("verify-checkout", {
        body: { sessionId, environment: getStripeEnvironment() },
      });
      if (error || !data) throw new Error("Could not confirm payment");
      return data as VerifiedCheckout;
    },
  });

  useEffect(() => {
    if (data?.paid) {
      try {
        window.sessionStorage.removeItem(CHECKOUT_STORAGE_KEY);
      } catch {
        /* nothing to clear */
      }
    }
  }, [data?.paid]);

  const backToCheckout = `/checkout${data?.plan ? `?plan=${data.plan}${data.legacy ? "&legacy=1" : ""}` : ""}`;

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{`Order confirmation | ${BUSINESS.name}`}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <PaymentTestModeBanner />
      <CheckoutHeader />

      <main className="mx-auto max-w-2xl px-5 py-12 sm:py-16">
        {!sessionId || !available ? (
          <div className="text-center">
            <h1 className="font-serif text-3xl font-bold text-brand-navy">No order to show here.</h1>
            <p className="mt-3 text-brand-navy-soft">
              This page only appears after a completed checkout.
            </p>
            <Link to="/pricing" className="mt-6 inline-block font-semibold text-brand-navy underline underline-offset-4">
              See plans and pricing
            </Link>
          </div>
        ) : isLoading ? (
          <div className="flex flex-col items-center gap-4 py-16 text-center" role="status">
            <Loader2 className="h-8 w-8 animate-spin text-brand-navy" aria-hidden />
            <p className="text-brand-navy">Confirming your payment…</p>
          </div>
        ) : isError || !data ? (
          <div className="text-center">
            <h1 className="font-serif text-3xl font-bold text-brand-navy">We couldn't confirm this payment.</h1>
            <p className="mt-3 text-brand-navy-soft">
              If you were charged, your order is safe. Email tim@hlpr.io or call 302-550-8521 and we'll sort it out.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-6 min-h-[44px] font-semibold text-brand-navy underline underline-offset-4"
            >
              Check again
            </button>
          </div>
        ) : !data.paid ? (
          <div className="text-center">
            <h1 className="font-serif text-3xl font-bold text-brand-navy">Your payment didn't go through.</h1>
            <p className="mt-3 text-brand-navy-soft">
              Nothing was charged. Your details are saved, so you can pick up where you left off.
            </p>
            <Link
              to={backToCheckout}
              className="mt-8 inline-flex min-h-[48px] items-center justify-center rounded-xl bg-brand-amber px-7 py-3 font-bold text-brand-amber-foreground shadow-cta hover:bg-brand-amber-hover"
            >
              Return to checkout
            </Link>
          </div>
        ) : (
          <div>
            <CheckCircle2 className="h-12 w-12 text-brand-navy" aria-hidden />
            <h1 className="mt-4 font-serif text-3xl font-bold text-brand-navy sm:text-4xl">
              Thank you{data.ministryName ? `, ${data.ministryName}` : ""}. Your plan is claimed.
            </h1>
            <p className="mt-3 text-lg text-brand-navy-soft">
              {data.testMode ? "Test payment confirmed — no real charge was made." : "Payment confirmed."}
            </p>

            <dl className="mt-8 divide-y divide-border rounded-xl border border-border bg-card text-sm">
              <div className="flex justify-between gap-4 px-5 py-4">
                <dt className="text-brand-navy-soft">Plan</dt>
                <dd className="text-right font-semibold text-brand-navy">
                  HLPR {data.planName}
                  {data.legacy && <span className="block text-xs font-medium text-brand-navy-soft">Legacy quoted pricing</span>}
                </dd>
              </div>
              <div className="flex justify-between gap-4 px-5 py-4">
                <dt className="text-brand-navy-soft">Paid today</dt>
                <dd className="font-semibold text-brand-navy" data-testid="paid-amount">
                  {money(data.amountTotal, data.currency)}
                </dd>
              </div>
              <div className="flex justify-between gap-4 px-5 py-4">
                <dt className="text-brand-navy-soft">Renewal</dt>
                <dd className="max-w-[60%] text-right text-brand-navy">
                  Same amount monthly for the first 12 months. From month 13
                  {data.priceDropDate
                    ? ` (${new Date(data.priceDropDate).toLocaleDateString("en-US", { dateStyle: "long" })})`
                    : ""}
                  , your price automatically drops to ${data.laterPrice}/mo. Cancel anytime.
                </dd>
              </div>
              {data.boardPending && (
                <div className="flex justify-between gap-4 px-5 py-4">
                  <dt className="text-brand-navy-soft">Board vote date</dt>
                  <dd className="max-w-[60%] text-right text-brand-navy">
                    {data.boardVoteDate}. If the board votes no on or before that date, HLPR cancels and refunds in
                    full all amounts paid under this checkout.
                  </dd>
                </div>
              )}
            </dl>

            <h2 className="mt-10 font-serif text-xl font-bold text-brand-navy">What happens next</h2>
            <ol className="mt-4 space-y-3 text-brand-navy">
              <li>
                <span className="font-semibold">1. Watch your email.</span>{" "}
                {data.email ? `We'll write to ${data.email} ` : "We'll email you "}
                with your receipt and a short welcome note.
              </li>
              <li>
                <span className="font-semibold">2. HLPR starts building.</span> You'll see a preview during the build
                and can give feedback.
              </li>
              <li>
                <span className="font-semibold">3. Live in 14 days.</span> Then we manage the site for you.
              </li>
            </ol>
            <p className="mt-8 text-sm text-brand-navy-soft">
              Questions? tim@hlpr.io / 302-550-8521
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default CheckoutSuccess;
