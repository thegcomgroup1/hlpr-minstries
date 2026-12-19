import { useMemo } from "react";
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
import { getStripe } from "@/lib/stripe";

/** Stripe's own secure payment form. Card details go straight to Stripe. */
export function StripeEmbeddedCheckout({ clientSecret }: { clientSecret: string }) {
  const options = useMemo(
    () => ({ fetchClientSecret: () => Promise.resolve(clientSecret) }),
    [clientSecret]
  );

  return (
    <EmbeddedCheckoutProvider key={clientSecret} stripe={getStripe()} options={options}>
      <EmbeddedCheckout />
    </EmbeddedCheckoutProvider>
  );
}
