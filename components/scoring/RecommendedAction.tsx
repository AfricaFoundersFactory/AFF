export function RecommendedAction({
  label,
  action,
  resource,
}: {
  label: string;
  action: string;
  resource: string;
}) {
  return (
    <div>
      <div className="mb-2 text-[13px] font-semibold text-aff-muted">
        {label}
      </div>
      <p className="mb-5 text-[16px] leading-relaxed text-aff-text sm:text-[16px]">{action}</p>
      <div className="text-[14px] font-semibold text-aff-accent">→ {resource}</div>
    </div>
  );
}
