// The site's navigation: a paper bar that stays put, and a full-screen menu on small screens.
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Icon } from '../components/ui/Icon';
import { Logo, OUT } from '../components/ui/kit';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { Link, scrollToId } from '../lib/router';
import { useDemo } from '../store/demo';

export const SECTIONS = [
  { id: 'lineup', label: 'Line-up' },
  { id: 'timetable', label: 'Timetable' },
  { id: 'experience', label: 'Experience' },
  { id: 'map', label: 'Map' },
  { id: 'tickets', label: 'Tickets' },
  { id: 'info', label: 'Info' },
];

function Menu({ onClose, active, count }: { onClose: () => void; active: string; count: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, true, onClose);
  useEffect(() => {
    document.documentElement.classList.add('locked');
    return () => document.documentElement.classList.remove('locked');
  }, []);
  const go = (id: string) => {
    onClose();
    window.setTimeout(() => scrollToId(id), 60);
  };
  return (
    <motion.div ref={ref} role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-sun" initial={{ y: '-100%' }} animate={{ y: 0 }} exit={{ y: '-100%' }} transition={{ duration: 0.45, ease: OUT }}>
      <div className="flex h-[4.5rem] flex-none items-center justify-between px-[clamp(1.1rem,4vw,3rem)]">
        <Logo />
        <button type="button" onClick={onClose} aria-label="Close menu" className="grid h-11 w-11 place-items-center rounded-full border-2 border-ink bg-card">
          <Icon name="x" />
        </button>
      </div>
      <nav aria-label="Menu" className="flex-1 px-[clamp(1.1rem,4vw,3rem)] pt-2">
        <ul>
          {SECTIONS.map((s, i) => (
            <motion.li key={s.id} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 + i * 0.05, duration: 0.4, ease: OUT }} className="border-b-2 border-ink">
              <a
                href={`#${s.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  go(s.id);
                }}
                aria-current={active === s.id ? 'true' : undefined}
                className="display flex items-baseline justify-between py-3 text-[clamp(2.6rem,12vw,4rem)]"
              >
                {s.label}
                <span className="label">0{i + 1}</span>
              </a>
            </motion.li>
          ))}
        </ul>
      </nav>
      <div className="flex flex-col gap-3 px-[clamp(1.1rem,4vw,3rem)] py-6">
        <Link to="/weekend" onClick={onClose} className="btn btn-ink">
          My weekend{count > 0 ? ` · ${count}` : ''}
        </Link>
        <p className="label text-center">A fictional festival · concept only</p>
      </div>
    </motion.div>
  );
}

export function Nav() {
  const { state } = useDemo();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('top');
  const [raised, setRaised] = useState(false);
  const count = state.saved.length;

  useEffect(() => {
    const onScroll = () => setRaised(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    ['top', ...SECTIONS.map((s) => s.id)].forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => {
      window.removeEventListener('scroll', onScroll);
      io.disconnect();
    };
  }, []);

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 border-b-2 transition-[background-color,border-color] duration-300 ${raised ? 'border-ink bg-paper' : 'border-transparent bg-paper/0'}`}>
        <div className="flex h-[4.5rem] items-center justify-between gap-4 px-[clamp(1.1rem,4vw,3rem)]">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
            }}
            aria-label="Ambertide, back to the top"
          >
            <Logo />
          </a>
          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToId(s.id);
                    }}
                    aria-current={active === s.id ? 'true' : undefined}
                    className="relative block rounded-full px-3.5 py-2 font-semibold transition-colors hover:bg-paper-2 aria-[current]:bg-ink aria-[current]:text-paper"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2.5">
            <Link to="/weekend" className="btn btn-sm max-xs:hidden" data-testid="nav-weekend" aria-label={`My weekend, ${count} ${count === 1 ? 'set' : 'sets'} saved`}>
              <Icon name="heart" className="h-4 w-4" filled={count > 0} /> My weekend
              <AnimatePresence mode="popLayout">
                {count > 0 && (
                  <motion.span key={count} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 18 }} className="nums grid h-6 min-w-6 place-items-center rounded-full bg-tomato px-1.5 text-sm" data-testid="nav-count">
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
            <button type="button" onClick={() => scrollToId('tickets')} className="btn btn-tomato btn-sm max-lg:hidden">
              Tickets
            </button>
            <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} className="grid h-11 w-11 place-items-center rounded-full border-2 border-ink bg-card lg:hidden">
              <Icon name="menu" />
            </button>
          </div>
        </div>
      </header>
      <AnimatePresence>{open && <Menu onClose={() => setOpen(false)} active={active} count={count} />}</AnimatePresence>
    </>
  );
}
