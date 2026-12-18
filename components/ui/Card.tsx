import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

/** Standard elevated surface: white card over the warm-white page bg. */
export function Card({
  children,
  className,
  padding = "md",
}: {
  children: ReactNode;
  className?: string;
  padding?: "sm" | "md" | "lg" | "none";
}) {
  const paddingClasses = {
    none: "",
    sm: "p-5",
    md: "p-6 sm:p-8",
    lg: "p-8 sm:p-10",
  }[padding];

  return (
    <div
      className={cn(
        "rounded-[var(--radius-aff-lg)] border border-aff-line bg-aff-bg2 shadow-[var(--shadow-aff-card)]",
        paddingClasses,
        className,
      )}
    >
      {children}
    </div>
  );
}
