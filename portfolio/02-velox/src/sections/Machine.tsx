import { useRef } from 'react';
import { Picture } from '../components/Picture';
import { Chapter, FadeUp, MaskLines } from '../components/Reveal';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';

const FACTS = [
  ['99', 'Examples, worldwide'],
  ['6.5 L', 'Twin-turbo V12'],
  ['1,380 kg', 'Dry weight'],
  ['1.15 kg', 'Per horsepower'],
];

export function Machine() {
  const root = useRef<HTMLElement>(null);

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    // the frame opens like a shutter as it climbs into view
    gsap.fromTo(
      '.machine-frame',
      { clipPath: 'inset(34% 14% 34% 14%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: '.machine-frame', start: 'top 92%', end: 'top 18%', scrub: 0.5 } },
    );
    gsap.fromTo('.machine-img', { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.machine-frame', start: 'top 92%', end: 'top 10%', scrub: 0.5 } });
    gsap.fromTo('.machine-word', { xPercent: 9 }, { xPercent: -9, ease: 'none', scrollTrigger: { trigger: '.machine-frame', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.machine-scan', { xPercent: -110 }, { xPercent: 110, duration: 2.2, ease: 'expo.inOut', scrollTrigger: { trigger: '.machine-frame', start: 'top 45%', once: true } });
    gsap.from('.machine-dim', { autoAlpha: 0, duration: 1, stagger: 0.12, scrollTrigger: { trigger: '.machine-frame', start: 'top 30%', once: true } });
    gsap.from('.machine-fact', { autoAlpha: 0, y: 30, duration: 1, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.machine-facts', start: 'top 88%', once: true } });
  });

  return (
    <section ref={root} id="machine" className="relative overflow-x-clip pt-24 lg:pt-36" aria-labelledby="machine-title">
      <div className="shell">
        <Chapter index="01" title="The Machine" />
        <div className="mt-10 grid gap-x-10 gap-y-8 lg:mt-16 lg:grid-cols-12">
          <MaskLines
            id="machine-title"
            label="The VELOX V12. One car. Nothing else."
            className="display text-[clamp(3.4rem,10.5vw,12rem)] lg:col-span-8"
            lines={[
              <>
                <span className="metal">Velox</span> <span className="text-red">V12</span>
              </>,
              <span className="outline-text">One car.</span>,
              <span className="metal">Nothing else.</span>,
            ]}
          />
          <FadeUp className="lg:col-span-4 lg:pt-6">
            <p className="text-lg font-300 leading-relaxed text-silver lg:text-xl">
              The V12 is the first and only car to carry the VELOX name. Six and a half litres, twelve cylinders and two turbochargers, set in a carbon
              monocoque and wrapped in a body shaped by four thousand hours in the wind tunnel.
            </p>
            <p className="mt-5 text-[0.95rem] font-300 leading-relaxed text-steel">Ninety-nine will be built by hand in Modena. No two will be alike.</p>
          </FadeUp>
        </div>
      </div>

      <figure className="machine-frame relative mt-14 aspect-[4/3] overflow-hidden sm:aspect-[21/9] lg:mt-24">
        <Picture
          src="/images/machine"
          widths={[1280]}
          full={2520}
          ratio={[21, 9]}
          alt="Side profile of the VELOX V12: a low, mid-engined silhouette with a teardrop canopy, mirrored in a polished black floor."
          className="machine-img absolute inset-0 size-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 flex items-center overflow-hidden" aria-hidden="true">
          <span className="machine-word display outline-text whitespace-nowrap text-[42vw] leading-none opacity-50">V12 V12</span>
        </div>
        <span className="machine-scan pointer-events-none absolute inset-y-0 left-0 w-full -translate-x-[110%] bg-gradient-to-r from-transparent via-red/25 to-transparent" aria-hidden="true" />
        <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 hidden items-end justify-between px-[var(--pad)] pb-7 md:flex">
          <span className="machine-dim label">Length — 4,700 mm</span>
          <span className="machine-dim label">Wheelbase — 2,700 mm</span>
          <span className="machine-dim label">Height — 1,125 mm</span>
        </figcaption>
      </figure>

      <div className="shell">
        <dl className="machine-facts grid grid-cols-2 border-b border-white/10 lg:grid-cols-4">
          {FACTS.map(([value, label], i) => (
            <div key={label} className={`machine-fact border-white/10 py-8 lg:py-12 ${i % 2 ? 'pl-6 lg:pl-10' : ''} ${i > 0 ? 'lg:border-l lg:pl-10' : ''} ${i % 2 ? 'border-l' : ''} ${i > 1 ? 'max-lg:border-t' : ''}`}>
              <dd className="display metal text-[clamp(2.6rem,5.4vw,5.5rem)]">{value}</dd>
              <dt className="label mt-3">{label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
