/**
 * The house monogram: an É standing in the arched doorway of the first atelier.
 * Drawn from simple bars so it can be animated stroke by stroke.
 */
export function Monogram({ className = '', title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 64 80" fill="none" className={className} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} focusable="false">
      {title ? <title>{title}</title> : null}
      <path className="mono-arch" d="M4 79V32C4 15.4 16.5 3 32 3s28 12.4 28 29v47" stroke="currentColor" strokeWidth="1.2" pathLength={1} />
      <g className="mono-letter" fill="currentColor">
        <rect className="mono-bar" x="23.5" y="30" width="3.2" height="30" />
        <rect className="mono-bar" x="23.5" y="30" width="18" height="2.6" />
        <rect className="mono-bar" x="23.5" y="43.7" width="13.5" height="2.6" />
        <rect className="mono-bar" x="23.5" y="57.4" width="18" height="2.6" />
        <path className="mono-bar" d="M30.5 25.6l7.4-5.6 1.7 2.3-7.8 4.8z" />
      </g>
    </svg>
  );
}

/** The wordmark, set in the house Didone. */
export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`serif inline-block whitespace-nowrap uppercase leading-none tracking-[0.2em] ${className}`}>
      Maison <span className="tracking-[0.2em]">Élan</span>
    </span>
  );
}
