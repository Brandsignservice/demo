import type { PointerEvent, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  className?: string;
}

/** Card whose border and surface light up under the pointer. */
export function Spotlight({ children, className = '' }: Props) {
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return (
    <div onPointerMove={onMove} className={`spotlight card-surface ${className}`}>
      {children}
    </div>
  );
}
