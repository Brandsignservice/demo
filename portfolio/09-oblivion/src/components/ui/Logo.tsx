/**
 * The Oblivion mark: an eclipse ring struck through by a blade. With `draw`, the ring traces itself
 * and the blade lands a beat later.
 */
export function Mark({ className = 'h-9 w-9', draw = false, ring = 'var(--color-volt)', blade = 'var(--color-acid)' }: { className?: string; draw?: boolean; ring?: string; blade?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden fill="none">
      <circle cx="24" cy="24" r="15" stroke={ring} strokeWidth="6" pathLength={1} style={draw ? { strokeDasharray: 1, strokeDashoffset: 1, animation: 'mark-ring 0.9s var(--ease-power) 0.15s forwards' } : undefined} />
      <path d="M37 5 11 43" stroke="var(--color-void)" strokeWidth="9" />
      <path d="M36 7 12 41" stroke={blade} strokeWidth="3.2" strokeLinecap="square" pathLength={1} style={draw ? { strokeDasharray: 1, strokeDashoffset: 1, animation: 'mark-ring 0.35s var(--ease-snap) 0.95s forwards' } : undefined} />
      <style>{'@keyframes mark-ring{to{stroke-dashoffset:0}}'}</style>
    </svg>
  );
}

export function Wordmark({ className = '' }: { className?: string }) {
  return <span className={`font-[family-name:var(--font-display)] font-extrabold uppercase leading-none tracking-[0.2em] [font-stretch:112%] ${className}`}>Oblivion</span>;
}

export function Logo({ className = '', draw = false, compact = false }: { className?: string; draw?: boolean; compact?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Mark draw={draw} />
      {!compact && <Wordmark className="text-[1.05rem]" />}
    </span>
  );
}
