import { useRef, useState } from 'react';
import { Picture } from '../components/Picture';
import { Chapter, FadeUp, MaskLines } from '../components/Reveal';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';

const PILLARS = [
  {
    id: 'engine',
    index: 'I',
    kicker: 'Powertrain',
    title: 'Twelve cylinders, two turbines',
    body: 'A 6.5-litre V12 at sixty-five degrees, breathing through twin ball-bearing turbochargers nested low beside the block. It makes 1,200 horsepower at 8,250 rpm, and it will rev to nine.',
    facts: [
      ['Redline', '9,000 rpm'],
      ['Torque', '1,150 Nm'],
      ['Lubrication', 'Dry sump'],
    ],
    image: '/images/engine',
    alt: 'The VELOX V12 engine: crackle-red cam covers, a carbon intake plenum and titanium exhaust headers.',
    position: 'object-[62%_40%]',
  },
  {
    id: 'aero',
    index: 'II',
    kicker: 'Aerodynamics',
    title: 'A wing that thinks',
    body: 'An active rear wing, a venturi floor and a full-length diffuser work as one surface. Together they press the car into the road with 1,050 kilograms at 300 km/h — then flatten to slip through the air.',
    facts: [
      ['Downforce', '1,050 kg'],
      ['Drag, low mode', 'Cd 0.31'],
      ['Wing travel', '0 – 28°'],
    ],
    image: '/images/detail-tail',
    alt: 'Rear three-quarter detail: the full-width red tail lamp, twin exhausts and carbon rear wing.',
    position: 'object-[40%_50%]',
  },
  {
    id: 'materials',
    index: 'III',
    kicker: 'Materials',
    title: 'Carbon, titanium, nothing else',
    body: 'The monocoque is T1100 carbon fibre and weighs ninety-eight kilograms. The exhaust is titanium, the uprights are printed, and the brakes are carbon-ceramic discs the size of dinner plates.',
    facts: [
      ['Monocoque', '98 kg'],
      ['Brake discs', '410 mm'],
      ['Dry weight', '1,380 kg'],
    ],
    image: '/images/detail-wheel',
    alt: 'Front wheel detail: forged ten-spoke wheel, red brake caliper and the curve of the front fender.',
    position: 'object-[38%_55%]',
  },
];

export function Engineering() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.from('.pillar', {
      clipPath: 'inset(100% 0 0 0)',
      duration: 1.5,
      ease: 'expo.inOut',
      stagger: 0.14,
      scrollTrigger: { trigger: '.pillars', start: 'top 82%', once: true },
    });
  });

  return (
    <section ref={root} id="engineering" className="relative pt-10 lg:pt-16" aria-labelledby="engineering-title">
      <div className="shell">
        <Chapter index="03" title="Engineering excellence" />
        <div className="mt-10 grid items-end gap-8 lg:mt-16 lg:grid-cols-12">
          <MaskLines
            id="engineering-title"
            label="Nothing is decoration."
            className="display text-[clamp(3.2rem,9.4vw,11rem)] lg:col-span-9"
            lines={[<span className="metal">Nothing is</span>, <span className="outline-text">decoration.</span>]}
          />
          <FadeUp className="lg:col-span-3 lg:pb-4">
            <p className="text-[0.95rem] font-300 leading-relaxed text-steel">
              Every part of the V12 earns its place twice: once in the wind tunnel, once on the scales. Three disciplines decide everything.
            </p>
          </FadeUp>
        </div>
      </div>

      {/* three blades: the active one opens, the others stand by */}
      <div className="pillars mt-12 flex flex-col gap-px bg-white/10 lg:mt-20 lg:h-[86svh] lg:min-h-[38rem] lg:flex-row">
        {PILLARS.map((p, i) => {
          const on = i === active;
          return (
            <article
              key={p.id}
              className={`pillar group relative overflow-hidden bg-void transition-[flex-grow] duration-[1100ms] ease-[cubic-bezier(0.83,0,0.17,1)] max-lg:min-h-[34rem] lg:basis-0 ${on ? 'lg:grow-[5]' : 'lg:grow'}`}
              onMouseEnter={() => setActive(i)}
            >
              <Picture
                src={p.image}
                widths={[800]}
                full={1600}
                ratio={[4, 3]}
                alt={p.alt}
                sizes="(min-width: 1024px) 70vw, 100vw"
                className={`absolute inset-0 size-full object-cover transition-[transform,filter,opacity] duration-[1400ms] ease-out ${p.position} ${
                  on ? 'scale-100 opacity-100' : 'lg:scale-110 lg:opacity-35 lg:grayscale'
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-void via-void/55 to-void/10" aria-hidden="true" />
              <span className={`absolute inset-x-0 top-0 h-0.5 origin-left bg-red transition-transform duration-1000 ease-out ${on ? 'scale-x-100' : 'lg:scale-x-0'}`} aria-hidden="true" />

              {/* collapsed spine (desktop) */}
              <button
                type="button"
                onClick={() => setActive(i)}
                onFocus={() => setActive(i)}
                aria-expanded={on}
                aria-controls={`pillar-${p.id}`}
                className={`absolute inset-0 hidden items-end justify-center pb-10 transition-opacity duration-500 lg:flex ${on ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
              >
                <span className="flex rotate-180 items-center gap-5 [writing-mode:vertical-rl]">
                  <span className="label !text-red">{p.index}</span>
                  <span className="font-display text-3xl font-600 uppercase tracking-[0.2em] text-silver transition-colors group-hover:text-white">{p.kicker}</span>
                </span>
              </button>

              <div
                id={`pillar-${p.id}`}
                className={`relative flex h-full flex-col justify-end p-[var(--pad)] transition-opacity duration-700 lg:absolute lg:inset-0 lg:w-[min(70vw,58rem)] lg:p-12 ${
                  on ? 'opacity-100 delay-300' : 'lg:pointer-events-none lg:opacity-0'
                }`}
              >
                <p className="display outline-text absolute right-[var(--pad)] top-8 text-[9rem] leading-none lg:right-12 lg:text-[13rem]" aria-hidden="true">
                  {p.index}
                </p>
                <p className="label !text-red">{p.kicker}</p>
                <h3 className="display mt-4 max-w-xl text-5xl lg:text-7xl">{p.title}</h3>
                <p className="mt-5 max-w-lg text-[0.95rem] font-300 leading-relaxed text-silver lg:text-base">{p.body}</p>
                <dl className="mt-8 grid max-w-lg grid-cols-3 border-t border-white/15">
                  {p.facts.map(([k, v]) => (
                    <div key={k} className="pt-4">
                      <dt className="label">{k}</dt>
                      <dd className="mt-2 font-display text-2xl font-600 uppercase tracking-wide lg:text-3xl">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
