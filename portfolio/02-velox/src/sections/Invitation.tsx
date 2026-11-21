import { useRef } from 'react';
import { Button } from '../components/Button';
import { Picture } from '../components/Picture';
import { useSite } from '../context/Site';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';

const LINES = ['The road', 'is yours.'];
const CITIES = ['Modena', 'Dubai', 'Los Angeles', 'Tokyo'];

export function Invitation() {
  const root = useRef<HTMLElement>(null);
  const { openRequest } = useSite();

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.fromTo('.inv-img', { scale: 1.25, yPercent: -6 }, { scale: 1.02, yPercent: 6, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } });
    const st = { trigger: '.inv-title', start: 'top 82%', once: true };
    gsap.from('.inv-line', { yPercent: 110, skewY: 6, duration: 1.5, ease: 'expo.out', stagger: 0.14, scrollTrigger: st });
    gsap.from('.inv-fade', { autoAlpha: 0, y: 26, duration: 1.2, ease: 'expo.out', stagger: 0.1, delay: 0.5, scrollTrigger: st });
    gsap.fromTo('.inv-streak', { xPercent: -120 }, { xPercent: 240, ease: 'none', stagger: 0.08, scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
  });

  return (
    <section ref={root} id="invitation" className="relative flex min-h-[108svh] items-end overflow-hidden" aria-labelledby="invitation-title">
      <Picture
        src="/images/invitation"
        widths={[1280]}
        full={2520}
        ratio={[21, 9]}
        alt="The VELOX V12 from behind, tail lamp glowing, red light trails leading into the dark."
        className="inv-img absolute inset-0 size-full object-cover object-[42%_50%]"
      />
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-t from-void via-void/55 to-void/25" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-void to-transparent" />
        {[22, 38, 71].map((top, i) => (
          <span key={top} className="inv-streak streak left-0" style={{ top: `${top}%`, width: `${28 + i * 14}%`, opacity: 0.8 - i * 0.2 }} />
        ))}
      </div>

      <div className="shell relative pb-16 pt-40 lg:pb-24">
        <p className="inv-fade label flex items-center gap-4 !text-white">
          <span className="h-px w-10 bg-red" />
          09 — Exclusive invitation
        </p>
        <h2 id="invitation-title" aria-label="The road is yours." className="inv-title display metal mt-7 text-[clamp(4.4rem,16.5vw,19rem)] font-800">
          {LINES.map((l, i) => (
            <span key={l} className="line-mask" aria-hidden="true">
              <span className="inv-line" style={{ paddingLeft: `${i * 0.5}em` }}>
                {l}
              </span>
            </span>
          ))}
        </h2>
        <div className="mt-10 grid items-end gap-8 lg:mt-14 lg:grid-cols-12">
          <p className="inv-fade max-w-md text-lg font-300 leading-relaxed text-silver lg:col-span-5">
            Ninety-nine allocations, offered by private appointment. Meet the V12 in person, drive it on our circuit, or begin your commission with the
            atelier.
          </p>
          <div className="inv-fade lg:col-span-4">
            <Button onClick={openRequest}>Request an exclusive experience</Button>
          </div>
          <ul className="inv-fade flex flex-wrap gap-x-6 gap-y-2 lg:col-span-3 lg:justify-end">
            {CITIES.map((c) => (
              <li key={c} className="label">
                {c}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
