import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useReveals } from '../hooks/useReveals';
import { productById } from '../data/products';
import { gsap } from '../lib/gsap';
import { Link } from '../lib/router';
import { Arrow } from '../components/Icons';
import { Picture } from '../components/Picture';
import { ProductCard } from '../components/ProductCard';

const RAIL = ['pardessus-montaigne', 'costume-saint-honore', 'blouson-vendome', 'maille-marais', 'mocassin-palais'].map((id) => productById(id)!);

/** C · Men's collection: a dark room, one portrait and a rail of pieces to draw along. */
export function Men() {
  const root = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  useReveals(root, [], () => {
    gsap.fromTo('.men-word', { xPercent: -8 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      gsap.fromTo('.men-inset', { y: 80 }, { y: -70, ease: 'none', scrollTrigger: { trigger: '.men-inset', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
    });
  });

  // Rail: arrow buttons, and click-and-drag with a mouse.
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const update = () => setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft > el.scrollWidth - el.clientWidth - 8 });
    update();
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);

    let down = false;
    let moved = false;
    let startX = 0;
    let startLeft = 0;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true;
      moved = false;
      startX = e.clientX;
      startLeft = el.scrollLeft;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 6) {
        moved = true;
        el.classList.add('is-dragging');
      }
      if (moved) el.scrollLeft = startLeft - dx;
    };
    const onUp = () => {
      down = false;
      window.setTimeout(() => el.classList.remove('is-dragging'), 0);
    };
    const onClick = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    el.addEventListener('click', onClick, true);
    return () => {
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      el.removeEventListener('click', onClick, true);
    };
  }, []);

  const nudge = (dir: number) => {
    const el = rail.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('[data-rail-item]');
    const step = (card?.offsetWidth ?? 320) + 32;
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <section ref={root} id="men" className="relative overflow-hidden bg-noir pb-24 pt-20 text-ivory lg:pb-40 lg:pt-36" aria-labelledby="men-title">
      <p className="men-word serif-i pointer-events-none absolute -top-[0.06em] left-0 select-none whitespace-nowrap text-[34vw] leading-none text-ivory/[0.055] lg:text-[24vw]" aria-hidden="true">
        Homme
      </p>

      <div className="gutter relative">
        <div className="flex items-center justify-between border-b border-ivory/20 pb-5" data-fade>
          <p className="label">C · Men’s collection</p>
          <p className="label hidden text-ivory/60 sm:block">Twenty-six looks</p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-12 lg:mt-20 lg:grid-cols-12">
          <div className="order-2 lg:order-1 lg:col-span-5 lg:pt-24">
            <h2 id="men-title" className="serif text-[clamp(2.5rem,8.5vw,3.6rem)] leading-[1.02] lg:text-[clamp(3rem,4.6vw,5.4rem)]" data-lines>
              <span className="mask">
                <span>Tailoring</span>
              </span>
              <span className="mask">
                <span>
                  that <span className="serif-i text-champagne">keeps</span>
                </span>
              </span>
              <span className="mask">
                <span>its word.</span>
              </span>
            </h2>
            <p className="body mt-8 max-w-md text-ivory/75" data-fade>
              A natural shoulder. An overcoat long enough to mean it. A crewneck with real weight. The men’s wardrobe comes out of the same workrooms and follows the same rule: modern tailoring, luxury outerwear, and everyday pieces with nothing added.
            </p>
            <div className="mt-9 flex flex-wrap gap-3" data-fade data-delay="0.1">
              <Link to="/boutique?for=men" className="btn btn-ivory">
                Shop men <Arrow />
              </Link>
              <Link to="/boutique?for=men&category=tailoring" className="btn btn-line" style={{ '--btn-fill': 'var(--color-ivory)', '--btn-ink': 'var(--color-noir)' } as CSSProperties}>
                The tailoring
              </Link>
            </div>

            <figure className="men-inset relative z-10 mt-16 hidden w-[58%] lg:ml-auto lg:-mr-[22%] lg:block">
              <div className="aspect-[3/4] overflow-hidden bg-bordeaux-deep shadow-[0_40px_90px_-40px_rgba(0,0,0,0.8)]" data-image>
                <Picture src="/images/men-colonnade" alt="A man in a long black overcoat and burgundy rollneck walking through a stone colonnade." sizes="24vw" className="size-full object-cover" />
              </div>
              <figcaption className="label-sm mt-4 text-ivory/55">Look 17 · Le Pardessus Montaigne</figcaption>
            </figure>
          </div>

          <figure className="order-1 lg:order-2 lg:col-span-6 lg:col-start-7">
            <div className="aspect-[3/4] overflow-hidden bg-bordeaux-deep" data-image>
              <Picture src="/images/men-burgundy" alt="A man in an ivory double-breasted suit and rollneck against a deep burgundy backdrop." sizes="(min-width: 1024px) 48vw, 100vw" className="size-full object-cover" />
            </div>
            <figcaption className="label-sm mt-4 flex justify-between text-ivory/55">
              <span>Look 22 · Ivory flannel, double-breasted</span>
              <span>Studio, Paris</span>
            </figcaption>
          </figure>
        </div>

        <div className="mt-20 flex items-end justify-between gap-6 lg:mt-28" data-fade>
          <h3 className="serif text-[1.9rem] leading-none lg:text-[2.6rem]">
            The wardrobe, <span className="serif-i text-champagne">piece by piece</span>
          </h3>
          <div className="flex shrink-0 items-center gap-1">
            <button type="button" className="flex size-11 items-center justify-center border border-ivory/25 transition-colors duration-300 hover:border-ivory disabled:opacity-30" onClick={() => nudge(-1)} disabled={edges.start} aria-label="Previous pieces">
              <Arrow direction="left" className="w-6" />
            </button>
            <button type="button" className="flex size-11 items-center justify-center border border-ivory/25 transition-colors duration-300 hover:border-ivory disabled:opacity-30" onClick={() => nudge(1)} disabled={edges.end} aria-label="More pieces">
              <Arrow className="w-6" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={rail}
        className="rail no-scrollbar relative mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-[clamp(1.25rem,4.2vw,4.5rem)] pb-2 sm:gap-8 lg:mt-14 lg:cursor-grab [&.is-dragging]:cursor-grabbing [&.is-dragging]:snap-none [&.is-dragging]:scroll-auto [&.is-dragging_a]:pointer-events-none"
        tabIndex={0}
        role="region"
        aria-label="Men’s pieces, scroll horizontally"
        data-lenis-prevent-touch
      >
        {RAIL.map((p, i) => (
          <div key={p.id} data-rail-item className="w-[72vw] shrink-0 snap-start scroll-ml-[clamp(1.25rem,4.2vw,4.5rem)] xs:w-[58vw] sm:w-[19.5rem] lg:w-[21.5rem]">
            <p className="label-sm tabular mb-3 text-ivory/45">{String(i + 1).padStart(2, '0')} / {String(RAIL.length).padStart(2, '0')}</p>
            <ProductCard product={p} sizes="(min-width: 640px) 22rem, 72vw" />
          </div>
        ))}
        <div className="flex w-[72vw] shrink-0 snap-start flex-col xs:w-[58vw] sm:w-[19.5rem] lg:w-[21.5rem]">
          <p className="label-sm mb-3 text-ivory/45">Continue</p>
          <Link to="/boutique?for=men" className="group relative flex aspect-[3/4] flex-col justify-between overflow-hidden bg-bordeaux p-7 text-ivory">
            <Picture src="/images/men-seated" alt="" sizes="22rem" className="absolute inset-0 size-full object-cover opacity-45 transition-[opacity,transform] duration-[1600ms] ease-silk group-hover:scale-105 group-hover:opacity-60" />
            <span className="label relative">Men’s boutique</span>
            <span className="relative">
              <span className="serif block text-[2.2rem] leading-[1.05]">
                See every <span className="serif-i text-champagne-light">piece</span>
              </span>
              <Arrow className="mt-5 transition-transform duration-500 group-hover:translate-x-2" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
