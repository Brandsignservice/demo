import { AnimatePresence, motion } from 'framer-motion';
import { useShop } from '../context/Shop';
import { ONE_SIZE, formatPrice } from '../data/products';
import { Link, useRouter } from '../lib/router';
import { Drawer } from './Drawer';
import { Arrow } from './Icons';
import { Picture } from './Picture';

/** Saved pieces. One-size pieces can go straight to the bag; the others lead to their page to choose a size. */
export function WishlistDrawer() {
  const { overlay, close, wishlist, toggleWish, addToBag } = useShop();
  const { navigate } = useRouter();
  const open = overlay === 'wishlist';

  return (
    <Drawer open={open} onClose={close} id="wishlist-drawer" eyebrow={wishlist.length ? `${wishlist.length} saved` : 'Nothing saved yet'} title="Wishlist">
      {wishlist.length === 0 ? (
        <div className="py-12">
          <p className="serif text-[1.7rem] leading-tight">Keep the pieces you keep coming back to.</p>
          <p className="mt-4 max-w-xs text-[0.9rem] leading-relaxed text-smoke">Touch the heart on any piece and it will wait for you here, in this browser.</p>
          <Link to="/boutique" onNavigate={close} className="btn btn-line mt-7">
            Enter the boutique <Arrow />
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-ink/10" aria-label="Saved pieces">
          <AnimatePresence initial={false}>
            {wishlist.map((p) => {
              const oneSize = p.sizes.length === 1 && p.sizes[0] === ONE_SIZE;
              return (
                <motion.li
                  key={p.id}
                  layout
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 40, transition: { duration: 0.35 } }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="flex gap-5 py-6"
                >
                  <Link to={`/piece/${p.id}`} onNavigate={close} className="block w-24 shrink-0 self-start overflow-hidden bg-shell sm:w-28" aria-label={`View ${p.name}`}>
                    <Picture src={p.colours[0].image} alt="" sizes="120px" className="aspect-[3/4] size-full object-cover" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="serif text-[1.2rem] leading-tight">
                        <Link to={`/piece/${p.id}`} onNavigate={close} className="draw">
                          {p.name}
                        </Link>
                      </h3>
                      <p className="tabular shrink-0 pt-0.5 text-[0.85rem] font-medium">{formatPrice(p.price)}</p>
                    </div>
                    <p className="mt-1.5 text-[0.8rem] leading-snug text-smoke">{p.kind}</p>
                    <div className="mt-auto flex items-end justify-between gap-3 pt-5">
                      {oneSize ? (
                        <button type="button" className="btn btn-solid h-10 min-h-0 px-5" onClick={() => addToBag(p.id, p.colours[0].id, ONE_SIZE)}>
                          Add to bag
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-line h-10 min-h-0 px-5"
                          onClick={() => {
                            close();
                            navigate(`/piece/${p.id}`);
                          }}
                        >
                          Choose size
                        </button>
                      )}
                      <button type="button" className="label-sm drawn text-smoke hover:text-ink" onClick={() => toggleWish(p.id)} aria-label={`Remove ${p.name} from wishlist`}>
                        Remove
                      </button>
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </Drawer>
  );
}
