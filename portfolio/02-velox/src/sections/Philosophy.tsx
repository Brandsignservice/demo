import { useRef } from 'react';
import { Chapter, FadeUp } from '../components/Reveal';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';

const MANIFESTO = 'We do not build many cars. We build one, until there is nothing left to take away, and then we build it ninety-nine times by hand.';
const RED = new Set(['one,', 'ninety-nine']);

const TENETS = [
  { n: 'I', title: 'Lightness is a discipline', body: 'Every gram is argued over. If a part cannot justify its weight twice, it does not make the car.' },
  { n: 'II', title: 'Sound is a material', body: 'Twelve cylinders are tuned like an instrument. We specify the note before we specify the exhaust.' },
  { n: 'III', title: 'Rarity is a promise', body: 'Ninety-nine cars, each numbered, each different. There will never be a hundredth.' },
];

export function Philosophy() {
  const root = useRef<HTMLElement>(null);

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.fromTo('.phil-word', { backgroundPositionY: '0%', scale: 0.9 }, { backgroundPositionY: '100%', scale: 1, ease: 'none', scrollTrigger: { trigger: '.phil-word', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo(
      '.phil-token',
      { opacity: 0.12 },
      { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: '.phil-manifesto', start: 'top 80%', end: 'bottom 48%', scrub: 0.5 } },
    );
    gsap.utils.toArray<HTMLElement>('.tenet').forEach((el) => {
      const st = { trigger: el, start: 'top 88%', once: true };
      gsap.from(el.querySelector('.tenet-rule'), { scaleX: 0, duration: 1.5, ease: 'expo.out', scrollTrigger: st });
      gsap.from(el.querySelectorAll('.tenet-fade'), { autoAlpha: 0, y: 30, duration: 1.1, ease: 'expo.out', stagger: 0.08, scrollTrigger: st });
    });
  });

  return (
    <section ref={root} id="philosophy" className="relative overflow-x-clip pt-24 lg:pt-40" aria-labelledby="philosophy-title">
      <div className="shell">
        <Chapter index="08" title="The Velox philosophy" />
      </div>

      {/* the name, cut out of the car itself */}
      <div className="mt-6 overflow-hidden lg:mt-10" aria-hidden="true">
        <p
          className="phil-word display origin-center whitespace-nowrap bg-cover bg-center bg-clip-text text-center text-[31vw] font-800 leading-[0.8] tracking-[0.01em] text-transparent"
          style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.14), rgba(255,255,255,0.14)), url(/images/philosophy-1200.webp)', WebkitTextFillColor: 'transparent' }}
        >
          VELOX
        </p>
      </div>

      <div className="shell mt-12 lg:mt-24">
        <div className="grid gap-x-12 gap-y-10 lg:grid-cols-12">
          <p className="label lg:col-span-3 lg:pt-4">Founding principle — Modena, 2026</p>
          <h2 id="philosophy-title" aria-label={MANIFESTO} className="phil-manifesto font-display text-[clamp(2.1rem,5vw,5.2rem)] font-600 uppercase leading-[0.98] tracking-[-0.005em] lg:col-span-9">
            {MANIFESTO.split(' ').map((w, i) => (
              <span key={i} aria-hidden="true" className={`phil-token ${RED.has(w) ? 'italic text-red' : ''}`}>
                {w}{' '}
              </span>
            ))}
          </h2>
        </div>

        <ol className="mt-20 lg:mt-36">
          {TENETS.map((t, i) => (
            <li key={t.n} className="tenet relative grid gap-x-12 gap-y-3 py-9 lg:grid-cols-12 lg:py-14">
              <span className="tenet-rule absolute inset-x-0 top-0 h-px origin-left bg-white/15" />
              <span className={`tenet-fade display outline-text text-7xl lg:col-span-2 lg:text-[7.5rem] ${i === 1 ? 'lg:col-start-2' : i === 2 ? 'lg:col-start-3' : ''}`} aria-hidden="true">
                {t.n}
              </span>
              <h3 className={`tenet-fade display metal text-[clamp(2.4rem,4.6vw,5rem)] ${i === 0 ? 'lg:col-span-6' : i === 1 ? 'lg:col-span-5' : 'lg:col-span-5'}`}>{t.title}</h3>
              <p className="tenet-fade max-w-sm self-end text-[0.95rem] font-300 leading-relaxed text-steel lg:col-span-3 lg:col-start-10">{t.body}</p>
            </li>
          ))}
        </ol>
        <div className="rule" />

        <FadeUp className="flex flex-col gap-3 py-14 lg:flex-row lg:items-end lg:justify-between lg:py-20">
          <p className="max-w-2xl font-display text-3xl font-500 uppercase leading-[1.08] tracking-wide text-silver lg:text-[2.75rem]">
            “Speed is not what the car does. <span className="italic text-white">It is what the car is for.”</span>
          </p>
          <p className="label lg:text-right">
            VELOX design studio
            <br />
            <span className="mt-2 inline-block text-ash">Internal manifesto, page one</span>
          </p>
        </FadeUp>
      </div>
    </section>
  );
}
