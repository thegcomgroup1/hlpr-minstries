import { ArrowLeft, Lock } from "lucide-react";
import { Link } from "react-router-dom";
import { BUSINESS } from "@/lib/content";
import hlprLogo from "@/assets/hlpr-logo.png";

/** Slim checkout header: logo, "Secure checkout", and a way back. Nothing else. */
export const CheckoutHeader = () => (
  <header className="border-b border-border bg-background">
    <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-8">
      <Link to="/" className="flex shrink-0 items-center" aria-label={`${BUSINESS.name} home`}>
        <img src={hlprLogo} alt="HLPR" className="h-7 w-auto select-none sm:h-8" draggable={false} />
      </Link>
      <p className="flex items-center gap-1.5 text-sm font-semibold text-brand-navy">
        <Lock className="h-4 w-4" aria-hidden />
        Secure checkout
      </p>
      <Link
        to="/pricing"
        aria-label="Back to pricing"
        className="flex min-h-[44px] items-center gap-1 text-sm font-semibold text-brand-navy underline-offset-4 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        <span className="hidden sm:inline">Back to pricing</span>
        <span className="sm:hidden">Pricing</span>
      </Link>
    </div>
  </header>
);
