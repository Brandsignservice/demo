import { useRef, useState } from 'react';
import { Chapter, FadeUp, MaskLines } from '../components/Reveal';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';

const ITEMS = [
  {
    id: 'dashboard',
    title: 'Dashboard',
    kicker: 'One sweep of Alcantara',
    body: 'A single hooded cowl runs door to door, stitched in red by hand. Two displays, three turbine vents, no glovebox.',
    image: '/images/cockpit',
    alt: 'The VELOX cockpit from the driver’s seat: a sweeping Alcantara dashboard, digital instrument cluster and flat-bottomed steering wheel.',
    spec: ['Alcantara', '12.3″ cluster', 'Hand stitching'],
  },
  {
    id: 'wheel',
    title: 'Steering wheel',
    kicker: 'Everything under your thumbs',
    body: 'Flat-bottomed, wrapped in suede, with the start button and drive-mode dial on the spokes. Carbon paddles are fixed to the column.',
    image: '/images/wheel',
    alt: 'Close view of the suede steering wheel with a red twelve o’clock marker, V badge and carbon shift paddles.',
    spec: ['Suede rim', 'Carbon paddles', 'Drive-mode dial'],
  },
  {
    id: 'seats',
    title: 'Seats',
    kicker: 'Carbon shells, quilted leather',
    body: 'Each bucket is moulded to its owner, weighs 6.8 kilograms and is trimmed in diamond-quilted leather with contrast stitching.',
    image: '/images/seats',
    alt: 'Two carbon-shell bucket seats trimmed in black diamond-quilted leather with red stitching.',
    spec: ['6.8 kg each', 'Moulded to you', 'Six-point harness'],
  },
  {
    id: 'console',
    title: 'Materials',
    kicker: 'Machined, never moulded',
    body: 'The centre tunnel is exposed carbon twill. Every switch is milled from aluminium billet; the starter glows before you touch it.',
    image: '/images/console',
    alt: 'Macro view of the carbon-fibre centre tunnel with a glowing red start button and aluminium toggle switches.',
    spec: ['2×2 carbon twill', 'Billet aluminium', 'Anodised red'],
  },
];

export function Interior() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.fromTo('.interior-frame', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.7, ease: 'expo.inOut', scrollTrigger: { trigger: '.interior-frame', start: 'top 80%', once: true } });
    gsap.from('.interior-item', { autoAlpha: 0, x: 40, duration: 1.1, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.interior-list', start: 'top 82%', once: true } });
  });

  return (
    <section ref={root} id="interior" className="relative pt-24 lg:pt-40" aria-labelledby="interior-title">
      <div className="shell">
        <Chapter index="06" title="Interior experience" />
        <div className="mt-10 grid items-end gap-8 lg:mt-16 lg:grid-cols-12">
          <MaskLines
            id="interior-title"
            label="A cockpit, not a cabin."
            className="display text-[clamp(3.2rem,9.4vw,11rem)] lg:col-span-9"
            lines={[<span className="metal">A cockpit,</span>, <span className="outline-text">not a cabin.</span>]}
          />
          <FadeUp className="lg:col-span-3 lg:pb-4">
            <p className="text-[0.95rem] font-300 leading-relaxed text-steel">Two seats, one purpose. Everything you touch is leather, suede, carbon or metal — and nothing else exists.</p>
          </FadeUp>
        </div>

        <div className="mt-12 grid gap-x-12 gap-y-8 lg:mt-20 lg:grid-cols-12">
          {/* the image wall */}
          <div className="lg:col-span-8">
            <div className="interior-frame relative aspect-[4/3] overflow-hidden bg-carbon lg:sticky lg:top-24 lg:aspect-[16/10]">
              {ITEMS.map((item, i) => (
                <img
                  key={item.id}
                  src={`${item.image}.webp`}
                  srcSet={`${item.image}-${item.id === 'dashboard' ? 1200 : 800}.webp ${item.id === 'dashboard' ? 1200 : 800}w, ${item.image}.webp ${item.id === 'dashboard' ? 2400 : 1600}w`}
                  sizes="(min-width: 1024px) 64vw, 100vw"
                  alt={i === active ? item.alt : ''}
                  aria-hidden={i === active ? undefined : true}
                  loading="lazy"
                  decoding="async"
                  className={`absolute inset-0 size-full object-cover brightness-[1.2] contrast-[1.05] transition-[opacity,transform] duration-[1200ms] ease-[cubic-bezier(0.19,1,0.22,1)] ${
                    i === active ? 'scale-100 opacity-100' : 'scale-[1.08] opacity-0'
                  }`}
                />
              ))}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-void/70 via-transparent to-transparent" />
              <div className="pointer-events-none absolute inset-x-6 bottom-6 flex items-end justify-between">
                <span className="label !text-white">
                  0{active + 1} <span className="text-ash">/ 04</span>
                </span>
                <span className="label">{ITEMS[active].kicker}</span>
              </div>
              <span className="absolute left-0 top-0 h-full w-0.5 bg-red" aria-hidden="true" />
            </div>
          </div>

          {/* the index */}
          <div className="interior-list lg:col-span-4" role="tablist" aria-label="Interior details" aria-orientation="vertical">
            {ITEMS.map((item, i) => {
              const on = i === active;
              return (
                <div key={item.id} className="interior-item border-t border-white/12 last:border-b">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => setActive(i)}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    className="group flex w-full items-baseline gap-5 py-6 text-left"
                  >
                    <span className={`label transition-colors ${on ? '!text-red' : ''}`}>0{i + 1}</span>
                    <span className={`display text-4xl transition-[color,transform] duration-500 ease-out lg:text-5xl ${on ? 'translate-x-2 text-white' : 'text-ash group-hover:text-silver'}`}>{item.title}</span>
                  </button>
                  <div className={`grid transition-[grid-template-rows,opacity] duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] ${on ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                    <div className="overflow-hidden">
                      <p className="pb-5 pl-10 text-[0.95rem] font-300 leading-relaxed text-silver">{item.body}</p>
                      <ul className="flex flex-wrap gap-x-5 gap-y-2 pb-7 pl-10">
                        {item.spec.map((s) => (
                          <li key={s} className="label flex items-center gap-2">
                            <span className="size-1 rotate-45 bg-red" />
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
