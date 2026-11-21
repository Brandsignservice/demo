import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Chevron } from '../components/Icons';
import { Picture } from '../components/Picture';
import { Waves } from '../components/Waves';
import { VOICES } from '../data/content';
import { useInView } from '../hooks/useInView';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useReveals } from '../hooks/useReveals';
import { gsap } from '../lib/gsap';

const EASE = [0.22, 1, 0.36, 1] as const;
const HOLD = 8000;

export function Voices() {
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  const inView = useInView(root, '0px', 0.3);
  const reduce = useMediaQuery('(prefers-reduced-motion: reduce)');
  const count = VOICES.length;
  const step = (by: number) => setIndex((i) => (i + by + count) % count);

  useReveals(root, [], () => {
    gsap.fromTo('[data-voices-img]', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  useEffect(() => {
    if (!inView || held || reduce) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % count), HOLD);
    return () => window.clearTimeout(t);
  }, [index, inView, held, reduce, count]);

  const v = VOICES[index];

  return (
    <section id="voices" ref={root} className="relative bg-ivory py-[clamp(4.5rem,10vw,9rem)]" aria-labelledby="voices-title">
      <Waves className="absolute inset-x-0 bottom-full translate-y-px" />
      <div className="wrap grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="mx-auto w-full max-w-[17rem] lg:col-span-4 lg:max-w-[22rem]">
          <div data-image className="arch relative aspect-[3/4] overflow-hidden">
            <div data-voices-img className="absolute -inset-y-[10%] inset-x-0">
              <Picture src="/images/voices" alt="Palm trees in warm light above a quiet bay" sizes="(min-width: 1024px) 352px, 272px" className="h-full w-full object-cover" />
            </div>
          </div>
        </div>

        <div
          className="lg:col-span-8 lg:pl-8"
          role="group"
          aria-roledescription="carousel"
          aria-label="What travellers say"
          onMouseEnter={() => setHeld(true)}
          onMouseLeave={() => setHeld(false)}
          onFocus={() => setHeld(true)}
          onBlur={() => setHeld(false)}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="voices-title" data-fade className="label eyebrow text-ink/60">
              In their words
            </h2>
            <p data-fade className="rounded-full bg-sunset/12 px-3.5 py-1.5 text-xs font-semibold text-ember">Fictional testimonials — concept content</p>
          </div>

          <div className="relative mt-8 min-h-[19rem] sm:min-h-[16rem] lg:min-h-[19rem]" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.figure
                key={index}
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.7, ease: EASE }}
                drag={reduce ? false : 'x'}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.25}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -60) step(1);
                  else if (info.offset.x > 60) step(-1);
                }}
                className="cursor-grab touch-pan-y active:cursor-grabbing"
              >
                <span className="serif-i block h-10 text-[5.5rem] leading-none text-sunset" aria-hidden>
                  “
                </span>
                <blockquote className="serif mt-2 text-[clamp(1.6rem,3.3vw,2.9rem)] leading-[1.14] text-ocean">{v.quote}</blockquote>
                <figcaption className="mt-7 flex items-center gap-4">
                  <span className="grid h-12 w-12 flex-none place-items-center rounded-full bg-ocean text-sm font-semibold text-shell" aria-hidden>
                    {v.name.replace(/^The /, '').charAt(0)}
                  </span>
                  <span>
                    <span className="block font-semibold">{v.name}</span>
                    <span className="block text-sm text-ink/60">{v.trip}</span>
                  </span>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>

          <div className="mt-8 flex items-center justify-between gap-6 border-t border-ink/12 pt-6">
            <div className="flex items-center gap-1" role="group" aria-label="Choose a testimonial">
              {VOICES.map((x, i) => (
                <button key={x.name} type="button" onClick={() => setIndex(i)} aria-label={`Testimonial ${i + 1} of ${count}`} aria-current={i === index} className="group grid h-11 w-8 place-items-center">
                  <span className={`block h-2 rounded-full transition-all duration-500 ease-[var(--ease-tide)] ${i === index ? 'w-7 bg-sunset' : 'w-2 bg-ink/25 group-hover:bg-ink/50'}`} />
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => step(-1)} aria-label="Previous testimonial" className="grid h-12 w-12 place-items-center rounded-full border border-ink/20 transition-colors hover:border-ocean hover:bg-ocean hover:text-shell">
                <Chevron className="h-4 w-4 rotate-180" />
              </button>
              <button type="button" onClick={() => step(1)} aria-label="Next testimonial" className="grid h-12 w-12 place-items-center rounded-full border border-ink/20 transition-colors hover:border-ocean hover:bg-ocean hover:text-shell">
                <Chevron />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
