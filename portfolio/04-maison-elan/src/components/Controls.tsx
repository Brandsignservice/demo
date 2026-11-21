import { motion } from 'framer-motion';
import { MAX_QTY, useShop } from '../context/Shop';
import { ONE_SIZE, type Colour, type Product } from '../data/products';
import { HeartIcon, MinusIcon, PlusIcon } from './Icons';

/** Colour swatches as a radio group. */
export function Swatches({
  product,
  value,
  onChange,
  size = 'md',
  showName = false,
}: {
  product: Product;
  value: string;
  onChange: (colour: Colour) => void;
  size?: 'sm' | 'md';
  showName?: boolean;
}) {
  const dim = size === 'sm' ? 'size-[1.05rem]' : 'size-7';
  const move = (dir: number) => {
    const i = product.colours.findIndex((c) => c.id === value);
    const next = product.colours[(i + dir + product.colours.length) % product.colours.length];
    onChange(next);
  };
  return (
    <div role="radiogroup" aria-label={`Colour of ${product.name}`} className="flex flex-wrap items-center gap-2.5">
      {product.colours.map((colour) => {
        const selected = colour.id === value;
        return (
          <button
            key={colour.id}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={colour.name}
            title={colour.name}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(colour)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                e.preventDefault();
                move(1);
                (e.currentTarget.nextElementSibling as HTMLElement | null ?? (e.currentTarget.parentElement?.firstElementChild as HTMLElement | null))?.focus();
              } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                e.preventDefault();
                move(-1);
                (e.currentTarget.previousElementSibling as HTMLElement | null ?? (e.currentTarget.parentElement?.lastElementChild as HTMLElement | null))?.focus();
              }
            }}
            className={`relative ${dim} rounded-full transition-transform duration-300 ${size === 'md' ? 'p-[3px]' : 'p-[2px]'} ${selected ? 'ring-1 ring-current ring-offset-0' : 'ring-1 ring-transparent hover:ring-current/40'}`}
          >
            <span className="block size-full rounded-full border border-ink/15" style={{ backgroundColor: colour.hex }} />
          </button>
        );
      })}
      {showName ? <span className="label ml-1 text-smoke">{product.colours.find((c) => c.id === value)?.name}</span> : null}
    </div>
  );
}

/** Size buttons as a radio group. Sold-out sizes stay visible but cannot be chosen. */
export function SizePicker({
  product,
  value,
  onChange,
  invalid = false,
  compact = false,
  describedBy,
}: {
  product: Product;
  value: string | null;
  onChange: (size: string) => void;
  invalid?: boolean;
  compact?: boolean;
  describedBy?: string;
}) {
  if (product.sizes.length === 1 && product.sizes[0] === ONE_SIZE) {
    return <p className="label text-smoke">One size</p>;
  }
  return (
    <div role="radiogroup" aria-label={`Size, ${product.sizeSystem}`} aria-invalid={invalid || undefined} aria-describedby={describedBy} className={`flex flex-wrap ${compact ? 'gap-1.5' : 'gap-2'}`}>
      {product.sizes.map((size) => {
        const out = product.soldOut?.includes(size) ?? false;
        const selected = value === size;
        return (
          <button
            key={size}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={out ? `${size}, sold out` : size}
            disabled={out}
            onClick={() => onChange(size)}
            className={`tabular relative flex items-center justify-center border text-[0.8125rem] font-medium tracking-wide transition-colors duration-300 ${compact ? 'h-9 min-w-9 px-2' : 'h-12 min-w-12 px-3'} ${
              selected ? 'border-bordeaux bg-bordeaux text-ivory' : out ? 'border-current/15 text-current/35' : `${invalid ? 'border-wine' : 'border-current/25'} hover:border-current`
            }`}
          >
            {size}
            {out ? <span className="absolute inset-x-1 top-1/2 h-px -rotate-[24deg] bg-current/40" aria-hidden="true" /> : null}
          </button>
        );
      })}
    </div>
  );
}

/** − 1 + stepper. */
export function Quantity({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  return (
    <div className="inline-flex h-10 items-center border border-ink/20" role="group" aria-label={`Quantity of ${label}`}>
      <button type="button" className="flex size-10 items-center justify-center disabled:opacity-30" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity">
        <MinusIcon size={13} />
      </button>
      <span className="tabular w-7 text-center text-sm" aria-live="polite">
        {value}
      </span>
      <button type="button" className="flex size-10 items-center justify-center disabled:opacity-30" onClick={() => onChange(value + 1)} disabled={value >= MAX_QTY} aria-label="Increase quantity">
        <PlusIcon size={13} />
      </button>
    </div>
  );
}

/** Heart toggle for the wishlist. */
export function WishButton({ product, className = '', withLabel = false }: { product: Product; className?: string; withLabel?: boolean }) {
  const { isWished, toggleWish } = useShop();
  const wished = isWished(product.id);
  return (
    <button
      type="button"
      aria-pressed={wished}
      aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWish(product.id);
      }}
      className={`group/wish inline-flex items-center justify-center gap-3 ${className}`}
    >
      <motion.span key={String(wished)} initial={{ scale: wished ? 0.6 : 1 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 13 }} className={`flex ${wished ? 'text-bordeaux' : ''}`}>
        <HeartIcon size={19} filled={wished} />
      </motion.span>
      {withLabel ? <span className="label">{wished ? 'Saved' : 'Save to wishlist'}</span> : null}
    </button>
  );
}
