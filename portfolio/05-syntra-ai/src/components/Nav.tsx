import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSite } from '../context/Site';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { scrollToTarget } from '../lib/scroll';
import { Logo } from './Logo';
import { Arrow } from './Ui';

export const SECTIONS = [
  { id: 'capabilities', label: 'Platform' },
  { id: 'workspace', label: 'Workspace' },
  { id: 'playground', label: 'Playground' },
  { id: 'how', label: 'How it works' },
  { id: 'pricing', label: 'Pricing' },
];

/** Floating navigation. A highlight slides to the section currently on screen. */
export function Nav() {
  const { entered, openDialog, menuOpen, setMenuOpen } = useSite();
  const [active, setActive] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  useFocusTrap(sheet, menuOpen, () => setMenuOpen(false));

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      setScrolled(window.scrollY > 30);
      const line = window.innerHeight * 0.42;
      let current = '';
      for (const s of SECTIONS) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= line) current = s.id;
      }
      const last = document.getElementById('pricing');
      if (last && last.getBoundingClientRect().bottom < line) current = '';
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const go = (id: string) => {
    setMenuOpen(false);
    scrollToTarget(`#${id}`);
  };

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4"
        initial={{ y: -90, opacity: 0 }}
        animate={entered ? { y: 0, opacity: 1 } : { y: -90, opacity: 0 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.5 }}
      >
        <div
          className={`mx-auto flex h-14 max-w-[80rem] items-center justify-between rounded-full pl-5 pr-2 transition-[background-color,box-shadow,backdrop-filter] duration-500 ${
            scrolled ? 'bg-navy/75 shadow-[inset_0_0_0_1px_rgba(148,158,255,0.16),0_20px_40px_-24px_rgba(0,0,0,0.9)] backdrop-blur-xl' : 'bg-transparent'
          }`}
        >
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget(0);
            }}
            aria-label="SYNTRA AI, back to top"
          >
            <Logo />
          </a>

          <nav className="hidden items-center lg:flex" aria-label="Primary">
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  go(s.id);
                }}
                aria-current={active === s.id ? 'true' : undefined}
                className={`relative px-4 py-2 text-[0.84rem] font-medium transition-colors duration-300 ${active === s.id ? 'text-snow' : 'text-mist hover:text-snow'}`}
              >
                {active === s.id ? <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-violet/20 ring-1 ring-violet/40" transition={{ type: 'spring', stiffness: 380, damping: 32 }} /> : null}
                <span className="relative">{s.label}</span>
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              className="hidden h-10 rounded-full px-4 text-[0.84rem] font-medium text-mist transition-colors hover:text-snow sm:block"
              onClick={() => openDialog({ kind: 'notice', eyebrow: 'Sign in', title: 'There is no account to sign in to.', body: <p>SYNTRA AI is a concept site, so there are no accounts or workspaces behind it. The interactive workspace and the playground further down the page show how the product would feel.</p> })}
            >
              Sign in
            </button>
            <button type="button" className="btn btn-primary btn-sm hidden xs:inline-flex" onClick={() => openDialog({ kind: 'access' })}>
              Get access
            </button>
            <button type="button" className="flex size-10 items-center justify-center rounded-full bg-snow/5 ring-1 ring-snow/15 lg:hidden" aria-label="Open menu" aria-haspopup="dialog" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
              <span className="flex w-4 flex-col gap-[5px]" aria-hidden="true">
                <span className="h-px w-full bg-snow" />
                <span className="h-px w-full bg-snow" />
              </span>
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            ref={sheet}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-[70] flex flex-col bg-void/95 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            data-lenis-prevent
          >
            <div className="flex h-[4.75rem] shrink-0 items-center justify-between px-6 pt-3">
              <Logo />
              <button type="button" className="eyebrow flex h-10 items-center gap-2 rounded-full px-3 text-mist ring-1 ring-snow/15" onClick={() => setMenuOpen(false)}>
                Close
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-6 pb-8 pt-6" aria-label="Sections">
              <ul>
                {SECTIONS.map((s, i) => (
                  <motion.li key={s.id} className="border-b border-line/70" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.08 + i * 0.06, ease: [0.22, 1, 0.36, 1] }}>
                    <a
                      href={`#${s.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        go(s.id);
                      }}
                      className="flex items-baseline justify-between py-5"
                    >
                      <span className="font-[family-name:var(--font-display)] text-[2rem] font-semibold tracking-tight">{s.label}</span>
                      <span className="mono text-[0.7rem] text-dim">0{i + 1}</span>
                    </a>
                  </motion.li>
                ))}
              </ul>
              <motion.div className="mt-8 flex flex-col gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }}>
                <button type="button" className="btn btn-primary w-full" onClick={() => openDialog({ kind: 'access' })}>
                  Get access <Arrow />
                </button>
                <p className="mt-3 text-[0.8rem] leading-relaxed text-dim">SYNTRA AI is a fictional company, created as a design and engineering concept.</p>
              </motion.div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
