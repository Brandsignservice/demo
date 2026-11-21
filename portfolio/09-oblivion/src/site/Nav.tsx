// The website's navigation: a full-width bar with a level read-out that follows the page, and a
// full-screen menu on small screens.
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Icon } from '../components/ui/Icon';
import { SNAP } from '../components/ui/kit';
import { Logo } from '../components/ui/Logo';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { Link, scrollToId, useRouter } from '../lib/router';

export const LEVELS = [
  { id: 'top', n: '00', label: 'Start' },
  { id: 'universe', n: '01', label: 'Universe' },
  { id: 'games', n: '02', label: 'Games' },
  { id: 'tournaments', n: '03', label: 'Tournaments' },
  { id: 'matches', n: '04', label: 'Matches' },
  { id: 'players', n: '05', label: 'Rankings' },
  { id: 'teams', n: '06', label: 'Teams' },
  { id: 'stats', n: '07', label: 'Numbers' },
  { id: 'community', n: '08', label: 'Community' },
  { id: 'join', n: '09', label: 'Join' },
];
export const LINKS = LEVELS.filter((l) => ['universe', 'games', 'tournaments', 'matches', 'players', 'teams', 'community'].includes(l.id));

function Menu({ onClose, active }: { onClose: () => void; active: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, true, onClose);
  useEffect(() => {
    document.documentElement.classList.add('locked');
    return () => document.documentElement.classList.remove('locked');
  }, []);
  const go = (id: string) => {
    onClose();
    window.setTimeout(() => scrollToId(id), 80);
  };
  return (
    <motion.div ref={ref} role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-void" initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.45, ease: SNAP }}>
      <div className="gridlines pointer-events-none absolute inset-0 opacity-50" aria-hidden />
      <div className="glow-volt pointer-events-none absolute -right-1/3 top-0 h-[70vh] w-[90vw] opacity-50" aria-hidden />
      <div className="relative flex h-16 flex-none items-center justify-between px-[clamp(1.1rem,4vw,3.5rem)]">
        <Logo />
        <button type="button" onClick={onClose} aria-label="Close menu" className="grid h-11 w-11 place-items-center bg-white/8 text-bone">
          <Icon name="x" />
        </button>
      </div>
      <nav aria-label="Menu" className="relative flex-1 px-[clamp(1.1rem,4vw,3.5rem)] pt-4">
        <ul>
          {LINKS.map((l, i) => (
            <motion.li key={l.id} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, ease: SNAP, delay: 0.12 + i * 0.045 }} className="border-b border-line">
              <a
                href={`#${l.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  go(l.id);
                }}
                aria-current={active === l.id ? 'true' : undefined}
                className="group flex items-baseline gap-4 py-3"
              >
                <span className="label w-8 text-acid">{l.n}</span>
                <span className="display text-[clamp(2.4rem,11vw,3.6rem)] transition-colors group-hover:text-volt-hi group-aria-[current]:text-volt-hi">{l.label}</span>
              </a>
            </motion.li>
          ))}
        </ul>
      </nav>
      <div className="relative grid grid-cols-1 gap-3 p-[clamp(1.1rem,4vw,3.5rem)] xs:grid-cols-2">
        <button type="button" onClick={() => go('join')} className="btn btn-volt">
          Join the universe
        </button>
        <Link to="/hub" onClick={onClose} className="btn btn-line">
          Open player hub
        </Link>
        <p className="label text-mist xs:col-span-2">Concept build · all content is fictional</p>
      </div>
    </motion.div>
  );
}

export function Nav() {
  const { navigate } = useRouter();
  const [raised, setRaised] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('top');
  const close = useCallback(() => setOpen(false), []);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setRaised(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // the level read-out follows whichever section crosses the middle of the window
  useEffect(() => {
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => seen.set(e.target.id, e.isIntersecting));
        const hit = LEVELS.find((l) => seen.get(l.id));
        if (hit) setActive(hit.id);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    LEVELS.forEach((l) => {
      const el = document.getElementById(l.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  const level = LEVELS.find((l) => l.id === active) ?? LEVELS[0];
  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${raised ? 'bg-void/90 backdrop-blur-md' : 'bg-gradient-to-b from-void/80 to-transparent'}`}>
        <div className="flex h-16 items-center justify-between gap-4 px-[clamp(1.1rem,4vw,3.5rem)]">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            aria-label="Oblivion, back to the start"
          >
            <Logo draw />
          </a>
          <nav aria-label="Primary" className="hidden xl:block">
            <ul className="flex items-center">
              {LINKS.map((l) => (
                <li key={l.id}>
                  <a
                    href={`#${l.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToId(l.id);
                    }}
                    aria-current={active === l.id ? 'true' : undefined}
                    className={`label group relative flex h-16 items-center gap-1.5 whitespace-nowrap px-3 transition-colors ${active === l.id ? 'text-bone' : 'text-mist hover:text-bone'}`}
                  >
                    <span className={active === l.id ? 'text-acid' : 'text-dim group-hover:text-acid'} aria-hidden>
                      {l.n}
                    </span>
                    {l.label}
                    {active === l.id && <motion.span layoutId="site-nav" className="absolute inset-x-3 bottom-0 h-0.5 bg-acid" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            <p className="label mr-2 hidden items-center gap-2 whitespace-nowrap text-mist md:flex xl:max-2xl:hidden" aria-live="off" data-testid="level">
              <span className="text-acid">LV.{level.n}</span>
              <span className="text-dim">/</span>
              <span>{level.label}</span>
            </p>
            <Link to="/hub" className="btn btn-line btn-sm hidden sm:inline-flex">
              Player hub
            </Link>
            <button type="button" onClick={() => scrollToId('join')} className="btn btn-volt btn-sm hidden xs:inline-flex">
              Join
            </button>
            <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} className="grid h-11 w-11 place-items-center bg-white/8 text-bone xl:hidden">
              <Icon name="menu" />
            </button>
          </div>
        </div>
        <div className="h-px bg-line/70">
          <motion.div className="h-px origin-left bg-acid" style={{ scaleX: progress }} />
        </div>
      </header>
      <AnimatePresence>{open && <Menu onClose={close} active={active} />}</AnimatePresence>
    </>
  );
}
