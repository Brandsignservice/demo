import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useShop } from '../context/Shop';
import { ONE_SIZE, formatPrice, type Product } from '../data/products';
import { Link } from '../lib/router';
import { Swatches, WishButton } from './Controls';
import { PlusIcon, CloseIcon } from './Icons';
import { Picture } from './Picture';

interface ProductCardProps {
  product: Product;
  /** `sizes` attribute for the photograph */
  sizes?: string;
  priority?: boolean;
  /** start on a specific colourway */
  colourId?: string;
  className?: string;
}

/**
 * A piece in a grid: photograph, wishlist heart, colourways and a quick-add panel
 * that appears on hover or focus (and behind a + button on touch screens).
 */
export function ProductCard({ product, sizes = '(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw', priority, colourId, className = '' }: ProductCardProps) {
  const { addToBag } = useShop();
  const [colour, setColour] = useState(() => product.colours.find((c) => c.id === colourId) ?? product.colours[0]);
  const [quick, setQuick] = useState(false);
  const [added, setAdded] = useState<string | null>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const oneSize = product.sizes.length === 1 && product.sizes[0] === ONE_SIZE;
  const href = `/piece/${product.id}${colour.id !== product.colours[0].id ? `?colour=${colour.id}` : ''}`;

  const add = (size: string) => {
    addToBag(product.id, colour.id, size);
    setAdded(size);
    setQuick(false);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(null), 2200);
  };

  return (
    <article className={`group/card relative ${className}`}>
      <div className="relative aspect-[3/4] overflow-hidden bg-shell">
        <Link to={href} className="block size-full" aria-label={`${product.name}, ${formatPrice(product.price)}. View piece`}>
          <AnimatePresence initial={false}>
            <motion.div key={colour.id} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: 'easeInOut' }}>
              <Picture
                src={colour.image}
                alt={`${product.name} in ${colour.name}: ${product.kind.toLowerCase()}.`}
                sizes={sizes}
                priority={priority}
                className="size-full object-cover transition-transform duration-[1800ms] ease-silk group-hover/card:scale-[1.045]"
              />
            </motion.div>
          </AnimatePresence>
        </Link>

        {product.isNew ? <span className="label-sm pointer-events-none absolute left-4 top-4 text-ink">New</span> : null}
        <WishButton product={product} className="absolute right-1.5 top-1.5 size-11 text-ink" />

        {/* quick add */}
        <div
          className={`absolute inset-x-0 bottom-0 bg-ivory/95 px-4 pb-4 pt-3.5 text-ink backdrop-blur-sm transition-transform duration-500 ease-couture ${
            quick ? 'translate-y-0' : 'translate-y-full group-hover/card:translate-y-0 group-focus-within/card:translate-y-0'
          }`}
        >
          <div className="mb-2.5 flex items-center justify-between">
            <p className="label-sm text-smoke">Quick add · {colour.name}</p>
            <button type="button" className="-mr-1 flex size-7 items-center justify-center [@media(hover:hover)]:hidden" onClick={() => setQuick(false)} aria-label="Close quick add">
              <CloseIcon size={14} />
            </button>
          </div>
          {oneSize ? (
            <button type="button" className="btn btn-solid h-10 min-h-0 w-full" onClick={() => add(ONE_SIZE)}>
              Add to bag
            </button>
          ) : (
            <div className="flex flex-wrap gap-1.5" role="group" aria-label={`Add ${product.name} to bag in size`}>
              {product.sizes.map((size) => {
                const out = product.soldOut?.includes(size) ?? false;
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={out}
                    aria-label={out ? `Size ${size}, sold out` : `Add size ${size} to bag`}
                    onClick={() => add(size)}
                    className={`tabular relative flex h-9 min-w-9 flex-1 items-center justify-center border px-1.5 text-[0.78rem] font-medium transition-colors duration-300 ${
                      out ? 'border-ink/10 text-ink/30' : 'border-ink/25 hover:border-bordeaux hover:bg-bordeaux hover:text-ivory'
                    }`}
                  >
                    {size}
                    {out ? <span className="absolute inset-x-1 top-1/2 h-px -rotate-[24deg] bg-ink/30" aria-hidden="true" /> : null}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* touch screens have no hover: offer the panel behind a button */}
        <button
          type="button"
          className={`absolute bottom-3 right-3 flex size-10 items-center justify-center rounded-full bg-ivory/95 text-ink shadow-sm transition-opacity duration-300 [@media(hover:hover)]:hidden ${quick ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
          onClick={() => setQuick(true)}
          aria-label={`Quick add ${product.name}`}
          aria-expanded={quick}
        >
          <PlusIcon size={15} />
        </button>

        <AnimatePresence>
          {added ? (
            <motion.p
              className="label-sm pointer-events-none absolute inset-x-0 top-0 bg-bordeaux py-2.5 text-center text-ivory"
              initial={{ y: '-100%' }}
              animate={{ y: 0 }}
              exit={{ y: '-100%' }}
              transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
              aria-hidden="true"
            >
              Added to your bag
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>

      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="serif text-[1.2rem] leading-tight sm:text-[1.35rem]">
            <Link to={href} className="draw">
              {product.name}
            </Link>
          </h3>
          <p className="mt-1.5 line-clamp-2 text-[0.82rem] leading-snug opacity-60">{product.kind}</p>
        </div>
        <p className="tabular shrink-0 pt-1 text-[0.85rem] font-medium tracking-wide">{formatPrice(product.price)}</p>
      </div>
      <div className="mt-3.5 flex items-center justify-between gap-4">
        <Swatches product={product} value={colour.id} onChange={setColour} size="sm" />
        <Link to={href} className="label-sm draw shrink-0 opacity-70 transition-opacity hover:opacity-100">
          View piece
        </Link>
      </div>
    </article>
  );
}
