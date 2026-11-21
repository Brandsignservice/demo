import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

const base = (size: number): SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.15,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
});

export const SearchIcon = ({ size = 20, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.4 15.4 20.5 20.5" />
  </svg>
);

export const HeartIcon = ({ size = 20, filled = false, ...p }: IconProps & { filled?: boolean }) => (
  <svg {...base(size)} {...p} fill={filled ? 'currentColor' : 'none'}>
    <path d="M12 20.2s-7.6-4.5-7.6-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.6 2.7c0 5.7-7.6 10.2-7.6 10.2Z" />
  </svg>
);

export const BagIcon = ({ size = 20, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M5.2 8.5h13.6l1 12H4.2l1-12Z" />
    <path d="M8.8 8.5V7a3.2 3.2 0 0 1 6.4 0v1.5" />
  </svg>
);

export const CloseIcon = ({ size = 20, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M5 5l14 14M19 5 5 19" />
  </svg>
);

export const PlusIcon = ({ size = 16, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const MinusIcon = ({ size = 16, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M5 12h14" />
  </svg>
);

export const ChevronIcon = ({ size = 16, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

export const PauseIcon = ({ size = 14, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M8.5 5v14M15.5 5v14" />
  </svg>
);

export const PlayIcon = ({ size = 14, ...p }: IconProps) => (
  <svg {...base(size)} {...p}>
    <path d="M8 5.5v13l10-6.5-10-6.5Z" />
  </svg>
);

/** Long hairline arrow used on links and buttons. */
export const Arrow = ({ className = '', direction = 'right' }: { className?: string; direction?: 'right' | 'left' | 'up' | 'down' }) => {
  const rotate = { right: 0, down: 90, left: 180, up: -90 }[direction];
  return (
    <svg width="34" height="10" viewBox="0 0 34 10" fill="none" aria-hidden="true" focusable="false" className={className} style={{ transform: `rotate(${rotate}deg)` }}>
      <path d="M0 5h33M28.5 1l4.5 4-4.5 4" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
};
