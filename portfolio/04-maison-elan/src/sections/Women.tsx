import { useRef } from 'react';
import { useReveals } from '../hooks/useReveals';
import { productById } from '../data/products';
import { gsap } from '../lib/gsap';
import { Link } from '../lib/router';
import { Arrow } from '../components/Icons';
import { Picture } from '../components/Picture';
import { ProductCard } from '../components/ProductCard';

const HIGHLIGHTS = ['manteau-elan', 'robe-minuit', 'tailleur-rive-gauche', 'col-roule-seine'].map((id) => productById(id)!);
const OFFSETS = ['', 'lg:mt-20', 'lg:mt-6', 'lg:mt-28'];

/** B · Women's collection: an editorial spread with four highlighted pieces. */
export function Women() {
  const root = useRef<HTMLElement>(null);
  useReveals(root, [], () => {
    gsap.fromTo('.women-word', { xPercent: 6 }, { xPercent: -10, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      gsap.fromTo('.women-inset', { y: 90 }, { y: -60, ease: 'none', scrollTrigger: { trigger: '.women-inset', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
    });
  });

  return (
    <section ref={root} id="women" className="relative overflow-hidden bg-paper pb-24 pt-20 lg:pb-44 lg:pt-36" aria-labelledby="women-title">
      <p className="women-word serif-i pointer-events-none absolute -top-[0.08em] right-0 select-none whitespace-nowrap text-[34vw] leading-none text-shell lg:text-[24vw]" aria-hidden="true">
        Femme
      </p>

      <div className="gutter relative">
        <div className="flex items-center justify-between border-b border-ink/15 pb-5" data-fade>
          <p className="label">B · Women’s collection</p>
          <p className="label hidden text-smoke sm:block">Thirty-eight looks</p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-12 lg:mt-20 lg:grid-cols-12">
          <figure className="lg:col-span-6">
            <div className="aspect-[3/4] overflow-hidden bg-shell" data-image>
              <Picture src="/images/women-salon" alt="A woman in an ivory cashmere rollneck and wide-leg trousers standing at a tall window in a Parisian salon." sizes="(min-width: 1024px) 48vw, 100vw" className="size-full object-cover" />
            </div>
            <figcaption className="label-sm mt-4 flex justify-between text-smoke">
              <span>Look 05 · Le Col Roulé Seine</span>
              <span>The north window</span>
            </figcaption>
          </figure>

          <div className="relative lg:col-span-5 lg:col-start-8 lg:pt-28">
            <h2 id="women-title" className="serif text-[clamp(2.5rem,8.5vw,3.6rem)] leading-[1.02] lg:text-[clamp(3rem,4.6vw,5.4rem)]" data-lines>
              <span className="mask">
                <span>A wardrobe</span>
              </span>
              <span className="mask">
                <span>
                  of <span className="serif-i text-bordeaux">quiet</span>
                </span>
              </span>
              <span className="mask">
                <span>certainties.</span>
              </span>
            </h2>
            <p className="body mt-8 max-w-md text-ink/80" data-fade>
              Coats that fall in one line. A gown held together by a single draped seam. A trouser suit with nothing to prove. The women’s wardrobe is built to be worn for years, and to look as though it took no effort at all.
            </p>
            <div className="mt-9 flex flex-wrap gap-3" data-fade data-delay="0.1">
              <Link to="/boutique?for=women" className="btn btn-solid">
                Shop women <Arrow />
              </Link>
              <Link to="/boutique?for=women&category=dresses" className="btn btn-line">
                The gowns
              </Link>
            </div>

            <figure className="women-inset mt-16 w-3/5 lg:-ml-[34%] lg:mt-24 lg:w-[62%]">
              <div className="aspect-[3/4] overflow-hidden bg-shell shadow-[0_40px_80px_-50px_rgba(28,21,22,0.55)]" data-image>
                <Picture src="/images/women-detail" alt="A hand carrying a burgundy leather handbag against an ivory wool coat." sizes="(min-width: 1024px) 26vw, 60vw" className="size-full object-cover" />
              </div>
              <figcaption className="label-sm mt-4 text-smoke">Carried in the hand, never on the arm</figcaption>
            </figure>
          </div>
        </div>

        <div className="mt-20 flex items-end justify-between gap-6 lg:mt-32" data-fade>
          <h3 className="serif text-[1.9rem] leading-none lg:text-[2.6rem]">
            Four pieces <span className="serif-i text-bordeaux">to begin with</span>
          </h3>
          <Link to="/boutique?for=women" className="label draw hidden shrink-0 sm:inline">
            All women’s pieces
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:mt-14 lg:grid-cols-4 lg:gap-x-8" data-stagger>
          {HIGHLIGHTS.map((p, i) => (
            <ProductCard key={p.id} product={p} className={OFFSETS[i]} />
          ))}
        </div>
      </div>
    </section>
  );
}
