import { useRef } from 'react';
import { FadeIn, SplitReveal } from '../components/Reveal';
import { SectionLabel } from '../components/SectionLabel';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';

interface Shot {
  src: string;
  alt: string;
  caption: string;
  meta: string;
  ratio: string;
  className: string;
  width: number;
  height: number;
}

const SHOTS: Shot[] = [
  {
    src: '/images/life-basalt',
    alt: 'NEXORA Series One in Ember resting between dark volcanic rocks, lit by a low orange sun.',
    caption: 'Basalt coast',
    meta: '06:12 — 63.4° N',
    ratio: 'aspect-[4/5]',
    className: 'lg:col-span-5 lg:row-span-2',
    width: 1600,
    height: 2000,
  },
  {
    src: '/images/life-chrome',
    alt: 'NEXORA Series One in Lunar floating in front of sweeping liquid-chrome forms.',
    caption: 'Liquid metal',
    meta: 'Studio — Lunar',
    ratio: 'aspect-[16/10]',
    className: 'lg:col-span-7',
    width: 2000,
    height: 1250,
  },
  {
    src: '/images/life-crown',
    alt: 'Macro view of the knurled haptic crown and its orange signal ring.',
    caption: 'Forty-four teeth',
    meta: 'Macro — Crown',
    ratio: 'aspect-square',
    className: 'lg:col-span-3',
    width: 1400,
    height: 1400,
  },
  {
    src: '/images/life-sensor',
    alt: 'The BioCore sensor array glowing green and orange on the titanium case-back.',
    caption: 'BioCore, awake',
    meta: 'Macro — Case-back',
    ratio: 'aspect-square',
    className: 'lg:col-span-4',
    width: 1400,
    height: 1400,
  },
  {
    src: '/images/life-mirror',
    alt: 'NEXORA Series One in Obsidian standing on a black mirror, its reflection glowing below.',
    caption: 'Night shift',
    meta: '23:48 — Obsidian',
    ratio: 'aspect-[21/9]',
    className: 'lg:col-span-12',
    width: 2400,
    height: 1029,
  },
];

const WORDS = ['Titanium', 'Sapphire', 'Ceramic', 'Fourteen days', 'Dual-band', 'On-device'];

