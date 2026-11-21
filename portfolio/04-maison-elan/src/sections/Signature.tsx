import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useReveals } from '../hooks/useReveals';
import { SIGNATURE, isRtw, type Product } from '../data/products';
import { Link } from '../lib/router';
import { Arrow } from '../components/Icons';
import { ProductCard } from '../components/ProductCard';

const FILTERS: Array<{ id: string; label: string; test: (p: Product) => boolean }> = [
  { id: 'all', label: 'All', test: () => true },
  { id: 'women', label: 'Women', test: (p) => p.wearer === 'women' && isRtw(p) },
  { id: 'men', label: 'Men', test: (p) => p.wearer === 'men' && isRtw(p) },
  { id: 'bags', label: 'Handbags', test: (p) => p.category === 'bags' },
  { id: 'shoes', label: 'Footwear', test: (p) => p.category === 'shoes' },
  { id: 'accessories', label: 'Accessories', test: (p) => p.category === 'accessories' },
];

/** E · Signature pieces: the eight pieces the house is known for, with a live filter. */
export function Signature() {
  const root = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState('all');
  useReveals(root);
  const active = FILTERS.find((f) => f.id === filter) ?? FILTERS[0];
  const pieces = SIGNATURE.filter(active.test);

  return (
    <section ref={root} id="signature" className="relative bg-ivory pb-36 pt-20 lg:pb-64 lg:pt-36" aria-labelledby="signature-title">
      <div className="gutter">
        <div className="flex items-center justify-between border-b border-ink/15 pb-5" data-fade>
          <p className="label">E · Signature pieces</p>
          <p className="label tabular text-smoke" aria-live="polite">
            {String(pieces.length).padStart(2, '0')} {pieces.length === 1 ? 'piece' : 'pieces'}
          </p>
        </div>

        <div className="mt-12 flex flex-col gap-8 lg:mt-20 lg:flex-row lg:items-end lg:justify-between">
          <h2 id="signature-title" className="display text-[clamp(2.9rem,12.5vw,5.2rem)] lg:text-[clamp(4.5rem,8vw,9.5rem)]" data-lines aria-label="The signatures">
            <span className="mask" aria-hidden="true">
              <span>
                <span className="serif-i mr-[0.1em] text-[0.68em] lowercase text-bordeaux">the</span>Signatures
              </span>
            </span>
          </h2>
          <div className="lg:pb-4" data-fade data-delay="0.15">
            <p className="label-sm mb-3 text-smoke" id="signature-filter-label">
              Show
            </p>
            <div className="-mx-0.5 flex flex-wrap gap-y-1 xl:flex-nowrap" role="group" aria-labelledby="signature-filter-label">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={filter === f.id}
                  onClick={() => setFilter(f.id)}
                  className={`relative mx-0.5 px-2.5 py-2.5 text-[0.75rem] font-medium uppercase tracking-[0.14em] transition-colors duration-300 ${filter === f.id ? 'text-ivory' : 'text-ink hover:text-bordeaux'}`}
                >
                  {filter === f.id ? <motion.span layoutId="signature-pill" className="absolute inset-0 bg-bordeaux" transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }} /> : null}
                  <span className="relative">{f.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <motion.div layout className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:mt-16 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-16" data-fade>
          <AnimatePresence mode="popLayout" initial={false}>
            {pieces.map((p) => (
              <motion.div
                key={p.id}
                layout
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              >
                <ProductCard product={p} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        <div className="mt-16 flex justify-center lg:mt-24" data-fade>
          <Link to="/boutique" className="btn btn-line">
            View the whole boutique <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}
