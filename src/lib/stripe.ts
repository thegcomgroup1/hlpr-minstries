import { loadStripe, Stripe } from "@stripe/stripe-js";

// Declared locally (duplicated with the server utility) so this client
// module has no cross-tree imports.
type StripeEnv = "sandbox" | "live";

const clientToken = import.meta.env.VITE_PAYMENTS_CLIENT_TOKEN as string | undefined;

// Derive environment from the token PREFIX, not its mere presence.
// Missing/unknown → null; never silently route to 'live'.
export function environmentForToken(token: string | undefined): StripeEnv | null {
  if (token?.startsWith("pk_test_")) return "sandbox";
  if (token?.startsWith("pk_live_")) return "live";
  return null;
}

function paymentsEnvironment(): StripeEnv {
  const env = environmentForToken(clientToken);
  if (env) return env;
  throw new Error(
    "Stripe payments are not configured for this build. " +
      "Complete Stripe go-live in your Lovable project to enable production checkout."
  );
}

let stripePromise: Promise<Stripe | null> | null = null;

export function getStripe(): Promise<Stripe | null> {
  if (!stripePromise) {
    paymentsEnvironment();
    stripePromise = loadStripe(clientToken as string);
  }
  return stripePromise;
}

export function getStripeEnvironment(): StripeEnv {
  return paymentsEnvironment();
}

/**
 * The on-site checkout is open wherever the build carries a payment token:
 * test payments in the preview, real payments on the published site.
 * Without a token it stays closed and visitors are pointed to the fallback
 * checkout instead.
 */
export function isCheckoutAvailable(): boolean {
  return environmentForToken(clientToken) !== null;
}
