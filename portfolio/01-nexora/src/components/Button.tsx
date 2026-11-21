import type { MouseEvent, ReactNode } from 'react';
import { scrollToTarget } from '../lib/scroll';
import { Magnetic } from './Magnetic';

interface Props {
  children: ReactNode;
  variant?: 'primary' | 'ghost' | 'light';
  href?: string;
  onClick?: () => void;
  size?: 'md' | 'lg';
  icon?: 'arrow' | 'down' | 'none';
  className?: string;
  type?: 'button' | 'submit';
  magnetic?: boolean;
  cursor?: string;
}

const Arrow = ({ down = false }: { down?: boolean }) => (
  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true" className={down ? 'rotate-90' : ''}>
    <path d="M2 8h11M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Pill button with a rolling label and an arrow that re-enters on hover.
 * In-page hrefs (#id) are routed through the smooth scroller.
 */
export function Button({
  children,
  variant = 'primary',
  href,
  onClick,
  size = 'md',
  icon = 'arrow',
  className = '',
  type = 'button',
  magnetic = true,
  cursor,
}: Props) {
  const base =
    'group/btn relative inline-flex select-none items-center gap-3 rounded-full font-medium uppercase tracking-[0.14em] transition-[background-color,border-color,box-shadow,color] duration-500 ease-expo';
  const sizes = size === 'lg' ? 'h-14 pl-7 pr-2.5 text-[0.75rem]' : 'h-12 pl-6 pr-2 text-[0.6875rem]';
  const noIcon = icon === 'none' ? (size === 'lg' ? '!pr-7' : '!pr-6') : '';
  const variants = {
    primary:
      'bg-ember text-ink shadow-[0_0_0_1px_rgba(255,160,110,0.55)_inset,0_10px_40px_-8px_rgba(255,90,31,0.75)] hover:bg-ember-hot hover:shadow-[0_0_0_1px_rgba(255,190,150,0.8)_inset,0_14px_56px_-6px_rgba(255,90,31,0.95)]',
    ghost:
      'border border-white/20 bg-white/[0.03] text-bone backdrop-blur-md hover:border-white/50 hover:bg-white/[0.08]',
    light: 'bg-bone text-ink hover:bg-white',
  }[variant];
  const chip = {
    primary: 'bg-ink text-ember',
    ghost: 'bg-white/10 text-bone group-hover/btn:bg-bone group-hover/btn:text-ink',
    light: 'bg-ink text-bone',
  }[variant];

  const content = (
    <>
      <span className="relative block overflow-hidden leading-none">
        <span className="block py-1 transition-transform duration-500 ease-expo group-hover/btn:-translate-y-full">{children}</span>
        <span
          aria-hidden="true"
          className="absolute inset-0 block translate-y-full py-1 transition-transform duration-500 ease-expo group-hover/btn:translate-y-0"
        >
          {children}
        </span>
      </span>
      {icon !== 'none' && (
        <span
          className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full transition-colors duration-500 ${chip} ${size === 'lg' ? 'size-9' : 'size-8'}`}
        >
          <span className="transition-transform duration-500 ease-expo group-hover/btn:translate-x-[180%]">
            <Arrow down={icon === 'down'} />
          </span>
          <span className="absolute -translate-x-[180%] transition-transform duration-500 ease-expo group-hover/btn:translate-x-0">
            <Arrow down={icon === 'down'} />
          </span>
        </span>
      )}
    </>
  );

  const cls = `${base} ${sizes} ${noIcon} ${variants} ${className}`;
  const handleAnchor = (e: MouseEvent<HTMLAnchorElement>) => {
    if (href?.startsWith('#')) {
      e.preventDefault();
      scrollToTarget(href);
    }
    onClick?.();
  };

  const el = href ? (
    <a href={href} onClick={handleAnchor} className={cls} data-cursor={cursor}>
      {content}
    </a>
  ) : (
    <button type={type} onClick={onClick} className={cls} data-cursor={cursor}>
      {content}
    </button>
  );
  return magnetic ? <Magnetic strength={0.28}>{el}</Magnetic> : el;
}
