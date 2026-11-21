import type { MouseEvent, ReactNode } from 'react';
import { scrollToTarget } from '../lib/scroll';

interface Props {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  className?: string;
  light?: boolean;
  disabled?: boolean;
}

/** The studio's one call-to-action style: a caption, a rule, and an arrow that travels. */
export function ArrowLink({ children, href, onClick, type = 'button', className = '', light = false, disabled }: Props) {
  const inner = (
    <>
      <span className="caption">{children}</span>
      <span className="relative block h-px w-14 overflow-hidden bg-current/30 transition-[width] duration-700 ease-soft group-hover/a:w-24 group-focus-visible/a:w-24">
        <span className="absolute inset-0 -translate-x-full bg-current transition-transform duration-700 ease-soft group-hover/a:translate-x-0 group-focus-visible/a:translate-x-0" />
      </span>
      <svg viewBox="0 0 12 12" width="11" height="11" fill="none" aria-hidden="true" className="-ml-2 transition-transform duration-700 ease-soft group-hover/a:translate-x-1">
        <path d="M1 6h10M7 2l4 4-4 4" stroke="currentColor" strokeWidth="1" />
      </svg>
    </>
  );
  const cls = `group/a inline-flex items-center gap-4 py-2 ${light ? 'text-ivory' : 'text-charcoal'} ${className}`;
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
    <button type={type} onClick={onClick} className={cls} disabled={disabled}>
      {inner}
    </button>
  );
}
