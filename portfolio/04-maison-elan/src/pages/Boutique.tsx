import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useReveals } from '../hooks/useReveals';
import { COLLECTION_NO, SEASON } from '../data/content';
import { CATEGORIES, PRODUCTS, type CategoryId, type Product } from '../data/products';
import { Link, useRouter } from '../lib/router';
import { ChevronIcon, CloseIcon, Arrow } from '../components/Icons';
import { Picture } from '../components/Picture';
import { ProductCard } from '../components/ProductCard';

const WEARERS = [
  { id: '', label: 'Everyone' },
  { id: 'women', label: 'Women' },
  { id: 'men', label: 'Men' },
] as const;

const COLOURS = [
  { id: 'bordeaux', name: 'Bordeaux', hex: '#5b1422' },
  { id: 'noir', name: 'Noir', hex: '#151112' },
  { id: 'ivoire', name: 'Ivoire', hex: '#efe5d3' },
  { id: 'champagne', name: 'Champagne', hex: '#c9aa76' },
  { id: 'ambre', name: 'Ambre', hex: '#7c4a22' },
];

const SORTS = [
  { id: '', label: 'As the house shows it' },
  { id: 'price-asc', label: 'Price, low to high' },
  { id: 'price-desc', label: 'Price, high to low' },
  { id: 'name', label: 'Name, A to Z' },
];

const TITLES: Record<string, string> = { women: 'For women', men: 'For men' };

