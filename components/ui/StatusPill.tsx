import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type Tone = "neutral" | "accent" | "info" | "highlight";

const toneClasses: Record<Tone, string> = {
  neutral: "bg-aff-bg3/60 text-aff-muted",
  accent: "bg-aff-accent-soft text-aff-accent-ink",
  info: "bg-aff-cyan/10 text-aff-cyan",
  highlight: "bg-aff-orange/12 text-aff-orange-text",
};

/**
 * Qualitative status pill — e.g. Momentum levels (En pause / Démarrage /
 * Régulière / Forte). Deliberately never a numeric score or points value.
 */
export function StatusPill({
  tone = "neutral",
  children,
  className,
}: {
  tone?: Tone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[var(--radius-aff-pill)] px-3.5 py-1.5 text-[12.5px] font-semibold",
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export type MomentumLevel = "paused" | "starting" | "steady" | "strong";

const momentumTone: Record<MomentumLevel, Tone> = {
  paused: "neutral",
  starting: "info",
  steady: "accent",
  strong: "highlight",
};

/**
 * Momentum is qualitative by design (mission doctrine): no /100 score, no
 * points, no leaderboard. Label text (e.g. "En pause", "3 actions concrètes
 * réalisées cette semaine") is supplied by the caller via i18n.
 */
export function MomentumPill({
  level,
  children,
  className,
}: {
  level: MomentumLevel;
  children: ReactNode;
  className?: string;
}) {
  return (
    <StatusPill tone={momentumTone[level]} className={className}>
      {children}
    </StatusPill>
  );
}
