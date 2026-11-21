import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Icon } from '../components/ui/Icon';
import { EASE } from '../components/ui/kit';
import { Logo } from '../components/ui/Logo';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { Link, useRouter } from '../lib/router';

export const LINKS = [
  { id: 'experience', label: 'Experience' },
  { id: 'manage', label: 'Money' },
  { id: 'cards', label: 'Cards' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'security', label: 'Security' },
  { id: 'pricing', label: 'Pricing' },
];

function MobileMenu({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const { navigate } = useRouter();
  useFocusTrap(ref, true, onClose);
  useEffect(() => {
    document.documentElement.classList.add('locked');
    return () => document.documentElement.classList.remove('locked');
  }, []);
  return (
    <motion.div ref={ref} role="dialog" aria-modal="true" aria-label="Menu" className="on-dark fixed inset-0 z-[70] flex flex-col bg-night text-white" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
      <div className="wrap flex h-[4.5rem] flex-none items-center justify-between">
        <Logo />
        <button type="button" onClick={onClose} aria-label="Close menu" className="grid h-11 w-11 place-items-center rounded-full bg-white/10">
          <Icon name="x" />
        </button>
      </div>
      <nav aria-label="Menu" className="wrap flex-1 overflow-y-auto pt-4">
        <ul>
          {LINKS.map((l, i) => (
            <motion.li key={l.id} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, ease: EASE, delay: 0.05 + i * 0.045 }} className="border-b border-white/10">
              <a
                href={`#${l.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onClose();
                  window.setTimeout(() => navigate(`/#${l.id}`), 60);
                }}
                className="flex items-center justify-between py-4"
              >
                <span className="title text-[1.9rem]">{l.label}</span>
                <span className="kicker text-white/45">0{i + 1}</span>
              </a>
            </motion.li>
          ))}
        </ul>
      </nav>
      <div className="wrap flex-none pb-8 pt-6">
        <Link to="/dashboard" onClick={onClose} className="btn btn-volt w-full">
          Open your dashboard <Icon name="arrowRight" className="go h-4 w-4" />
        </Link>
        <p className="mt-4 text-center text-xs text-white/55">A fintech concept. All financial data is simulated.</p>
      </div>
    </motion.div>
  );
}

export function Nav() {
  const { navigate } = useRouter();
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 24);
      if (y < 400 || y < last - 4) setHidden(false);
      else if (y > last + 4) setHidden(true);
      last = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => seen.set(e.target.id, e.isIntersecting));
        setActive(LINKS.find((l) => seen.get(l.id))?.id ?? '');
      },
      { rootMargin: '-40% 0px -55% 0px' },
    );
    LINKS.forEach((l) => {
      const el = document.getElementById(l.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <>
      <header className={`on-dark fixed inset-x-0 top-0 z-50 text-white transition-[transform,background-color,border-color] duration-500 ease-[var(--ease-out-quint)] focus-within:!translate-y-0 ${hidden && !open ? '-translate-y-full' : ''} ${solid ? 'border-b border-white/10 bg-night/90 backdrop-blur-sm' : 'border-b border-transparent'}`}>
        <div className="wrap flex h-[4.5rem] items-center justify-between gap-4">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            aria-label="Monvex — back to top"
            className="rounded-xl"
          >
            <Logo />
          </a>
          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.05] p-1">
              {LINKS.map((l) => (
                <li key={l.id}>
                  <a
                    href={`#${l.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`/#${l.id}`);
                    }}
                    aria-current={active === l.id ? 'true' : undefined}
                    className={`relative block rounded-full px-4 py-2 text-sm font-medium transition-colors ${active === l.id ? 'text-night' : 'text-white/75 hover:text-white'}`}
                  >
                    {active === l.id && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-volt" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
                    <span className="relative">{l.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/dashboard" className="btn btn-volt btn-sm hidden xs:inline-flex">
              Open dashboard
            </Link>
            <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-haspopup="dialog" aria-expanded={open} className="grid h-11 w-11 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20 lg:hidden">
              <Icon name="menu" />
            </button>
          </div>
        </div>
      </header>
      <AnimatePresence>{open && <MobileMenu key="menu" onClose={close} />}</AnimatePresence>
    </>
  );
}
