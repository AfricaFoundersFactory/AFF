import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "secondaryOnDark";

/*
 * NOTE: these are the only variants Button knows about on purpose. Tailwind
 * v4 generates utility classes on demand, in scan order — NOT in the order
 * they appear in a className string — so when two conflicting utilities
 * (e.g. text-aff-text and text-aff-dark-fg) both target `color`, whichever
 * happens first in the generated stylesheet wins, regardless of which one
 * is "last" in the JSX. Overriding a variant's text/border color via an
 * extra className on the call site is NOT reliable (this is exactly how a
 * "Parler à un mentor" button went invisible on a dark panel before this
 * comment existed). Add a real variant here instead.
 */
const variantClasses: Record<Variant, string> = {
  // Bold violet fill; a dedicated --aff-cta-fg (white) keeps text AA-safe
  // regardless of what --aff-text resolves to on the page's light surface.
  primary: "bg-aff-cta-bg text-aff-cta-fg hover:bg-aff-cta-bg-hover",
  secondary:
    "bg-transparent text-aff-text border border-aff-line hover:border-aff-accent hover:text-aff-accent",
  ghost: "bg-transparent text-aff-muted hover:text-aff-text",
  // Outline button meant to sit on a dark ("noir profond") panel.
  secondaryOnDark:
    "bg-transparent text-aff-dark-fg border border-aff-dark-line hover:border-aff-periwinkle hover:text-aff-periwinkle",
};

const baseClasses =
  "inline-flex items-center justify-center gap-2 rounded-[var(--radius-aff-sm)] font-body text-[14.5px] font-semibold transition-colors duration-200 px-6 py-3.5 disabled:opacity-45 disabled:pointer-events-none";

export function buttonClasses({
  variant = "primary",
  block,
  className,
}: {
  variant?: Variant;
  block?: boolean;
  className?: string;
}) {
  return cn(baseClasses, variantClasses[variant], block && "w-full", className);
}

export function Button({
  variant = "primary",
  block,
  className,
  children,
  ...rest
}: {
  variant?: Variant;
  block?: boolean;
  className?: string;
  children: ReactNode;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={buttonClasses({ variant, block, className })} {...rest}>
      {children}
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  block,
  external,
  className,
  children,
}: {
  href: string;
  variant?: Variant;
  block?: boolean;
  external?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const classes = buttonClasses({ variant, block, className });

  if (external) {
    return (
      <a href={href} className={classes} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}
