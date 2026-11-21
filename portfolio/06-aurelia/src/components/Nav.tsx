import { useEffect, useState, type MouseEvent } from 'react';
import { useSite } from '../context/Site';
import { SECTIONS } from '../data/content';
import { scrollToTarget } from '../lib/scroll';
import { Logo } from './Logo';

export function Nav() {
  const { entered, openModal, menuOpen, setMenuOpen } = useSite();
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState('');

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > window.innerHeight * 0.7);
      if (y < window.innerHeight * 0.9) setHidden(false);
      else if (y > last + 6) setHidden(true);
      else if (y < last - 6) setHidden(false);
      last = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter((el): el is HTMLElement => !!el);
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => seen.set(e.target.id, e.isIntersecting));
        const current = SECTIONS.find((s) => seen.get(s.id));
        setActive(current?.id ?? '');
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const go = (id: string) => (e: MouseEvent) => {
    e.preventDefault();
    scrollToTarget(`#${id}`);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[transform,opacity] duration-700 ease-[var(--ease-tide)] focus-within:!translate-y-0 ${
        !entered ? '-translate-y-6 opacity-0' : hidden && !menuOpen ? '-translate-y-[140%]' : ''
      }`}
      style={{ transitionDelay: entered && !solid && !hidden ? '0.5s' : '0s' }}
    >
      <div
        className={`mx-auto flex items-center justify-between gap-4 transition-all duration-700 ease-[var(--ease-tide)] ${
          solid
            ? 'mt-3 w-[calc(100%-1.5rem)] max-w-[70rem] rounded-full bg-shell/88 py-2 pl-5 pr-2 text-ink shadow-[0_14px_40px_-18px_rgb(7_39_55/0.45)] ring-1 ring-ink/5 backdrop-blur-xl sm:pl-7'
            : 'mt-0 w-full max-w-[92rem] rounded-none bg-transparent px-[clamp(1.25rem,5vw,4.5rem)] py-5 text-white'
        }`}
      >
        <a href="#top" onClick={go('top')} aria-label="Aurelia — back to top" className="rounded-full">
          <Logo rise={entered} />
        </a>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-9">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  onClick={go(s.id)}
                  aria-current={active === s.id ? 'true' : undefined}
                  className="group relative block py-2 text-[0.8125rem] font-medium tracking-[0.04em]"
                >
                  {s.label}
                  <span
                    className={`absolute -bottom-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-sunset transition-all duration-500 ease-[var(--ease-tide)] ${
                      active === s.id ? 'scale-100 opacity-100' : 'scale-0 opacity-0 group-hover:scale-100 group-hover:opacity-60'
                    }`}
                  />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <button type="button" onClick={() => openModal({ kind: 'inquiry' })} className={`btn btn-sm hidden xs:inline-flex ${solid ? 'btn-ocean' : 'btn-glass'}`}>
            Plan your journey
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            className={`grid h-11 w-11 place-items-center rounded-full transition-colors lg:hidden ${solid ? 'bg-ink/5 hover:bg-ink/10' : 'bg-white/15 backdrop-blur hover:bg-white/25'}`}
          >
            <span className="flex w-5 flex-col gap-[5px]" aria-hidden>
              <span className="h-px w-full bg-current" />
              <span className="h-px w-3/5 self-end bg-current" />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
