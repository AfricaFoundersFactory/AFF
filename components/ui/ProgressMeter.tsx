import { cn } from "@/lib/utils";

/** Thin, calm progress bar. Used for roadmap/plan completion, not for score. */
export function ProgressMeter({
  value,
  max = 100,
  label,
  className,
}: {
  value: number;
  max?: number;
  label?: string;
  className?: string;
}) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className={cn("w-full", className)}>
      {label ? (
        <div className="mb-2 flex items-center justify-between text-[12.5px] font-semibold text-aff-muted">
          <span>{label}</span>
          <span className="text-aff-text">{Math.round(pct)}%</span>
        </div>
      ) : null}
      <div
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-1.5 w-full overflow-hidden rounded-[var(--radius-aff-pill)] bg-aff-line"
      >
        <div
          className="h-full rounded-[var(--radius-aff-pill)] bg-aff-violet transition-[width] duration-200"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
