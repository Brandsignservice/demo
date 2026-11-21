/** The Vitalora mark: a V whose stroke carries on as a heartbeat. With `draw`, the line traces itself once. */
export function Mark({ className = 'h-9 w-9', draw = false, tile = 'var(--color-deep)', line = 'var(--color-mint)' }: { className?: string; draw?: boolean; tile?: string; line?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <rect width="40" height="40" rx="13" fill={tile} />
      <path
        d="M8.500 14l7 14 4.500-9 2.500 5 2.500-10 2.500 5h4"
        fill="none"
        stroke={line}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        style={draw ? { strokeDasharray: 1, strokeDashoffset: 1, animation: 'dash 1.6s var(--ease-calm) 0.3s forwards' } : undefined}
      />
    </svg>
  );
}

export function Logo({ className = '', draw = false, compact = false, light = false }: { className?: string; draw?: boolean; compact?: boolean; light?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Mark draw={draw} tile={light ? 'var(--color-mint)' : undefined} line={light ? 'var(--color-deep)' : undefined} />
      {!compact && <span className="font-[family-name:var(--font-display)] text-[1.4rem] font-bold tracking-[-0.03em]">vitalora</span>}
    </span>
  );
}
