import { useEffect, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useExperience } from '../context/Experience';
import { lockScroll, scrollToTarget } from '../lib/scroll';
import { LogoMark, Wordmark } from './Logo';
import { Magnetic } from './Magnetic';

export const NAV_LINKS = [
  { label: 'Design', href: '#design', index: '01' },
  { label: 'Showcase', href: '#showcase', index: '02' },
  { label: 'Technology', href: '#technology', index: '03' },
  { label: 'Performance', href: '#performance', index: '04' },
  { label: 'Collection', href: '#collection', index: '05' },
  { label: 'Specs', href: '#specs', index: '07' },
];

export function Nav() {
  const { entered, openReserve } = useExperience();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 40);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 320);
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
    const onResize = () => window.innerWidth >= 1024 && setOpen(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  const go = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const wasOpen = open;
    setOpen(false);
    // let the menu release the scroll lock before travelling
    window.setTimeout(() => scrollToTarget(href), wasOpen ? 60 : 0);
  };

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-[60]"
        initial={{ y: -90, opacity: 0 }}
        animate={{ y: entered ? (hidden && !open ? -110 : 0) : -90, opacity: entered ? 1 : 0 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: entered && !solid ? 0.5 : 0 }}
      >
        <div
          className={`absolute inset-0 -z-10 border-b transition-[background-color,border-color,backdrop-filter] duration-500 ${
            solid && !open ? 'border-white/[0.07] bg-ink/60 backdrop-blur-xl' : 'border-transparent bg-transparent'
          }`}
        />
        <nav className="wrap flex h-[4.5rem] items-center justify-between lg:h-20" aria-label="Primary">
          <a href="#top" onClick={(e) => go(e, '#top')} className="flex items-center gap-3 text-bone" aria-label="NEXORA — back to top">
            <LogoMark className="size-8" />
            <Wordmark className="text-[0.8125rem]" />
          </a>

          <ul className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 lg:flex">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={(e) => go(e, l.href)}
                  className="group relative block px-4 py-2 text-[0.8125rem] text-bone/70 transition-colors duration-300 hover:text-bone"
                >
                  {l.label}
                  <span className="absolute inset-x-4 bottom-1 h-px origin-right scale-x-0 bg-ember transition-transform duration-500 ease-expo group-hover:origin-left group-hover:scale-x-100" />
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            <Magnetic strength={0.3} className="hidden sm:inline-block">
              <button
                type="button"
                onClick={openReserve}
                className="group relative h-10 overflow-hidden rounded-full border border-ember/70 px-5 text-[0.6875rem] font-medium uppercase tracking-[0.16em] text-bone transition-colors duration-500 hover:text-ink"
              >
                <span className="absolute inset-0 -z-10 origin-bottom scale-y-0 rounded-full bg-ember transition-transform duration-500 ease-expo group-hover:scale-y-100" />
                Reserve
              </button>
            </Magnetic>
            <button
              type="button"
              className="relative grid size-10 place-items-center rounded-full border border-white/15 bg-white/[0.04] backdrop-blur-md lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((v) => !v)}
            >
              <span className={`absolute h-px w-4 bg-bone transition-transform duration-500 ease-expo ${open ? 'rotate-45' : '-translate-y-[3.5px]'}`} />
              <span className={`absolute h-px w-4 bg-bone transition-transform duration-500 ease-expo ${open ? '-rotate-45' : 'translate-y-[3.5px]'}`} />
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-[55] flex flex-col bg-ink/95 backdrop-blur-2xl lg:hidden"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
          >
            <div
              className="pointer-events-none absolute inset-0"
              style={{ background: 'radial-gradient(80% 50% at 80% 100%, rgba(255,90,31,0.22), transparent 70%)' }}
            />
            <ul className="wrap relative mt-24 flex flex-1 flex-col justify-center gap-1 overflow-y-auto py-6">
              {NAV_LINKS.map((l, i) => (
                <li key={l.href} className="overflow-hidden border-b border-white/[0.07]">
                  <motion.a
                    href={l.href}
                    onClick={(e) => go(e, l.href)}
                    className="flex items-baseline justify-between py-3.5"
                    initial={{ y: '110%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '110%', transition: { duration: 0.3 } }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.25 + i * 0.06 }}
                  >
                    <span className="display text-[clamp(2rem,10vw,3.25rem)]">{l.label}</span>
                    <span className="eyebrow">{l.index}</span>
                  </motion.a>
                </li>
              ))}
            </ul>
            <motion.div
              className="wrap relative flex items-center justify-between pb-8 pt-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.7 } }}
              exit={{ opacity: 0 }}
            >
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  openReserve();
                }}
                className="h-12 rounded-full bg-ember px-7 text-[0.6875rem] font-medium uppercase tracking-[0.16em] text-ink"
              >
                Reserve Series One
              </button>
              <span className="eyebrow">From $1,290</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
