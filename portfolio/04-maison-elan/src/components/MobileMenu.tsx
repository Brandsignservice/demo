import { useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useShop } from '../context/Shop';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { Link } from '../lib/router';
import { CONCEPT_NOTE, NAV, NOTICES } from '../data/content';
import { CloseIcon } from './Icons';
import { Monogram } from './Monogram';

const EASE = [0.76, 0, 0.24, 1] as const;

/** Full-screen navigation for small screens: a burgundy page with the sections set large. */
export function MobileMenu() {
  const { overlay, close, open, showNotice, wishlist, count } = useShop();
  const isOpen = overlay === 'menu';
  const panel = useRef<HTMLDivElement>(null);
  useFocusTrap(panel, isOpen, close);

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          ref={panel}
          id="site-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-[70] flex flex-col bg-bordeaux text-ivory"
          initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
          animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
          transition={{ duration: 0.75, ease: EASE }}
          data-lenis-prevent
        >
          <div className="gutter flex h-16 shrink-0 items-center justify-between">
            <Monogram className="h-8 w-auto text-champagne-light" />
            <button type="button" className="-mr-2 flex h-11 items-center gap-3 px-2" onClick={close}>
              <span className="label">Close</span>
              <CloseIcon size={18} />
            </button>
          </div>

          <div className="gutter flex-1 overflow-y-auto overscroll-contain pb-10 pt-6">
            <nav aria-label="Sections">
              <ul>
                {NAV.map((item, i) => (
                  <li key={item.to} className="overflow-hidden border-b border-ivory/15">
                    <motion.div initial={{ y: '105%' }} animate={{ y: 0 }} exit={{ y: '105%', transition: { duration: 0.3 } }} transition={{ duration: 0.9, delay: 0.25 + i * 0.06, ease: [0.22, 1, 0.36, 1] }}>
                      <Link to={item.to} onNavigate={close} className="flex items-baseline justify-between py-4">
                        <span className="serif text-[clamp(2.3rem,11vw,3.4rem)] leading-none">{item.label}</span>
                        <span className="label-sm tabular text-champagne-light">{String(i + 1).padStart(2, '0')}</span>
                      </Link>
                    </motion.div>
                  </li>
                ))}
              </ul>
            </nav>

            <motion.div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-4" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.7 }}>
              <Link to="/boutique" onNavigate={close} className="label py-2">
                The boutique
              </Link>
              <button type="button" className="label py-2 text-left" onClick={() => open('search')}>
                Search
              </button>
              <button type="button" className="label tabular py-2 text-left" onClick={() => open('wishlist')}>
                Wishlist ({wishlist.length})
              </button>
              <button type="button" className="label tabular py-2 text-left" onClick={() => open('bag')}>
                Bag ({count})
              </button>
              <button type="button" className="label py-2 text-left" onClick={() => showNotice(NOTICES.contact)}>
                Contact
              </button>
              <button type="button" className="label py-2 text-left" onClick={() => showNotice(NOTICES.sizes)}>
                Size guide
              </button>
            </motion.div>

            <motion.p className="mt-10 max-w-sm text-[0.8rem] leading-relaxed text-ivory/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.85 }}>
              {CONCEPT_NOTE}
            </motion.p>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
