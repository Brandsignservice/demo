import { useEffect, useState } from 'react';
import { SECTIONS, useSite } from '../context/Site';
import { scrollToTarget } from '../lib/scroll';

/** Desktop chapter rail: where you are in the film, and a way to jump. */
export function SideRail() {
  const { entered } = useSite();
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const onScroll = () => {
      const mid = window.innerHeight * 0.5;
      let current: string | null = null;
      for (const el of els) {
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) current = el.id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <nav
      aria-label="Chapters"
      className={`fixed right-[calc(var(--pad)/2)] top-1/2 z-40 hidden -translate-y-1/2 transition-opacity duration-700 xl:block ${entered && active ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
    >
      <ul className="flex flex-col items-end gap-2.5">
        {SECTIONS.map((s) => {
          const on = s.id === active;
          return (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTarget(`#${s.id}`);
                }}
                aria-current={on ? 'true' : undefined}
                className="group relative flex w-9 items-center justify-end py-1.5"
              >
                <span
                  className={`label pointer-events-none absolute right-full mr-3 whitespace-nowrap opacity-0 transition-all duration-500 ease-out translate-x-2 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 ${on ? '!text-white' : ''}`}
                >
                  {s.label}
                </span>
                <span className={`block h-px transition-all duration-500 ease-out ${on ? 'w-9 bg-red' : 'w-4 bg-white/35 group-hover:w-7 group-hover:bg-white'}`} />
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
