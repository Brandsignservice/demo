import { useEffect, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SECTIONS, useSite } from '../context/Site';
import { lockScroll, scrollToTarget } from '../lib/scroll';

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`font-display font-800 italic uppercase leading-none tracking-[0.14em] ${className}`}>
      Vel<span className="text-red">o</span>x
    </span>
  );
}

const EASE = [0.83, 0, 0.17, 1] as const;

export function Header() {
  const { entered, openRequest } = useSite();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [preview, setPreview] = useState(0);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) > 8) {
        setHidden(y > last && y > 400);
        last = y;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    lockScroll(open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const go = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const wasOpen = open;
    setOpen(false);
    window.setTimeout(() => scrollToTarget(href), wasOpen ? 80 : 0);
  };

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-[60] mix-blend-normal"
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: entered ? (hidden && !open ? -100 : 0) : -80, opacity: entered ? 1 : 0 }}
        transition={{ duration: 0.8, ease: [0.19, 1, 0.22, 1], delay: entered && !hidden ? 0.15 : 0 }}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-void/85 to-transparent" aria-hidden="true" />
        <div className="shell relative flex h-[4.5rem] items-center justify-between lg:h-24">
          <a href="#top" onClick={(e) => go(e, '#top')} aria-label="VELOX — back to top" className="text-[1.6rem] text-white lg:text-[1.9rem]">
            <Wordmark />
          </a>
          <div className="flex items-center gap-3 lg:gap-8">
            <button
              type="button"
              onClick={openRequest}
              className="label group relative hidden py-2 !text-white sm:block"
            >
              Request experience
              <span className="absolute inset-x-0 bottom-0 h-px origin-right scale-x-0 bg-red transition-transform duration-500 ease-out group-hover:origin-left group-hover:scale-x-100" />
            </button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="site-menu"
              className="group flex items-center gap-4 py-2"
            >
              <span className="label !text-white">{open ? 'Close' : 'Menu'}</span>
              <span className="relative block h-3 w-9" aria-hidden="true">
                <span className={`absolute right-0 top-0 h-px bg-white transition-all duration-500 ease-out ${open ? 'top-1.5 w-9 rotate-[18deg] bg-red' : 'w-9'}`} />
                <span className={`absolute right-0 bottom-0 h-px bg-white transition-all duration-500 ease-out ${open ? 'bottom-[5px] w-9 -rotate-[18deg] bg-red' : 'w-5 group-hover:w-9'}`} />
              </span>
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className="fixed inset-0 z-[55] overflow-hidden"
            initial="closed"
            animate="open"
            exit="closed"
          >
            {/* red blade, then the black panel */}
            <motion.div
              className="absolute inset-y-0 -left-[20%] w-[140%] -skew-x-[12deg] bg-red"
              variants={{ closed: { x: '-105%' }, open: { x: '105%' } }}
              transition={{ duration: 1.1, ease: EASE }}
            />
            <motion.div
              className="absolute inset-y-0 -left-[20%] w-[140%] -skew-x-[12deg] bg-obsidian"
              variants={{ closed: { x: '-105%' }, open: { x: '0%' } }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.08 }}
            />

            <div className="shell relative grid h-full grid-cols-1 items-center gap-10 pt-24 pb-8 lg:grid-cols-[1.1fr_0.9fr]">
              <nav aria-label="Primary" data-lenis-prevent className="max-h-full overflow-y-auto no-scrollbar">
                <ul>
                  {SECTIONS.map((s, i) => (
                    <li key={s.id} className="overflow-hidden">
                      <motion.a
                        href={`#${s.id}`}
                        onClick={(e) => go(e, `#${s.id}`)}
                        onMouseEnter={() => setPreview(i)}
                        onFocus={() => setPreview(i)}
                        className="group flex items-baseline gap-5 py-[0.3rem] lg:py-1"
                        variants={{ closed: { y: '110%' }, open: { y: 0 } }}
                        transition={{ duration: 0.8, ease: [0.19, 1, 0.22, 1], delay: 0.35 + i * 0.045 }}
                      >
                        <span className="label w-7 !text-red">{s.index}</span>
                        <span className="display text-[clamp(1.9rem,6.6vh,4.4rem)] text-silver/55 transition-[color,transform] duration-500 ease-out group-hover:translate-x-3 group-hover:text-white group-focus-visible:text-white">
                          {s.label}
                        </span>
                      </motion.a>
                    </li>
                  ))}
                </ul>
              </nav>

              <motion.div
                className="relative hidden aspect-[4/3] overflow-hidden lg:block"
                variants={{ closed: { opacity: 0, clipPath: 'inset(0 100% 0 0)' }, open: { opacity: 1, clipPath: 'inset(0 0% 0 0)' } }}
                transition={{ duration: 1, ease: EASE, delay: 0.35 }}
              >
                {SECTIONS.map((s, i) => (
                  <img
                    key={s.id}
                    src={s.image}
                    alt=""
                    className={`absolute inset-0 size-full object-cover transition-[opacity,transform] duration-700 ease-out ${i === preview ? 'scale-100 opacity-100' : 'scale-110 opacity-0'}`}
                  />
                ))}
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/70 to-transparent" />
                <span className="label absolute bottom-5 left-5 !text-white">
                  {SECTIONS[preview].index} — {SECTIONS[preview].label}
                </span>
              </motion.div>

              <motion.div
                className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 lg:col-span-2"
                variants={{ closed: { opacity: 0 }, open: { opacity: 1 } }}
                transition={{ delay: 0.7 }}
              >
                <span className="label">VELOX Automotive — Modena</span>
                <button
                  type="button"
                  className="label !text-red"
                  onClick={() => {
                    setOpen(false);
                    openRequest();
                  }}
                >
                  Request an exclusive experience →
                </button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
