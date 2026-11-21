import { useRef } from 'react';
import { useReveals } from '../hooks/useReveals';
import { COLLECTION_NO, COLLECTION_TILES, SEASON, type CategoryTile } from '../data/content';
import { PRODUCTS } from '../data/products';
import { gsap } from '../lib/gsap';
import { Link } from '../lib/router';
import { Arrow } from '../components/Icons';
import { HoverCursor } from '../components/HoverCursor';
import { Picture } from '../components/Picture';

/** Where each category sits in the spread: column span, offset, frame ratio and drift speed. */
const LAYOUT: Record<string, { cls: string; ratio: string; arch?: boolean; speed: number; sizes: string }> = {
  coats: { cls: 'col-span-2 lg:col-span-5 lg:col-start-1', ratio: '3 / 4', speed: 0, sizes: '(min-width: 1024px) 40vw, 100vw' },
  tailoring: { cls: 'lg:col-span-3 lg:col-start-7 lg:mt-48', ratio: '3 / 4', speed: 0.9, sizes: '(min-width: 1024px) 24vw, 50vw' },
  dresses: { cls: 'lg:col-span-3 lg:col-start-10 lg:mt-12', ratio: '3 / 4', arch: true, speed: 0.35, sizes: '(min-width: 1024px) 24vw, 50vw' },
  bags: { cls: 'col-span-2 lg:col-span-5 lg:col-start-2 lg:mt-28', ratio: '4 / 3', speed: 0.5, sizes: '(min-width: 1024px) 40vw, 100vw' },
  accessories: { cls: 'lg:col-span-3 lg:col-start-7 lg:mt-6', ratio: '1 / 1', speed: 1.1, sizes: '(min-width: 1024px) 24vw, 50vw' },
  shoes: { cls: 'lg:col-span-3 lg:col-start-10 lg:mt-40', ratio: '3 / 4', speed: 0.2, sizes: '(min-width: 1024px) 24vw, 50vw' },
};

function Tile({ tile }: { tile: CategoryTile }) {
  const layout = LAYOUT[tile.id];
  const count = PRODUCTS.filter((p) => p.category === tile.id).length;
  return (
    <div className={`tile ${layout.cls}`} data-speed={layout.speed}>
      <Link to={`/boutique?category=${tile.id}`} className="group block" data-cursor="Discover" aria-label={`${tile.name}: ${count} pieces. ${tile.line}.`}>
        <div className={`relative overflow-hidden bg-shell ${layout.arch ? 'arch' : ''}`} style={{ aspectRatio: layout.ratio }} data-image>
          <Picture src={tile.image} alt={tile.alt} sizes={layout.sizes} className="size-full object-cover transition-transform duration-[2200ms] ease-silk group-hover:scale-[1.06]" />
        </div>
        <div className="mt-4 flex items-baseline justify-between gap-3 lg:mt-5">
          <p className="flex items-baseline gap-3">
            <span className="label-sm tabular text-smoke">{tile.no}</span>
            <span className="serif text-[1.45rem] leading-none sm:text-[1.9rem]">{tile.name}</span>
          </p>
          <span className="label-sm tabular hidden text-smoke sm:inline">{String(count).padStart(2, '0')} pieces</span>
        </div>
        <p className="mt-2 flex items-center justify-between gap-4 text-[0.84rem] text-smoke">
          <span className="serif-i text-[1rem]">{tile.french}</span>
          <span className="hidden sm:inline">{tile.line}</span>
        </p>
      </Link>
    </div>
  );
}

/** A · The latest collection: six categories laid out as an editorial spread. */
export function Collection() {
  const root = useRef<HTMLElement>(null);
  useReveals(root, [], () => {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      gsap.utils.toArray<HTMLElement>('.tile').forEach((el) => {
        const speed = Number(el.dataset.speed ?? 0);
        if (!speed) return;
        gsap.fromTo(el, { y: 70 * speed }, { y: -70 * speed, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
      });
    });
  });

  return (
    <section ref={root} id="collection" className="relative overflow-hidden bg-ivory pb-24 pt-20 lg:pb-48 lg:pt-36" aria-labelledby="collection-title">
      <HoverCursor />
      <div className="gutter">
        <div className="flex items-center justify-between border-b border-ink/15 pb-5" data-fade>
          <p className="label">A · The latest collection</p>
          <p className="label hidden text-smoke sm:block">
            {COLLECTION_NO} · {SEASON}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-10 lg:mt-20 lg:grid-cols-12 lg:items-end">
          <h2 id="collection-title" className="display text-[clamp(3.3rem,15.5vw,6.5rem)] lg:col-span-8 lg:text-[clamp(6rem,11.6vw,14rem)]" data-lines aria-label="The Art of Being.">
            <span className="mask" aria-hidden="true">
              <span>The Art</span>
            </span>
            <span className="mask" aria-hidden="true">
              <span className="lg:pl-[1.1em]">
                <span className="serif-i mr-[0.12em] text-[0.68em] lowercase text-bordeaux">of</span>Being.
              </span>
            </span>
          </h2>
          <div className="lg:col-span-4 lg:pb-5" data-fade data-delay="0.2">
            <p className="body max-w-md text-ink/80">
              Sixty-four looks about presence. Coats cut long, tailoring with a shoulder to lean on, gowns that move a half-second after you do, and the leather that goes with them. Shown this season where it was made: in the salon.
            </p>
            <Link to="/boutique" className="label group mt-7 inline-flex items-center gap-4 text-bordeaux">
              <span className="drawn">Enter the boutique</span>
              <Arrow className="transition-transform duration-500 group-hover:translate-x-1.5" />
            </Link>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:mt-24 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-0">
          {COLLECTION_TILES.map((tile) => (
            <Tile key={tile.id} tile={tile} />
          ))}
        </div>
      </div>
    </section>
  );
}
