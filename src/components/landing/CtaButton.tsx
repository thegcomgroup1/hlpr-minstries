import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { PREVIEW_LINK } from "@/lib/content";

interface CtaButtonProps {
  href: string;
  label: string;
  size?: "md" | "lg" | "xl";
  className?: string;
  ariaLabel?: string;
}

/**
 * The single primary CTA used across the site.
 * Amber accent is reserved for this button only — never used elsewhere as color emphasis.
 */
export const CtaButton = ({
  href,
  label,
  size = "lg",
  className,
  ariaLabel,
}: CtaButtonProps) => {
  const sizes = {
    md: "px-6 py-3 text-base",
    lg: "px-7 py-4 text-base sm:text-lg",
    xl: "px-8 py-5 text-lg sm:text-xl",
  };

  const handleClick = () => {
    try {
      window.fbq?.("track", "Lead");
      window.gtag?.("event", "generate_lead", {
        value: 0,
        currency: "USD",
        transport_type: "beacon",
      });
    } catch (err) {
      console.warn("Tracking error (non-blocking):", err);
    }
    // intentionally NOT calling preventDefault — let the <a> navigate
  };

  // On-site links (like the checkout section) stay in the same tab.
  const external = /^https?:\/\//.test(href);

  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      onClick={handleClick}
      aria-label={ariaLabel ?? label}
      className={cn(
        "group inline-flex items-center justify-center gap-2 rounded-xl font-bold tracking-tight",
        "bg-brand-amber text-brand-amber-foreground shadow-cta",
        "transition-all duration-200 ease-out",
        "hover:bg-brand-amber-hover hover:scale-[1.02] hover:shadow-elevated",
        "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-amber/40",
        "min-h-[44px]",
        sizes[size],
        className
      )}
    >
      <span>{label}</span>
      <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" aria-hidden />
    </a>
  );
};

interface SecondaryCtaButtonProps extends CtaButtonProps {
  onDark?: boolean;
}

/**
 * Secondary outline button for claim/checkout actions alongside the primary booking CTA.
 */
export const SecondaryCtaButton = ({
  href,
  label,
  size = "lg",
  className,
  ariaLabel,
  onDark = false,
}: SecondaryCtaButtonProps) => {
  const sizes = {
    md: "px-5 py-3 text-sm sm:text-base",
    lg: "px-6 py-4 text-base sm:text-lg",
    xl: "px-7 py-5 text-lg sm:text-xl",
  };

  const handleClick = () => {
    try {
      window.fbq?.("track", "Lead");
      window.gtag?.("event", "generate_lead", {
        value: 0,
        currency: "USD",
        transport_type: "beacon",
      });
    } catch (err) {
      console.warn("Tracking error (non-blocking):", err);
    }
  };

  const external = /^https?:\/\//.test(href);

  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      onClick={handleClick}
      aria-label={ariaLabel ?? label}
      className={cn(
        "group inline-flex items-center justify-center gap-2 rounded-xl border-2 font-bold tracking-tight",
        "transition-all duration-200 ease-out min-h-[44px]",
        onDark
          ? "border-brand-cream/70 text-brand-cream hover:bg-brand-cream hover:text-brand-navy focus-visible:ring-brand-cream/40"
          : "border-brand-navy text-brand-navy hover:bg-brand-navy hover:text-brand-navy-foreground focus-visible:ring-brand-navy/30",
        "focus-visible:outline-none focus-visible:ring-4",
        sizes[size],
        className
      )}
    >
      <span>{label}</span>
      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
    </a>
  );
};

/** The secondary preview hook shown beside claim buttons. Never a primary action. */
export const PreviewLink = ({
  onDark = false,
  className,
}: {
  onDark?: boolean;
  className?: string;
}) => (
  <a
    href={PREVIEW_LINK.href}
    className={cn(
      "text-sm font-semibold underline underline-offset-4 transition-colors",
      onDark
        ? "text-brand-cream hover:text-white"
        : "text-brand-navy hover:text-brand-blue",
      className
    )}
  >
    {PREVIEW_LINK.label}
  </a>
);
