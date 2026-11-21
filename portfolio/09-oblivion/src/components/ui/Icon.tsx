import type { SVGProps } from 'react';

// 24 × 24, square caps and mitred joins: hard-edged to match the interface
const PATHS = {
  home: 'M4 11 12 4l8 7v9H4zM10 20v-6h4v6',
  user: 'M8 8a4 4 0 1 0 8 0 4 4 0 0 0-8 0zM5 20v-2l3-3h8l3 3v2',
  users: 'M6 8a3 3 0 1 0 6 0 3 3 0 0 0-6 0zM3 19v-1l2.5-3h7l2.5 3v1M16 5a3 3 0 0 1 0 6M17.5 15H19l2 3v1',
  bell: 'M6 16v-5a6 6 0 1 1 12 0v5l2 2H4zM10 21h4',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  trophy: 'M8 4h8v6a4 4 0 0 1-8 0zM8 6H4v2a3 3 0 0 0 4 3M16 6h4v2a3 3 0 0 1-4 3M12 14v4M8 20h8',
  crosshair: 'M12 19a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM12 2v5M12 17v5M2 12h5M17 12h5',
  swords: 'M4 4l10 10M4 4v3.5M4 4h3.5M20 4 10 14M20 4v3.5M20 4h-3.5M5.5 15.5l3 3M4 20l3-3M18.5 15.500l-3 3M20 20l-3-3',
  gamepad: 'M6 8h12l3 9-3 1-3-4H9l-3 4-3-1zM8 10.500v3M6.5 12h3M15.5 11.500h.01M17.5 13.500h.01',
  shield: 'M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6z',
  bolt: 'M13 2 5 13h6l-1 9 8-11h-6z',
  flame: 'M12 21a6 6 0 0 1-6-6c0-3 2-5 3-7 0 2 1 3 2 3 0-3 1-6 4-8-1 4 3 6 3 11a6 6 0 0 1-6 7z',
  crown: 'M4 18h16l1-10-5 4-4-7-4 7-5-4zM4 21h16',
  signal: 'M4 20v-3M9 20v-7M14 20V9M19 20V4',
  play: 'M7 4v16l13-8z',
  pause: 'M7 4v16M17 4v16',
  restart: 'M4 12a8 8 0 1 0 3-6.200M4 4v5h5',
  forward: 'M4 5v14l8-7zM12 5v14l8-7z',
  chart: 'M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3',
  medal: 'M12 21a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM8.5 11.5 5 3h5l2 5 2-5h5l-3.5 8.5',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 3',
  check: 'M5 12.500l4.5 4.500L19 7',
  x: 'M6 6l12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  arrowRight: 'M4 12h16M14 6l6 6-6 6',
  arrowLeft: 'M20 12H4M10 6l-6 6 6 6',
  arrowUpRight: 'M7 17 17 7M9 7h8v8',
  arrowUp: 'M12 20V5M6 11l6-6 6 6',
  arrowDown: 'M12 4v15M6 13l6 6 6-6',
  chevronRight: 'M9 5l7 7-7 7',
  chevronLeft: 'M15 5l-7 7 7 7',
  chevronDown: 'M5 9l7 7 7-7',
  chevronUp: 'M5 15l7-7 7 7',
  menu: 'M4 7h16M4 12h16M4 17h10',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.500v.01',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  message: 'M4 5h16v11H10l-5 4v-4H4z',
  filter: 'M4 5h16l-6 8v6l-4-2v-4z',
  sort: 'M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4',
  lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
  star: 'M12 3l2.7 5.8 6.3.800-4.6 4.4 1.2 6.300L12 17.200l-5.6 3.1 1.2-6.300L3 9.600l6.3-.800z',
  pin: 'M9 3h6l-1 6 4 4H6l4-4zM12 13v8',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  logout: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  flag: 'M5 21V4M5 4h13l-3 4 3 4H5',
  trend: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  headset: 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H4zM17 14h3v6h-3z',
  map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14',
  ticket: 'M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4zM15 6v12',
  download: 'M12 4v11M7 10l5 5 5-5M4 20h16',
  trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',
  layers: 'M12 3 3 8l9 5 9-5zM3 13l9 5 9-5',
  power: 'M12 3v9M6.5 6.500a8 8 0 1 0 11 0',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, className = 'h-5 w-5', strokeWidth = 1.8, ...rest }: { name: IconName; strokeWidth?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" aria-hidden {...rest}>
      <path d={PATHS[name]} />
    </svg>
  );
}