export function Lifestyle() {
  const root = useRef<HTMLElement>(null);

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.utils.toArray<HTMLElement>('.shot').forEach((el) => {
      const frame = el.querySelector('.shot-frame');
      const img = el.querySelector('img');
      gsap.fromTo(
        frame,
        { clipPath: 'inset(100% 0% 0% 0% round 1.25rem)' },
        { clipPath: 'inset(0% 0% 0% 0% round 1.25rem)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 86%', once: true } },
      );
      gsap.fromTo(img, { scale: 1.35 }, { scale: 1.14, duration: 2.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
      gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.from(el.querySelector('figcaption'), { autoAlpha: 0, y: 14, duration: 1, delay: 0.5, scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
    });
    gsap.to('.marquee-track', { xPercent: -8, ease: 'none', scrollTrigger: { trigger: '.marquee', start: 'top bottom', end: 'bottom top', scrub: 0.5 } });
  });

  return (
    <section ref={root} id="lifestyle" className="relative z-30 overflow-clip bg-ink pt-28 lg:pt-44" aria-labelledby="lifestyle-title">
      <div className="wrap">
        <SectionLabel index="06" label="Lifestyle" meta="In the field" />
        <div className="mt-10 grid items-end gap-8 lg:mt-16 lg:grid-cols-12">
          <SplitReveal
            id="lifestyle-title"
            className="display text-[clamp(2.75rem,8.4vw,9rem)] lg:col-span-9"
            text={['Made for the hours', { text: 'that matter.', className: 'serif-accent text-ember' }]}
          />
          <FadeIn className="lg:col-span-3 lg:pb-3">
            <p className="max-w-xs text-base leading-relaxed text-mist">
              From first light on black sand to the last train home — Series One was drawn for the whole arc of a day, not a corner of it.
            </p>
          </FadeIn>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-x-5 gap-y-10 lg:mt-24 lg:grid-cols-12 lg:gap-y-14">
          {SHOTS.slice(0, 2).map((s) => (
            <Figure key={s.src} shot={s} />
          ))}
          <FadeIn className="flex flex-col justify-end lg:col-span-7 lg:pl-[8%]">
            <blockquote className="headline text-[clamp(1.75rem,3.2vw,3.25rem)] leading-[1.08]">
              <span className="serif-accent text-ember">“</span>You stop checking it. That is the entire point — it gives you the day back, one glance at a
              time.<span className="serif-accent text-ember">”</span>
            </blockquote>
            <p className="eyebrow mt-6">Field notes — Series One prototype, day 41</p>
          </FadeIn>
        </div>
      </div>

      <div className="marquee my-16 overflow-hidden border-y border-white/[0.07] py-6 lg:my-24 lg:py-8" aria-hidden="true">
        <div className="marquee-track">
          <div className="flex w-max" style={{ animation: 'marquee 38s linear infinite' }}>
            {[0, 1].map((k) => (
              <div key={k} className="flex shrink-0 items-center">
                {WORDS.map((w, i) => (
                  <span key={w} className="flex items-center">
                    <span className={`display px-6 text-[clamp(2.5rem,7vw,7rem)] lg:px-10 ${i % 2 ? 'text-outline' : 'text-bone'}`}>{w}</span>
                    <span className="size-3 rotate-45 bg-ember lg:size-4" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="wrap pb-28 lg:pb-44">
        <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-y-14">
          <div className="hidden lg:col-span-1 lg:block" />
          {SHOTS.slice(2, 4).map((s, i) => (
            <div key={s.src} className={`${s.className} ${i === 1 ? 'lg:col-start-6 lg:mt-28' : ''}`}>
              <Figure shot={{ ...s, className: '' }} />
            </div>
          ))}
          <FadeIn className="flex flex-col justify-between gap-8 sm:col-span-2 lg:col-span-3 lg:col-start-10">
            <p className="eyebrow leading-relaxed">
              Every image on this page is the real model — rendered, not photographed.
            </p>
            <ul className="space-y-4 border-t border-white/10 pt-6">
              {[
                ['−20 °C', 'Rated low'],
                ['55 °C', 'Rated high'],
                ['MIL-STD', '810H shock'],
              ].map(([v, k]) => (
                <li key={k} className="flex items-baseline justify-between">
                  <span className="tabular text-2xl font-light tracking-tight">{v}</span>
                  <span className="eyebrow">{k}</span>
                </li>
              ))}
            </ul>
          </FadeIn>
          <div className="sm:col-span-2 lg:col-span-12">
            <Figure shot={{ ...SHOTS[4], className: '' }} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Figure({ shot }: { shot: Shot }) {
  return (
    <figure className={`shot group ${shot.className}`}>
      <div className={`shot-frame relative overflow-hidden rounded-[1.25rem] bg-char ${shot.ratio}`}>
        <picture>
          <source type="image/webp" srcSet={`${shot.src}-800.webp 800w, ${shot.src}.webp ${shot.width}w`} sizes="(min-width: 1024px) 60vw, 92vw" />
          <img
            src={`${shot.src}.webp`}
            alt={shot.alt}
            width={shot.width}
            height={shot.height}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 size-full object-cover will-change-transform"
          />
        </picture>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent opacity-80 transition-opacity duration-700 group-hover:opacity-30" />
        <div className="pointer-events-none absolute inset-0 rounded-[1.25rem] ring-1 ring-inset ring-white/10" />
      </div>
      <figcaption className="mt-4 flex items-baseline justify-between gap-4">
        <span className="text-lg tracking-tight">{shot.caption}</span>
        <span className="eyebrow">{shot.meta}</span>
      </figcaption>
    </figure>
  );
}
