// A hand-drawn SVG sparkline. Kept apart from Charts.tsx so the landing page does not load the chart library for it.
import { useState } from 'react';

export function Sparkline({ series, className = '', stroke = 'currentColor', fill = true }: { series: number[]; className?: string; stroke?: string; fill?: boolean }) {
  const [id] = useState(() => `spark-${Math.random().toString(36).slice(2, 8)}`);
  if (series.length < 2) return null;
  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = max - min || 1;
  const pts = series.map((v, i) => [(i / (series.length - 1)) * 100, 36 - ((v - min) / span) * 30 - 3]);
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ');
  return (
    <svg viewBox="0 0 100 36" preserveAspectRatio="none" className={className} aria-hidden>
      {fill && (
        <>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={stroke} stopOpacity={0.35} />
              <stop offset="1" stopColor={stroke} stopOpacity={0} />
            </linearGradient>
          </defs>
          <path d={`${line} L100 36 L0 36 Z`} fill={`url(#${id})`} />
        </>
      )}
      <path d={line} fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
