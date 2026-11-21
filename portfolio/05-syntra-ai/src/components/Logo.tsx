/** The SYNTRA mark: one continuous signal between two nodes. */
export function Mark({ className = '', animated = false }: { className?: string; animated?: boolean }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="syntra-mark" x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
          <stop stopColor="#b49bff" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      <path
        className={animated ? 'mark-path' : undefined}
        d="M35 13.5a11 11 0 0 0-11-5.5c-6.5 0-11 3.7-11 9 0 5.3 4.5 7.3 11 8.2s11 2.9 11 8.3c0 5.2-4.5 8.5-11 8.5a11 11 0 0 1-11-5.5"
        stroke="url(#syntra-mark)"
        strokeWidth="3.6"
        strokeLinecap="round"
        pathLength={1}
      />
      <circle className={animated ? 'mark-node' : undefined} cx="35" cy="13.5" r="3.4" fill="#22d3ee" />
      <circle className={animated ? 'mark-node' : undefined} cx="13" cy="36.5" r="3.4" fill="#b49bff" />
    </svg>
  );
}

export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Mark className="size-7" />
      <span className="flex items-baseline gap-1.5">
        <span className="font-[family-name:var(--font-display)] text-[1.02rem] font-semibold tracking-[0.2em]">SYNTRA</span>
        <span className="mono rounded-[4px] bg-violet/20 px-1 py-px text-[0.6rem] font-semibold tracking-[0.1em] text-violet-hi">AI</span>
      </span>
    </span>
  );
}
