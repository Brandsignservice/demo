import type { ReactNode } from 'react';

/** A slow, endless line of type. Decorative: the same words are available to screen readers once. */
export function Marquee({ children, label, duration = 46, className = '' }: { children: ReactNode; label: string; duration?: number; className?: string }) {
  const row = (
    <span className="flex shrink-0 items-center" aria-hidden="true">
      {children}
      {children}
    </span>
  );
  return (
    <div className={`overflow-hidden ${className}`}>
      <p className="sr-only">{label}</p>
      <div className="flex w-max motion-reduce:[animation-play-state:paused]" style={{ animation: `marquee ${duration}s linear infinite` }}>
        {row}
        {row}
      </div>
    </div>
  );
}
