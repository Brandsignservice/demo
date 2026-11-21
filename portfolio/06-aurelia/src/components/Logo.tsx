import { useId } from 'react';

/** The Aurelia mark: a sun setting into two lines of water. With `rise`, the sun comes up once. */
export function Mark({ className = 'h-7 w-7', sun = 'var(--color-sunset)', rise = false }: { className?: string; sun?: string; rise?: boolean }) {
  const id = useId();
  return (
    <svg viewBox="0 0 40 40" className={`mark ${className}`} fill="none" aria-hidden>
      <clipPath id={id}>
        <rect x="0" y="0" width="40" height="22" />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <path className={`mark-sun ${rise ? 'mark-rise' : ''}`} d="M8 22a12 12 0 0 1 24 0z" fill={sun} />
      </g>
      <path className="mark-wave" d="M3 27.500c3.400-2.600 6.800-2.600 10.200 0s6.800 2.600 10.200 0 6.800-2.600 10.200 0c1.200.900 2.300 1.500 3.400 1.800" stroke="currentColor" strokeWidth="1.700" strokeLinecap="round" />
      <path className="mark-wave mark-wave-2" d="M8 33.500c2.700-2 5.300-2 8 0s5.300 2 8 0 5.300-2 8 0" stroke="currentColor" strokeWidth="1.700" strokeLinecap="round" opacity=".55" />
    </svg>
  );
}

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`serif text-[1.35rem] leading-none tracking-[0.3em] uppercase ${className}`} style={{ fontWeight: 420 }}>
      Aurelia
    </span>
  );
}

export function Logo({ className = '', rise = false }: { className?: string; rise?: boolean }) {
  return (
    <span className={`logo inline-flex items-center gap-2.5 ${className}`}>
      <Mark rise={rise} />
      <Wordmark />
    </span>
  );
}
