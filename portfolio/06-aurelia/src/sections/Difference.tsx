import { useRef } from 'react';
import { IconBell, IconCompass, IconKey, IconSpark } from '../components/Icons';
import { Picture } from '../components/Picture';
import { Waves } from '../components/Waves';
import { PILLARS } from '../data/content';
import { useReveals } from '../hooks/useReveals';
import { gsap } from '../lib/gsap';

const ICONS = { personal: IconCompass, stays: IconKey, curated: IconSpark, care: IconBell } as const;

export function Difference() {
  const root = useRef<HTMLElement>(null);
  useReveals(root, [], () => {
    const st = { trigger: '[data-collage]', start: 'top bottom', end: 'bottom top', scrub: true };
    gsap.fromTo('[data-drift="1"]', { yPercent: 16 }, { yPercent: -16, ease: 'none', scrollTrigger: st });
    gsap.fromTo('[data-drift="2"]', { yPercent: -10 }, { yPercent: 22, ease: 'none', scrollTrigger: st });
    gsap.fromTo('[data-drift="3"]', { yPercent: 30 }, { yPercent: -30, ease: 'none', scrollTrigger: st });
    gsap.from('[data-rule]', { scaleX: 0, duration: 1.4, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '[data-pillars]', start: 'top 84%', once: true } });
  });

  return (
    <section id="difference" ref={root} className="relative mt-[clamp(4rem,9vw,8rem)] bg-sand" aria-labelledby="difference-title">
      <Waves fill="var(--color-sand)" className="absolute inset-x-0 bottom-full translate-y-px" />
      <div className="wrap pb-[clamp(4.5rem,10vw,9rem)] pt-[clamp(3rem,6vw,5rem)]">
        <div className="text-center">
          <p data-fade className="label eyebrow text-ink/60">
            The Aurelia difference
          </p>
          <h2 id="difference-title" data-lines className="display mx-auto mt-5 max-w-[16ch] text-[clamp(2.5rem,7.4vw,7.2rem)]">
            <span className="mask">
              <span>Not just places.</span>
            </span>
            <span className="mask">
              <span className="serif-i text-ember">Unforgettable</span>
            </span>
            <span className="mask">
              <span className="serif-i text-ember">feelings.</span>
            </span>
          </h2>
        </div>

        {/* three frames that drift past one another */}
        <div data-collage className="relative mx-auto mt-[clamp(3rem,7vw,6rem)] grid max-w-[64rem] grid-cols-12 items-center gap-3 sm:gap-6">
          <div data-drift="1" className="col-span-4">
            <div data-image className="arch aspect-[3/4] overflow-hidden">
              <Picture src="/images/diff-1" alt="Two sun loungers on white sand facing a calm turquoise sea" sizes="(min-width: 768px) 320px, 33vw" className="h-full w-full object-cover" />
            </div>
          </div>
          <div data-drift="2" className="col-span-4">
            <div data-image className="aspect-square overflow-hidden" style={{ borderRadius: '58% 42% 55% 45% / 46% 54% 46% 54%', animation: 'morph 14s ease-in-out infinite' }}>
              <Picture src="/images/diff-2" alt="A still swimming pool with parasols at sunset" sizes="(min-width: 768px) 320px, 33vw" className="h-full w-full object-cover" />
            </div>
          </div>
          <div data-drift="3" className="col-span-4">
            <div data-image className="aspect-[3/4] overflow-hidden rounded-full">
              <Picture src="/images/diff-3" alt="Palm shadows on an empty beach where a wave runs up the sand, from above" sizes="(min-width: 768px) 320px, 33vw" className="h-full w-full object-cover" />
            </div>
          </div>
        </div>

        <ul data-pillars data-stagger className="mt-[clamp(3.5rem,8vw,7rem)] grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((p, i) => {
            const Icon = ICONS[p.id as keyof typeof ICONS];
            return (
              <li key={p.id} className="group relative pt-7">
                <span data-rule className="absolute inset-x-0 top-0 h-px origin-left bg-ink/25" />
                <div className="flex items-center justify-between">
                  <Icon className="h-11 w-11 text-ocean transition-transform duration-700 ease-[var(--ease-tide)] group-hover:-translate-y-1 group-hover:rotate-6" />
                  <span className="serif-i text-2xl text-ember">0{i + 1}</span>
                </div>
                <h3 className="serif mt-6 text-[1.6rem] leading-tight">{p.title}</h3>
                <p className="mt-3 leading-relaxed text-ink/70">{p.text}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
