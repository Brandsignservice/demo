/** The Monvex mark: an M drawn as a rising line, like a balance finding its way up. */
export function Mark({ className = 'h-8 w-8', tile = 'var(--color-volt)', line = 'var(--color-night)' }: { className?: string; tile?: string; line?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="9" fill={tile} />
      <path d="M8 22.500V10.500l8 8 8-8v12" fill="none" stroke={line} strokeWidth="3.200" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ className = '', compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Mark />
      {!compact && <span className="font-[family-name:var(--font-display)] text-[1.3rem] font-semibold tracking-[-0.03em]">monvex</span>}
    </span>
  );
}
