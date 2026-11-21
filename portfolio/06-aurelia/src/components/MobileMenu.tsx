import { useCallback, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSite } from '../context/Site';
import { DESTINATIONS, SECTIONS } from '../data/content';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { scrollToTarget } from '../lib/scroll';
import { Arrow, Close } from './Icons';
import { Logo } from './Logo';

const EASE = [0.22, 1, 0.36, 1] as const;

function Panel() {
  const { setMenuOpen, openModal } = useSite();
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setMenuOpen(false), [setMenuOpen]);
  useFocusTrap(ref, true, close);

  const go = (id: string) => {
    setMenuOpen(false);
    scrollToTarget(`#${id}`);
  };

  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      data-lenis-prevent
      className="fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-sand text-ink"
      initial={{ clipPath: 'circle(0% at calc(100% - 2.75rem) 2.75rem)' }}
      animate={{ clipPath: 'circle(150% at calc(100% - 2.75rem) 2.75rem)' }}
      exit={{ clipPath: 'circle(0% at calc(100% - 2.75rem) 2.75rem)' }}
      transition={{ duration: 0.85, ease: EASE }}
    >
      <div className="wrap flex items-center justify-between py-5">
        <Logo />
        <button type="button" onClick={close} aria-label="Close menu" className="grid h-11 w-11 place-items-center rounded-full bg-ink/8 hover:bg-ink/15">
          <Close />
        </button>
      </div>

      <nav aria-label="Menu" className="wrap mt-4 flex-1">
        <ul>
          {SECTIONS.map((s, i) => (
            <motion.li key={s.id} initial={{ opacity: 0, y: 36 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.18 + i * 0.06 }} className="border-b border-ink/12">
              <a
                href={`#${s.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  go(s.id);
                }}
                className="group flex items-baseline justify-between py-4"
              >
                <span className="serif text-[clamp(2rem,9vw,3.25rem)] leading-none">{s.label}</span>
                <span className="label text-ink/50 transition-colors group-hover:text-ember">0{i + 1}</span>
              </a>
            </motion.li>
          ))}
        </ul>

        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.55 }} className="mt-8">
          <p className="label text-ink/55">Go straight to</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {DESTINATIONS.map((d) => (
              <li key={d.id}>
                <button type="button" onClick={() => openModal({ kind: 'destination', id: d.id })} className="chip bg-shell/60 hover:bg-shell">
                  {d.name}
                </button>
              </li>
            ))}
          </ul>
        </motion.div>
      </nav>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.7 }} className="wrap pb-8 pt-10">
        <button type="button" onClick={() => openModal({ kind: 'inquiry' })} className="btn btn-ocean w-full">
          Plan your journey <Arrow />
        </button>
        <p className="mt-5 text-center text-xs text-ink/60">A portfolio concept. No real bookings are processed.</p>
      </motion.div>
    </motion.div>
  );
}

export function MobileMenu() {
  const { menuOpen } = useSite();
  return <AnimatePresence>{menuOpen && <Panel key="menu" />}</AnimatePresence>;
}
