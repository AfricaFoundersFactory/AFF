import { cn } from "@/lib/utils";

export function MetricCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-aff-line bg-aff-bg p-4">
      <div className="hyphens-auto text-[13px] font-semibold text-aff-muted [overflow-wrap:anywhere]">
        {label}
      </div>
      <div
        className={cn(
          "mt-1 font-heading font-semibold text-aff-title [overflow-wrap:anywhere]",
          value.length > 14 ? "text-[16px] leading-snug" : "text-2xl",
        )}
      >
        {value}
      </div>
      {hint ? <div className="mt-1 text-[13.5px] text-aff-muted">{hint}</div> : null}
    </div>
  );
}
