import { AnimatePresence, motion } from 'framer-motion';
import { useShop } from '../context/Shop';
import { NOTICES } from '../data/content';
import { ONE_SIZE, SIGNATURE, formatPrice } from '../data/products';
import { Link } from '../lib/router';
import { Quantity } from './Controls';
import { Drawer } from './Drawer';
import { Arrow } from './Icons';
import { Picture } from './Picture';

/** The shopping bag: line items with quantity controls, a subtotal and a concept-only checkout. */
export function BagDrawer() {
  const { overlay, close, lines, count, subtotal, setQty, remove, showNotice } = useShop();
  const open = overlay === 'bag';
  const suggestions = SIGNATURE.filter((p) => !lines.some((l) => l.productId === p.id)).slice(0, 2);

  return (
    <Drawer
      open={open}
      onClose={close}
      id="bag-drawer"
      eyebrow={count === 0 ? 'Nothing yet' : `${count} ${count === 1 ? 'piece' : 'pieces'}`}
      title="Your bag"
      footer={
        lines.length ? (
          <>
            <dl className="space-y-2">
              <div className="flex items-baseline justify-between">
                <dt className="label text-smoke">Delivery</dt>
                <dd className="label">Complimentary</dd>
              </div>
              <div className="flex items-baseline justify-between">
                <dt className="label">Subtotal</dt>
                <dd className="serif tabular text-[1.7rem] leading-none" aria-live="polite">
                  {formatPrice(subtotal)}
                </dd>
              </div>
            </dl>
            <button type="button" className="btn btn-solid mt-5 w-full" onClick={() => showNotice(NOTICES.checkout)}>
              Proceed to checkout <Arrow />
            </button>
            <p className="mt-4 text-center text-[0.75rem] leading-relaxed text-smoke">Concept storefront. No payment is taken and nothing is shipped.</p>
          </>
        ) : null
      }
    >
      {lines.length === 0 ? (
        <div className="py-12">
          <p className="serif text-[1.7rem] leading-tight">Your bag is waiting for its first piece.</p>
          <p className="mt-4 max-w-xs text-[0.9rem] leading-relaxed text-smoke">Begin with the pieces the house is known for, or wander through the whole collection.</p>
          <Link to="/boutique" onNavigate={close} className="btn btn-line mt-7">
            Enter the boutique <Arrow />
          </Link>
          <p className="label mt-12 text-smoke">Signature pieces</p>
          <ul className="mt-5 grid grid-cols-2 gap-4">
            {suggestions.map((p) => (
              <li key={p.id}>
                <Link to={`/piece/${p.id}`} onNavigate={close} className="group block">
                  <div className="aspect-[3/4] overflow-hidden bg-shell">
                    <Picture src={p.colours[0].image} alt={`${p.name}.`} sizes="200px" className="size-full object-cover transition-transform duration-[1500ms] ease-silk group-hover:scale-105" />
                  </div>
                  <p className="serif mt-3 text-[1.05rem] leading-tight">{p.name}</p>
                  <p className="tabular mt-1 text-[0.8rem] text-smoke">{formatPrice(p.price)}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <ul className="divide-y divide-ink/10" aria-label="Pieces in your bag">
          <AnimatePresence initial={false}>
            {lines.map((line) => (
              <motion.li
                key={line.key}
                layout
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: 40, transition: { duration: 0.35 } }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="flex gap-5 py-6"
              >
                <Link to={`/piece/${line.productId}?colour=${line.colourId}`} onNavigate={close} className="block w-24 shrink-0 self-start overflow-hidden bg-shell sm:w-28" aria-label={`View ${line.product.name}`}>
                  <Picture src={line.image} alt="" sizes="120px" className="aspect-[3/4] size-full object-cover" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="serif text-[1.2rem] leading-tight">
                      <Link to={`/piece/${line.productId}?colour=${line.colourId}`} onNavigate={close} className="draw">
                        {line.product.name}
                      </Link>
                    </h3>
                    <p className="tabular shrink-0 pt-0.5 text-[0.85rem] font-medium">{formatPrice(line.lineTotal)}</p>
                  </div>
                  <p className="label-sm mt-2 text-smoke">
                    {line.colourName}
                    {line.size !== ONE_SIZE ? ` · Size ${line.size}` : ' · One size'}
                  </p>
                  <div className="mt-auto flex items-end justify-between pt-5">
                    <Quantity value={line.qty} onChange={(v) => setQty(line.key, v)} label={line.product.name} />
                    <button type="button" className="label-sm drawn text-smoke hover:text-ink" onClick={() => remove(line.key)} aria-label={`Remove ${line.product.name} from bag`}>
                      Remove
                    </button>
                  </div>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </Drawer>
  );
}
