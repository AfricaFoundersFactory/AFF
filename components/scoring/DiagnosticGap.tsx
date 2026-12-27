export function DiagnosticGap({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-5">
      <div className="mb-2 text-[13px] font-semibold text-aff-muted">
        {label}
      </div>
      <p className="text-[16px] leading-relaxed text-aff-text sm:text-[16px]">{children}</p>
    </div>
  );
}
