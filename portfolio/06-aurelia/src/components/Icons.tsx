import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement>;
const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;

export const Arrow = ({ className = 'h-3 w-4', ...p }: P) => (
  <svg viewBox="0 0 18 12" className={`arrow ${className}`} {...base} {...p}>
    <path d="M1 6h15M11.500 1.500 16 6l-4.500 4.500" />
  </svg>
);
export const ArrowUpRight = ({ className = 'h-3.5 w-3.5', ...p }: P) => (
  <svg viewBox="0 0 14 14" className={className} {...base} {...p}>
    <path d="M3 11 11 3M4.500 3H11v6.500" />
  </svg>
);
export const Chevron = ({ className = 'h-4 w-4', ...p }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...base} {...p}>
    <path d="m6 3 5 5-5 5" />
  </svg>
);
export const Close = ({ className = 'h-4 w-4', ...p }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...base} {...p}>
    <path d="m3 3 10 10M13 3 3 13" />
  </svg>
);
export const Check = ({ className = 'h-4 w-4', ...p }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...base} {...p}>
    <path d="m3 8.500 3.200 3L13 4.500" />
  </svg>
);
export const Plus = ({ className = 'h-4 w-4', ...p }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...base} {...p}>
    <path d="M8 3v10M3 8h10" />
  </svg>
);
export const Minus = ({ className = 'h-4 w-4', ...p }: P) => (
  <svg viewBox="0 0 16 16" className={className} {...base} {...p}>
    <path d="M3 8h10" />
  </svg>
);

/* Pillar icons: drawn on a 40 grid, thin and round like the rest of the identity. */
export const IconCompass = (p: P) => (
  <svg viewBox="0 0 40 40" {...base} {...p}>
    <circle cx="20" cy="20" r="15" />
    <path d="m25.500 14.500-3.200 7.800-7.800 3.200 3.200-7.800z" />
    <path d="M20 5v3M20 32v3M5 20h3M32 20h3" />
  </svg>
);
export const IconKey = (p: P) => (
  <svg viewBox="0 0 40 40" {...base} {...p}>
    <path d="M6 33V17a14 14 0 0 1 28 0v16z" />
    <path d="M15 33v-9a5 5 0 0 1 10 0v9M6 33h28" />
  </svg>
);
export const IconSpark = (p: P) => (
  <svg viewBox="0 0 40 40" {...base} {...p}>
    <path d="M20 5c1.500 8.500 6.500 13.500 15 15-8.500 1.500-13.500 6.500-15 15-1.500-8.500-6.500-13.500-15-15 8.500-1.500 13.500-6.500 15-15z" />
    <circle cx="20" cy="20" r="2.500" />
  </svg>
);
export const IconBell = (p: P) => (
  <svg viewBox="0 0 40 40" {...base} {...p}>
    <path d="M7 29h26M10 29a10 10 0 0 1 20 0M20 19v-4M16.500 15h7" />
    <path d="M5 34h30" />
    <path d="M27 9c1.800 1 3 2.400 3.600 4.200M13 9c-1.800 1-3 2.400-3.600 4.200" />
  </svg>
);
