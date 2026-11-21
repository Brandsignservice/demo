import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useShop } from '../context/Shop';
import { useReveals } from '../hooks/useReveals';
import { NOTICES } from '../data/content';
import { ONE_SIZE, PRODUCTS, categoryName, formatPrice, wearerLabel, type Product } from '../data/products';
import { Link, useRouter } from '../lib/router';
import { Quantity, SizePicker, Swatches, WishButton } from '../components/Controls';
import { Arrow, ChevronIcon } from '../components/Icons';
import { Picture, imageInfo } from '../components/Picture';
import { ProductCard } from '../components/ProductCard';

function related(product: Product) {
  const others = PRODUCTS.filter((p) => p.id !== product.id);
  const sameWearer = others.filter((p) => p.wearer === product.wearer || p.wearer === 'all' || product.wearer === 'all');
  const complement = sameWearer.filter((p) => p.category !== product.category);
  const same = sameWearer.filter((p) => p.category === product.category);
  // one from the same category, the rest to complete a look
  return [...complement.filter((p) => p.signature), ...complement.filter((p) => !p.signature), ...same].slice(0, 4);
}

function Section({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div className="border-b border-ink/15">
      <h3>
        <button type="button" className="flex w-full items-center justify-between py-5 text-left" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}>
          <span className="label">{title}</span>
          <ChevronIcon size={15} className={`transition-transform duration-500 ease-couture ${open ? 'rotate-180' : ''}`} />
        </button>
      </h3>
      <div id={id} role="region" aria-label={title} className={`grid transition-[grid-template-rows] duration-600 ease-couture ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          <div className={`pb-6 text-[0.92rem] leading-relaxed text-ink/75 transition-opacity duration-500 ${open ? 'opacity-100' : 'opacity-0'}`} inert={!open}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

/** A piece: gallery, colour and size selection, add to bag, and the details a client would ask about. */
export function Piece({ product }: { product: Product }) {
  const root = useRef<HTMLDivElement>(null);
  const { query, navigate } = useRouter();
  const { addToBag, showNotice } = useShop();
  const oneSize = product.sizes.length === 1 && product.sizes[0] === ONE_SIZE;
  const colour = product.colours.find((c) => c.id === query.get('colour')) ?? product.colours[0];
  const [size, setSize] = useState<string | null>(oneSize ? ONE_SIZE : null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState(false);
  const [slide, setSlide] = useState(0);
  const [barVisible, setBarVisible] = useState(false);
  const sizeBlock = useRef<HTMLDivElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const errorId = useId();
  useReveals(root);

  useEffect(() => {
    document.title = `${product.name} — MAISON ÉLAN`;
  }, [product.name]);

  // Mobile: show a compact add bar once the main button has scrolled out of view.
  useEffect(() => {
    const el = addButton.current;
    if (!el) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      setBarVisible(el.getBoundingClientRect().bottom < 0);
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

  const gallery = [
    { src: colour.image, alt: `${product.name} in ${colour.name}, full view.`, label: 'Full view' },
    { src: `${colour.image}-zoom`, alt: `${product.name} in ${colour.name}, detail.`, label: 'Detail' },
    ...(product.alternate && colour.id === product.colours[0].id ? [{ src: product.alternate, alt: `${product.name} in ${colour.name}, worn open.`, label: 'Worn' }] : []),
    { src: product.look, alt: product.lookCaption, label: 'The look' },
  ].filter((g) => imageInfo(g.src));

  const chooseColour = (id: string) => {
    navigate(`/piece/${product.id}${id !== product.colours[0].id ? `?colour=${id}` : ''}`, { replace: true, scroll: false });
    setSlide(0);
    rail.current?.scrollTo({ left: 0 });
  };

  const add = () => {
    if (!size) {
      setError(true);
      sizeBlock.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      window.setTimeout(() => sizeBlock.current?.querySelector<HTMLElement>('button:not([disabled])')?.focus({ preventScroll: true }), 350);
      return;
    }
    addToBag(product.id, colour.id, size, qty);
    setQty(1);
  };

  const onRailScroll = () => {
    const el = rail.current;
    if (!el) return;
    setSlide(Math.round(el.scrollLeft / el.clientWidth));
  };

  const also = related(product);

  return (
    <div ref={root} className="bg-ivory pt-24 lg:pt-36">
      <div className="gutter">
        <nav aria-label="Breadcrumb" className="hidden lg:block" data-fade>
          <ol className="label-sm flex items-center gap-3 text-smoke">
            <li>
              <Link to="/boutique" className="draw hover:text-ink">
                The Boutique
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link to={`/boutique?category=${product.category}`} className="draw hover:text-ink">
                {categoryName(product.category)}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink">
              {product.name}
            </li>
          </ol>
        </nav>
      </div>

      <div className="mt-0 grid grid-cols-1 gap-x-8 lg:gutter lg:mt-8 lg:grid-cols-12">
        {/* gallery */}
        <div className="lg:col-span-7">
          {/* small screens: one photograph at a time */}
          <div className="relative lg:hidden">
            <div ref={rail} onScroll={onRailScroll} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto" aria-label={`Photographs of ${product.name}`} tabIndex={0} data-lenis-prevent-touch>
              {gallery.map((g, i) => (
                <div key={g.src} className="aspect-[3/4] w-full shrink-0 snap-center overflow-hidden bg-shell">
                  <Picture src={g.src} alt={g.alt} sizes="100vw" priority={i === 0} className="size-full object-cover" />
                </div>
              ))}
            </div>
            <p className="label-sm tabular absolute bottom-4 left-5 bg-ivory/90 px-2.5 py-1.5 text-ink" aria-hidden="true">
              {String(slide + 1).padStart(2, '0')} / {String(gallery.length).padStart(2, '0')} · {gallery[Math.min(slide, gallery.length - 1)].label}
            </p>
          </div>

          {/* wide screens: the photographs laid out as a spread */}
          <div className="hidden grid-cols-2 gap-4 lg:grid xl:gap-6">
            <AnimatePresence mode="popLayout" initial={false}>
              {gallery.map((g, i) => (
                <motion.figure
                  key={g.src}
                  className={`relative overflow-hidden bg-shell ${i === 0 ? 'col-span-2 aspect-[4/5]' : gallery.length === 3 && i === 2 ? 'aspect-[3/4]' : gallery.length === 4 && i === 3 ? 'col-span-2 aspect-[16/10]' : 'aspect-[3/4]'}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.7, ease: 'easeInOut' }}
                >
                  <Picture src={g.src} alt={g.alt} sizes={i === 0 ? '56vw' : '28vw'} priority={i === 0} className="size-full object-cover" style={i === 0 ? { objectPosition: '50% 30%' } : undefined} />
                  <figcaption className="label-sm absolute bottom-4 left-4 bg-ivory/90 px-2.5 py-1.5 text-ink">{i === gallery.length - 1 ? product.lookCaption : g.label}</figcaption>
                </motion.figure>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* the piece */}
        <div className="gutter mt-8 lg:col-span-4 lg:col-start-9 lg:mt-0 lg:px-0">
          <div className="lg:sticky lg:top-28 lg:pb-10" data-stagger>
            <p className="label-sm flex items-center gap-3 text-smoke">
              <span>{wearerLabel(product.wearer)}</span>
              <span aria-hidden="true">·</span>
              <span>{categoryName(product.category)}</span>
              {product.isNew ? <span className="ml-auto bg-bordeaux px-2 py-1 text-ivory">New</span> : null}
            </p>
            <h1 className="serif mt-4 text-[clamp(2.4rem,8.5vw,3.4rem)] leading-[0.98] lg:text-[clamp(2.6rem,3.5vw,4rem)]">
              <span className="mask">
                <span>{product.name}</span>
              </span>
            </h1>
            <p className="mt-3 text-[0.95rem] text-ink/70">
              {product.kind}
            </p>
            <p className="mt-6 flex items-baseline justify-between border-b border-ink/15 pb-6">
              <span className="serif tabular text-[1.9rem] leading-none">{formatPrice(product.price)}</span>
              <span className="label-sm text-smoke">Ref. {product.ref}</span>
            </p>

            <p className="body mt-6 text-ink/80">
              {product.description}
            </p>

            <div className="mt-8">
              <p className="label mb-3.5 flex items-baseline justify-between">
                <span>Colour</span>
                <span className="text-smoke">{colour.name}</span>
              </p>
              <Swatches product={product} value={colour.id} onChange={(c) => chooseColour(c.id)} />
            </div>

            <div ref={sizeBlock} className="mt-8">
              <p className="label mb-3.5 flex items-baseline justify-between">
                <span>Size{size && !oneSize ? ` · ${size}` : ''}</span>
                {!oneSize ? (
                  <button type="button" className="drawn text-smoke hover:text-ink" onClick={() => showNotice(NOTICES.sizes)}>
                    Size guide
                  </button>
                ) : (
                  <span className="text-smoke">{product.sizeSystem}</span>
                )}
              </p>
              <SizePicker
                product={product}
                value={size}
                invalid={error}
                describedBy={error ? errorId : undefined}
                onChange={(s) => {
                  setSize(s);
                  setError(false);
                }}
              />
              <p id={errorId} role="alert" className="mt-2.5 min-h-5 text-[0.82rem] text-wine">
                {error ? 'Please choose a size before adding this piece to your bag.' : ''}
              </p>
            </div>

            <div className="mt-3 flex gap-3">
              <Quantity value={qty} onChange={setQty} label={product.name} />
              <button ref={addButton} type="button" className="btn btn-solid h-10 min-h-0 flex-1" onClick={add}>
                Add to bag
              </button>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <WishButton product={product} withLabel className="h-11" />
              <p className="label-sm text-smoke">Complimentary delivery</p>
            </div>

            <div className="mt-8 border-t border-ink/15">
              <Section title="Details" defaultOpen>
                <ul className="space-y-2">
                  {product.details.map((d) => (
                    <li key={d} className="flex gap-3">
                      <span className="mt-[0.7em] h-px w-4 shrink-0 bg-bordeaux" aria-hidden="true" />
                      {d}
                    </li>
                  ))}
                </ul>
              </Section>
              <Section title="Materials & care">
                <p>{product.materials}</p>
                <p className="mt-3">
                  Every piece comes with its own care card.{' '}
                  <button type="button" className="drawn text-ink" onClick={() => showNotice(NOTICES.care)}>
                    Care &amp; repairs
                  </button>
                </p>
              </Section>
              <Section title="Delivery & returns">
                <p>Delivered by courier in the burgundy box, with thirty days to change your mind. In this concept storefront nothing is shipped and no payment is taken.</p>
              </Section>
            </div>
          </div>
        </div>
      </div>

      {/* complete the look */}
      <section className="gutter mt-24 border-t border-ink/15 pb-24 pt-16 lg:mt-36 lg:pb-36 lg:pt-24" aria-labelledby="also-title">
        <div className="flex items-end justify-between gap-6" data-fade>
          <h2 id="also-title" className="serif text-[clamp(2rem,6vw,2.6rem)] leading-none lg:text-[clamp(2.6rem,4vw,4.4rem)]">
            Complete <span className="serif-i text-bordeaux">the look</span>
          </h2>
          <Link to="/boutique" className="label group hidden shrink-0 items-center gap-3 sm:inline-flex">
            <span className="drawn">The whole boutique</span>
            <Arrow className="transition-transform duration-500 group-hover:translate-x-1.5" />
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:mt-14 lg:grid-cols-4 lg:gap-x-8" data-stagger>
          {also.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* compact add bar for small screens */}
      <AnimatePresence>
        {barVisible ? (
          <motion.div
            className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t border-ink/10 bg-ivory/95 px-5 py-3 backdrop-blur-md lg:hidden"
            style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="min-w-0 flex-1">
              <p className="serif truncate text-[1.05rem] leading-tight">{product.name}</p>
              <p className="tabular text-[0.78rem] text-smoke">
                {formatPrice(product.price)} · {colour.name}
                {size && !oneSize ? ` · ${size}` : ''}
              </p>
            </div>
            <button type="button" className="btn btn-solid h-11 min-h-0 shrink-0 px-6" onClick={add}>
              {size ? 'Add to bag' : 'Choose size'}
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
