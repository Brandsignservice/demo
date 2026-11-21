import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useShop } from '../context/Shop';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { PRODUCTS, categoryName, formatPrice, wearerLabel } from '../data/products';
import { Link } from '../lib/router';
import { CloseIcon, SearchIcon } from './Icons';
import { Picture } from './Picture';

const EASE = [0.76, 0, 0.24, 1] as const;
const SUGGESTIONS = ['Coats', 'Bordeaux', 'Handbags', 'Tailoring', 'Cashmere', 'Silk'];

const normalise = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

/** Search across names, materials, categories and colours. */
export function SearchOverlay() {
  const { overlay, close } = useShop();
  const open = overlay === 'search';
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  useFocusTrap(panel, open, close, input);

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  const index = useMemo(
    () =>
      PRODUCTS.map((p) => ({
        product: p,
        text: normalise([p.name, p.kind, categoryName(p.category), wearerLabel(p.wearer), p.materials, p.colours.map((c) => c.name).join(' ')].join(' ')),
      })),
    [],
  );
  const terms = normalise(query).split(/\s+/).filter(Boolean);
  const results = terms.length ? index.filter((e) => terms.every((t) => e.text.includes(t))).map((e) => e.product) : [];

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-[80]">
          <motion.div className="absolute inset-0 bg-noir/45 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} onClick={close} aria-hidden="true" />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label="Search the boutique"
            className="absolute inset-x-0 top-0 flex max-h-[100dvh] flex-col bg-ivory text-ink"
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <div className="gutter flex shrink-0 items-center justify-between pt-6">
              <p className="label text-smoke">Search the boutique</p>
              <button type="button" className="-mr-2 flex h-11 items-center gap-2.5 px-2" onClick={close}>
                <span className="label">Close</span>
                <CloseIcon size={17} />
              </button>
            </div>
            <div className="gutter shrink-0 pb-6 pt-4">
              <label className="flex items-center gap-4 border-b border-ink pb-3">
                <SearchIcon size={24} className="shrink-0 text-smoke" />
                <span className="sr-only">Search for a piece, a material or a colour</span>
                <input
                  ref={input}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="A coat, a colour, a material…"
                  autoComplete="off"
                  spellCheck={false}
                  enterKeyHint="search"
                  className="serif w-full bg-transparent text-[clamp(1.5rem,4.4vw,3.2rem)] leading-tight outline-none [&::-webkit-search-cancel-button]:hidden"
                />
              </label>
            </div>

            <div className="gutter flex-1 overflow-y-auto overscroll-contain pb-10" data-lenis-prevent>
              <p className="sr-only" role="status" aria-live="polite">
                {terms.length ? `${results.length} ${results.length === 1 ? 'piece' : 'pieces'} found` : ''}
              </p>
              {terms.length === 0 ? (
                <div>
                  <p className="label-sm mb-4 text-smoke">Often asked for</p>
                  <ul className="flex flex-wrap gap-2.5">
                    {SUGGESTIONS.map((s) => (
                      <li key={s}>
                        <button type="button" className="label border border-ink/20 px-4 py-2.5 transition-colors duration-300 hover:border-bordeaux hover:bg-bordeaux hover:text-ivory" onClick={() => { setQuery(s); input.current?.focus(); }}>
                          {s}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : results.length === 0 ? (
                <div className="py-4">
                  <p className="serif text-[1.6rem] leading-tight">Nothing in the collection answers to “{query.trim()}”.</p>
                  <p className="mt-3 text-[0.9rem] text-smoke">Try a category such as coats or handbags, or a colour such as bordeaux.</p>
                </div>
              ) : (
                <ul className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 lg:grid-cols-5">
                  {results.slice(0, 10).map((p, i) => (
                    <motion.li key={p.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: Math.min(i, 6) * 0.04 }}>
                      <Link to={`/piece/${p.id}`} onNavigate={close} className="group block">
                        <div className="aspect-[3/4] overflow-hidden bg-shell">
                          <Picture src={p.colours[0].image} alt={`${p.name}.`} sizes="(min-width: 1024px) 18vw, 45vw" className="size-full object-cover transition-transform duration-[1500ms] ease-silk group-hover:scale-105" />
                        </div>
                        <p className="serif mt-3 text-[1.1rem] leading-tight">{p.name}</p>
                        <p className="mt-1 flex items-baseline justify-between gap-3 text-[0.78rem] text-smoke">
                          <span>{categoryName(p.category)}</span>
                          <span className="tabular">{formatPrice(p.price)}</span>
                        </p>
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
