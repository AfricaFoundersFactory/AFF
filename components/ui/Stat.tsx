import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

/** Big editorial serif numeral — AFF Score, pricing, key metrics. */
export function Stat({
  value,
  suffix,
  label,
  size = "md",
  className,
}: {
  value: ReactNode;
  suffix?: ReactNode;
  label?: ReactNode;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizeClasses = {
    sm: "text-4xl sm:text-5xl",
    md: "text-5xl sm:text-6xl",
    lg: "text-6xl sm:text-7xl",
  }[size];

  return (
    <div className={cn("flex flex-col", className)}>
      <div className="flex items-baseline gap-1.5">
        <span className={cn("font-serif leading-none text-aff-text", sizeClasses)}>{value}</span>
        {suffix ? <span className="font-serif text-xl text-aff-muted">{suffix}</span> : null}
      </div>
      {label ? (
        <span className="mt-2 text-[13px] font-semibold tracking-[0.02em] text-aff-muted">
          {label}
        </span>
      ) : null}
    </div>
  );
}
