import { useEffect, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { NAV, useSite } from '../context/Site';
import { lockScroll, scrollToTarget } from '../lib/scroll';

const SOFT = [0.22, 1, 0.36, 1] as const;
const CURTAIN = [0.76, 0, 0.24, 1] as const;

export function Nav() {
  const { entered } = useSite();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [overHero, setOverHero] = useState(true);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setOverHero(y < window.innerHeight * 0.82);
      if (Math.abs(y - last) > 8) {
        setHidden(y > last && y > 500);
        last = y;
      }
    };
    onScroll();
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
    window.setTimeout(() => scrollToTarget(href), wasOpen ? 120 : 0);
  };

  const light = overHero && !open;

  return (
    <>
      <motion.header
        className={`fixed inset-x-0 top-0 z-[60] transition-colors duration-700 ${light ? 'text-ivory' : 'text-charcoal'}`}
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: entered ? (hidden && !open ? -110 : 0) : -40, opacity: entered ? 1 : 0 }}
        transition={{ duration: 1.2, ease: SOFT, delay: entered && !hidden ? 0.3 : 0 }}
      >
        <div className={`absolute inset-0 -z-10 transition-opacity duration-700 ${light || open ? 'opacity-0' : 'opacity-100'}`} aria-hidden="true">
          <div className="absolute inset-0 bg-ivory/90 backdrop-blur-md" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-charcoal/10" />
        </div>
        <nav className="frame grid h-[4.5rem] grid-cols-3 items-center lg:h-24" aria-label="Primary">
          <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="site-menu" className="group flex items-center gap-4 justify-self-start py-2">
            <span className="relative block h-2.5 w-7" aria-hidden="true">
              <span className={`absolute left-0 top-0 h-px w-7 bg-current transition-transform duration-700 ease-soft ${open ? 'translate-y-[5px] rotate-[16deg]' : ''}`} />
              <span className={`absolute left-0 bottom-0 h-px bg-current transition-all duration-700 ease-soft ${open ? 'w-7 -translate-y-[4px] -rotate-[16deg]' : 'w-4 group-hover:w-7'}`} />
            </span>
            <span className="caption">{open ? 'Close' : 'Menu'}</span>
          </button>
          <a href="#top" onClick={(e) => go(e, '#top')} aria-label="ATELIER — back to top" className="display-caps justify-self-center text-[1.35rem] tracking-[0.42em] lg:text-[1.6rem]">
            <span className="pl-[0.42em]">Atelier</span>
          </a>
          <a href="#contact" onClick={(e) => go(e, '#contact')} className="caption link justify-self-end">
            Let&rsquo;s talk
          </a>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className="fixed inset-0 z-[55] overflow-hidden bg-ivory text-charcoal"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 1.1, ease: CURTAIN }}
          >
            <div className="frame grid h-full grid-cols-1 gap-10 pb-10 pt-28 lg:grid-cols-12 lg:pt-36">
              <nav aria-label="Sections" data-lenis-prevent className="overflow-y-auto lg:col-span-7">
                <ul>
                  {NAV.map((n, i) => (
                    <li key={n.id} className="overflow-hidden border-b border-charcoal/10">
                      <motion.a
                        href={`#${n.id}`}
                        onClick={(e) => go(e, `#${n.id}`)}
                        className="group flex items-baseline gap-6 py-3 lg:py-4"
                        initial={{ y: '105%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '105%', transition: { duration: 0.5, ease: SOFT } }}
                        transition={{ duration: 1.3, ease: SOFT, delay: 0.35 + i * 0.07 }}
                      >
                        <span className="caption w-8 text-bronze">{n.index}</span>
                        <span className="display text-[clamp(2.2rem,6vh,4.2rem)] transition-[letter-spacing,color] duration-700 ease-soft group-hover:italic group-hover:text-bronze-deep">{n.label}</span>
                      </motion.a>
                    </li>
                  ))}
                </ul>
              </nav>
              <motion.aside
                className="flex flex-col justify-end gap-8 lg:col-span-4 lg:col-start-9"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.2, ease: SOFT, delay: 0.7 }}
              >
                <div className="relative hidden aspect-[4/5] overflow-hidden bg-cream lg:block">
                  <img src="/images/mat-stone-550.webp" alt="" className="absolute inset-0 size-full object-cover" style={{ animation: 'breathe 18s ease-in-out infinite' }} />
                </div>
                <div className="grid grid-cols-2 gap-6 text-[0.95rem] leading-relaxed text-ink">
                  <p>
                    <span className="caption mb-2 block text-stone">Lisbon</span>
                    Rua das Flores 28
                    <br />
                    1200-195 Lisboa
                  </p>
                  <p>
                    <span className="caption mb-2 block text-stone">Enquiries</span>
                    <a href="mailto:studio@atelier.example" className="link">
                      studio@atelier.example
                    </a>
                  </p>
                </div>
              </motion.aside>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