/** The boutique: every piece, with filters kept in the address so a selection can be shared. */
export function Boutique() {
  const root = useRef<HTMLDivElement>(null);
  const { query, navigate } = useRouter();
  const [panel, setPanel] = useState(false);
  useReveals(root);

  const wearer = query.get('for') === 'women' || query.get('for') === 'men' ? (query.get('for') as 'women' | 'men') : '';
  const category = CATEGORIES.some((c) => c.id === query.get('category')) ? (query.get('category') as CategoryId) : '';
  const colour = COLOURS.some((c) => c.id === query.get('colour')) ? query.get('colour')! : '';
  const sort = SORTS.some((s) => s.id === query.get('sort')) ? query.get('sort')! : '';

  const set = (patch: Record<string, string>) => {
    const next = new URLSearchParams(query);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    const qs = next.toString();
    navigate(`/boutique${qs ? `?${qs}` : ''}`, { replace: true, scroll: false });
  };

  const pieces = useMemo(() => {
    let list: Product[] = PRODUCTS.filter((p) => {
      if (wearer && p.wearer !== wearer && p.wearer !== 'all') return false;
      if (category && p.category !== category) return false;
      if (colour && !p.colours.some((c) => c.id === colour)) return false;
      return true;
    });
    if (sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    else if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
    return list;
  }, [wearer, category, colour, sort]);

  const activeCount = [wearer, category, colour].filter(Boolean).length;
  const unfiltered = activeCount === 0 && !sort;
  // categories that still have pieces for the chosen wearer, so no chip leads to an empty room
  const available = new Set(PRODUCTS.filter((p) => !wearer || p.wearer === wearer || p.wearer === 'all').map((p) => p.category));
  const heading = category ? CATEGORIES.find((c) => c.id === category)!.name : wearer ? TITLES[wearer] : 'The Boutique';

  return (
    <div ref={root} className="bg-ivory pb-24 pt-32 lg:pb-40 lg:pt-44">
      <div className="gutter">
        <nav aria-label="Breadcrumb" data-fade>
          <ol className="label-sm flex items-center gap-3 text-smoke">
            <li>
              <Link to="/" className="draw hover:text-ink">
                Maison Élan
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink">
              The Boutique
            </li>
          </ol>
        </nav>

        <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-8 lg:mt-10 lg:grid-cols-12 lg:items-end">
          <h1 className="display text-[clamp(2.9rem,12.4vw,6rem)] lg:col-span-8 lg:text-[clamp(4.5rem,7.5vw,9.4rem)]" data-lines>
            <span className="mask">
              <span>{heading}</span>
            </span>
          </h1>
          <p className="body max-w-md text-ink/75 lg:col-span-4 lg:pb-4" data-fade data-delay="0.15">
            {COLLECTION_NO}, The Art of Being. {SEASON}. Every piece is made in Paris in small numbers, and shown here in the colours of the season.
          </p>
        </div>

        {/* filters */}
        <div className="mt-12 border-y border-ink/15 lg:mt-16" data-fade data-delay="0.2">
          <div className="flex items-center justify-between py-4 lg:hidden">
            <button type="button" className="label flex items-center gap-3" aria-expanded={panel} aria-controls="boutique-filters" onClick={() => setPanel((v) => !v)}>
              Filter &amp; sort{activeCount ? ` (${activeCount})` : ''}
              <ChevronIcon size={14} className={`transition-transform duration-500 ${panel ? 'rotate-180' : ''}`} />
            </button>
            <p className="label tabular text-smoke">
              {String(pieces.length).padStart(2, '0')} {pieces.length === 1 ? 'piece' : 'pieces'}
            </p>
          </div>

          <div id="boutique-filters" className={`grid transition-[grid-template-rows] duration-700 ease-couture lg:!grid-rows-[1fr] ${panel ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
            <div className="overflow-hidden">
              <div className="grid grid-cols-1 gap-x-10 gap-y-7 pb-7 pt-2 lg:grid-cols-12 lg:items-start lg:py-7">
                <fieldset className="lg:col-span-3">
                  <legend className="label-sm mb-3 text-smoke">For</legend>
                  <div className="flex flex-wrap gap-2">
                    {WEARERS.map((w) => (
                      <button
                        key={w.id || 'all'}
                        type="button"
                        aria-pressed={wearer === w.id}
                        onClick={() => set({ for: w.id, category: w.id && category && !PRODUCTS.some((p) => p.category === category && (p.wearer === w.id || p.wearer === 'all')) ? '' : category })}
                        className={`border px-4 py-2.5 text-[0.75rem] font-medium uppercase tracking-[0.16em] transition-colors duration-300 ${wearer === w.id ? 'border-bordeaux bg-bordeaux text-ivory' : 'border-ink/20 hover:border-ink'}`}
                      >
                        {w.label}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="lg:col-span-5">
                  <legend className="label-sm mb-3 text-smoke">Category</legend>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      aria-pressed={category === ''}
                      onClick={() => set({ category: '' })}
                      className={`border px-4 py-2.5 text-[0.75rem] font-medium uppercase tracking-[0.16em] transition-colors duration-300 ${category === '' ? 'border-bordeaux bg-bordeaux text-ivory' : 'border-ink/20 hover:border-ink'}`}
                    >
                      All
                    </button>
                    {CATEGORIES.filter((c) => available.has(c.id)).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        aria-pressed={category === c.id}
                        onClick={() => set({ category: category === c.id ? '' : c.id })}
                        className={`border px-4 py-2.5 text-[0.75rem] font-medium uppercase tracking-[0.16em] transition-colors duration-300 ${category === c.id ? 'border-bordeaux bg-bordeaux text-ivory' : 'border-ink/20 hover:border-ink'}`}
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="lg:col-span-2">
                  <legend className="label-sm mb-3 text-smoke">Colour</legend>
                  <div className="flex flex-wrap gap-1.5">
                    {COLOURS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        aria-pressed={colour === c.id}
                        aria-label={c.name}
                        title={c.name}
                        onClick={() => set({ colour: colour === c.id ? '' : c.id })}
                        className={`size-8 rounded-full p-[3px] ring-1 transition-shadow duration-300 ${colour === c.id ? 'ring-ink' : 'ring-transparent hover:ring-ink/40'}`}
                      >
                        <span className="block size-full rounded-full border border-ink/15" style={{ backgroundColor: c.hex }} />
                      </button>
                    ))}
                  </div>
                </fieldset>

                <div className="lg:col-span-2">
                  <label htmlFor="boutique-sort" className="label-sm mb-3 block text-smoke">
                    Sort
                  </label>
                  <div className="relative">
                    <select
                      id="boutique-sort"
                      value={sort}
                      onChange={(e) => set({ sort: e.target.value })}
                      className="h-[2.6rem] w-full appearance-none rounded-none border border-ink/20 bg-transparent pl-4 pr-10 text-[0.82rem] transition-colors hover:border-ink"
                    >
                      {SORTS.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    <ChevronIcon size={14} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex min-h-8 items-center justify-between gap-6">
          <p className="label tabular hidden text-smoke lg:block" role="status" aria-live="polite">
            {String(pieces.length).padStart(2, '0')} {pieces.length === 1 ? 'piece' : 'pieces'}
            {colour ? ` in ${COLOURS.find((c) => c.id === colour)!.name}` : ''}
          </p>
          {activeCount || sort ? (
            <button type="button" className="label group flex items-center gap-2.5 text-bordeaux" onClick={() => navigate('/boutique', { replace: true, scroll: false })}>
              <CloseIcon size={13} />
              <span className="drawn">Clear all</span>
            </button>
          ) : (
            <span />
          )}
        </div>

        {pieces.length === 0 ? (
          <div className="mx-auto max-w-xl py-24 text-center">
            <p className="serif text-[clamp(1.8rem,4vw,2.8rem)] leading-tight">
              Nothing in the collection matches <span className="serif-i text-bordeaux">that combination.</span>
            </p>
            <p className="body mt-5 text-smoke">Try one filter fewer, or see everything the house has made this season.</p>
            <button type="button" className="btn btn-solid mt-8" onClick={() => navigate('/boutique', { replace: true, scroll: false })}>
              Show every piece
            </button>
          </div>
        ) : (
          <motion.div layout className="mt-8 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 md:grid-cols-3 lg:mt-10 lg:gap-x-8 lg:gap-y-20 xl:grid-cols-4">
            <AnimatePresence mode="popLayout" initial={false}>
              {pieces.flatMap((p, i) => {
                const card = (
                  <motion.div
                    key={p.id}
                    layout
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: Math.min(i, 8) * 0.03 }}
                  >
                    <ProductCard key={`${p.id}-${colour}`} product={p} colourId={colour || undefined} priority={i < 4} />
                  </motion.div>
                );
                if (!unfiltered || i !== 7) return [card];
                return [
                  card,
                  <motion.figure key="interlude" layout className="group relative col-span-2 hidden overflow-hidden bg-noir text-ivory md:block" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
                    <Picture src="/images/campaign-duo" alt="A woman in an ivory suit and a man in a burgundy knit seated on a long burgundy velvet sofa." sizes="50vw" className="absolute inset-0 size-full object-cover opacity-90 transition-transform duration-[2400ms] ease-silk group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-noir/75 via-noir/10 to-transparent" aria-hidden="true" />
                    <figcaption className="absolute inset-x-0 bottom-0 p-8">
                      <p className="label-sm text-champagne-light">The campaign · III</p>
                      <p className="serif mt-3 max-w-md text-[2rem] leading-[1.05]">
                        Two people, one afternoon, <span className="serif-i">nothing to prove.</span>
                      </p>
                      <Link to="/#campaign" className="label group/link mt-5 inline-flex items-center gap-3">
                        <span className="drawn">See the campaign</span>
                        <Arrow className="transition-transform duration-500 group-hover/link:translate-x-1.5" />
                      </Link>
                    </figcaption>
                  </motion.figure>,
                ];
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
}
