import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/Button";
import type { ReactNode } from "react";

export function PricingCard({
  eyebrow,
  title,
  price,
  priceSuffix,
  description,
  features,
  ctaLabel,
  ctaHref,
  featured,
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  price: ReactNode;
  priceSuffix?: ReactNode;
  description?: ReactNode;
  features?: ReactNode[];
  ctaLabel: string;
  ctaHref: string;
  featured?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-full flex-col rounded-[var(--radius-aff-lg)] border p-7 sm:p-8",
        featured
          ? "border-aff-violet bg-aff-bg2 shadow-[var(--shadow-aff-raised)]"
          : "border-aff-line bg-aff-bg2 shadow-[var(--shadow-aff-card)]",
        className,
      )}
    >
      {eyebrow ? (
        <div className="mb-3 text-[11.5px] font-semibold tracking-[0.1em] text-aff-accent uppercase">
          {eyebrow}
        </div>
      ) : null}
      <h3 className="font-heading text-xl font-semibold text-aff-text">{title}</h3>
      {description ? <p className="mt-2 text-sm leading-relaxed text-aff-muted">{description}</p> : null}

      <div className="mt-6 flex items-baseline gap-1.5">
        <span className="font-serif text-4xl text-aff-text">{price}</span>
        {priceSuffix ? <span className="text-sm text-aff-muted">{priceSuffix}</span> : null}
      </div>

      {features && features.length > 0 ? (
        <ul className="mt-6 flex flex-1 flex-col gap-3 text-sm text-aff-text">
          {features.map((feature, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span
                aria-hidden
                className="mt-[7px] h-1.5 w-1.5 flex-shrink-0 rounded-full bg-aff-violet"
              />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex-1" />
      )}

      <ButtonLink href={ctaHref} variant={featured ? "primary" : "secondary"} className="mt-8" block>
        {ctaLabel}
      </ButtonLink>
    </div>
  );
}
