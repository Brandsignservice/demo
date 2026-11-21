import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Icon } from '../components/ui/Icon';
import { EASE } from '../components/ui/kit';
import { Logo } from '../components/ui/Logo';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { Link, scrollToId, useRouter } from '../lib/router';

export const LINKS = [
  { id: 'platform', label: 'Platform' },
  { id: 'services', label: 'Services' },
  { id: 'specialists', label: 'Specialists' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'why', label: 'Why Vitalora' },
];

function MobileMenu({ onClose }: { onClose: () => void }) {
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
    <motion.div className="fixed inset-0 z-[70]" initial="closed" animate="open" exit="closed">
      <motion.div className="absolute inset-0 bg-deep/40" variants={{ closed: { opacity: 0 }, open: { opacity: 1 } }} transition={{ duration: 0.3 }} onClick={onClose} aria-hidden />
      <motion.div ref={ref} role="dialog" aria-modal="true" aria-label="Menu" className="absolute inset-x-2.5 top-2.5 max-h-[calc(100dvh-1.25rem)] overflow-y-auto rounded-[2rem] bg-white p-5 shadow-[var(--shadow-lift)]" variants={{ closed: { opacity: 0, y: -24, scale: 0.97 }, open: { opacity: 1, y: 0, scale: 1 } }} transition={{ duration: 0.45, ease: EASE }}>
        <div className="flex items-center justify-between">
          <Logo />
          <button type="button" onClick={onClose} aria-label="Close menu" className="grid h-11 w-11 place-items-center rounded-full bg-frost">
            <Icon name="x" />
          </button>
        </div>
        <nav aria-label="Menu" className="mt-5">
          <ul>
            {LINKS.map((l, i) => (
              <motion.li key={l.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE, delay: 0.08 + i * 0.05 }}>
                <a
                  href={`#${l.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    go(l.id);
                  }}
                  className="flex items-center justify-between rounded-2xl px-3 py-3.5 active:bg-ice"
                >
                  <span className="title text-[1.6rem]">{l.label}</span>
                  <Icon name="arrowRight" className="h-5 w-5 text-teal" />
                </a>
              </motion.li>
            ))}
          </ul>
        </nav>
        <div className="mt-4 grid grid-cols-1 gap-2.5">
          <button type="button" onClick={() => go('booking')} className="btn btn-deep w-full">
            Book a visit
          </button>
          <Link to="/portal" onClick={onClose} className="btn btn-soft w-full">
            Open the patient portal
          </Link>
        </div>
        <p className="mt-4 text-center text-xs text-slate">A portfolio concept, not a healthcare service.</p>
      </motion.div>
    </motion.div>
  );
}

export function Nav() {
  const { navigate } = useRouter();
  const [raised, setRaised] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onScroll = () => setRaised(window.scrollY > 16);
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
      { rootMargin: '-45% 0px -50% 0px' },
    );
    LINKS.forEach((l) => {
      const el = document.getElementById(l.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 px-2.5 pt-2.5 sm:px-4 sm:pt-4">
        <div className={`mx-auto flex h-[4.25rem] max-w-[80rem] items-center justify-between gap-3 rounded-full pl-3.5 pr-2.5 transition-all duration-500 ease-[var(--ease-calm)] sm:pl-5 ${raised ? 'bg-white/92 shadow-[var(--shadow-soft)] backdrop-blur-md' : 'bg-white/55'}`}>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            aria-label="Vitalora — back to top"
            className="rounded-full"
          >
            <Logo draw />
          </a>
          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {LINKS.map((l) => (
                <li key={l.id}>
                  <a
                    href={`#${l.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToId(l.id);
                    }}
                    aria-current={active === l.id ? 'true' : undefined}
                    className={`relative block rounded-full px-4 py-2.5 text-[0.9375rem] font-semibold transition-colors ${active === l.id ? 'text-deep' : 'text-slate hover:text-ink'}`}
                  >
                    {active === l.id && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-mint-soft" transition={{ type: 'spring', stiffness: 380, damping: 34 }} />}
                    <span className="relative">{l.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-1.5">
            <Link to="/portal" className="btn btn-ghost btn-sm hidden sm:inline-flex">
              Patient portal
            </Link>
            <button type="button" onClick={() => scrollToId('booking')} className="btn btn-deep btn-sm hidden xs:inline-flex">
              Book a visit
            </button>
            <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-haspopup="dialog" aria-expanded={open} className="grid h-11 w-11 place-items-center rounded-full bg-frost transition-colors hover:bg-line lg:hidden">
              <Icon name="menu" />
            </button>
          </div>
        </div>
      </header>
      <AnimatePresence>{open && <MobileMenu key="menu" onClose={close} />}</AnimatePresence>
    </>
  );
}
