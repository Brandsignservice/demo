import type { MouseEvent, ReactNode } from 'react';
import { scrollToTarget } from '../lib/scroll';

interface Props {
  children: ReactNode;
  variant?: 'solid' | 'line';
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  className?: string;
  full?: boolean;
}

const Chevrons = () => (
  <svg viewBox="0 0 22 10" width="22" height="10" fill="none" aria-hidden="true" className="transition-transform duration-500 ease-out group-hover/b:translate-x-1.5">
    <path d="M1 1l5 4-5 4M8.5 1l5 4-5 4M16 1l5 4-5 4" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);

/**
 * The VELOX control: a slanted plate. Solid = racing red with a light sweep,
 * line = silver hairline that floods red on hover.
 */
export function Button({ children, variant = 'solid', href, onClick, type = 'button', className = '', full = false }: Props) {
  const inner = (
    <>
      {variant === 'line' && <span className="slant absolute inset-px bg-void transition-colors duration-500 group-hover/b:bg-red" aria-hidden="true" />}
      {variant === 'solid' && (
        <span
          className="absolute inset-y-0 -left-1/3 w-1/3 -skew-x-[24deg] bg-white/35 opacity-0 blur-sm transition-all duration-700 ease-out group-hover/b:left-[115%] group-hover/b:opacity-100"
          aria-hidden="true"
        />
      )}
      <span className="relative flex items-center justify-between gap-5">
        <span>{children}</span>
        <Chevrons />
      </span>
    </>
  );
  const cls = `group/b slant relative inline-block overflow-hidden px-8 py-[1.05rem] font-display text-[0.95rem] font-600 uppercase leading-none tracking-[0.2em] transition-colors duration-500 ${
    variant === 'solid' ? 'bg-red text-white hover:bg-red-hot' : 'bg-silver/45 text-white hover:bg-red'
  } ${full ? 'w-full' : ''} ${className}`;

  if (href) {
    const handle = (e: MouseEvent<HTMLAnchorElement>) => {
      if (href.startsWith('#')) {
        e.preventDefault();
        scrollToTarget(href);
      }
      onClick?.();
    };
    return (
      <a href={href} onClick={handle} className={cls}>
        {inner}
      </a>
    );
  }
  return (
    <button type={type} onClick={onClick} className={cls}>
      {inner}
    </button>
  );
}
