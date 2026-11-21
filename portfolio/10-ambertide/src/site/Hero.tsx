// The opening poster: the name set in type that widens under the pointer, a sun that sinks as you scroll,
// two inks of sea, and a printed photograph.
import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Icon } from '../components/ui/Icon';
import { OUT, POP, Sticker, Tape } from '../components/ui/kit';
import { Picture } from '../components/ui/Picture';
import { ARTISTS, DAYS, DAYS_TO_GO, PLACE, YEAR } from '../data/festival';
import { useGsap } from '../hooks/useGsap';
import { gsap } from '../lib/gsap';
import { dayOfMonth, monthName } from '../lib/format';
import { scrollToId } from '../lib/router';

const WORD = 'AMBERTIDE'.split('');

/** Each letter leans towards the pointer: wider and heavier the closer it is. With no pointer, a slow swell runs through the word. */
function useLiveType(root: React.RefObject<HTMLElement | null>, still: boolean) {
  useEffect(() => {
    const el = root.current;
    if (!el || still) return;
    const letters = Array.from(el.querySelectorAll<HTMLElement>('[data-letter]'));
    const now = letters.map(() => 0);
    let pointer: number | null = null;
    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') pointer = e.clientX;
    };
    const onLeave = () => (pointer = null);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden) return;
      letters.forEach((letter, i) => {
        let target: number;
        if (pointer === null) target = 0.5 + 0.5 * Math.sin(t / 900 - i * 0.7);
        else {
          const r = letter.getBoundingClientRect();
          target = Math.max(0, 1 - Math.abs(pointer - (r.left + r.width / 2)) / (window.innerWidth * 0.28));
        }
        now[i] += (target - now[i]) * 0.12;
        letter.style.fontVariationSettings = `'wdth' ${(75 + now[i] * 25).toFixed(1)}, 'wght' ${Math.round(560 + now[i] * 240)}, 'opsz' 96`;
      });
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [root, still]);
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  useLiveType(root, !!reduce);

  useGsap(
    root,
    () => {
      if (reduce) return;
      gsap.to('[data-sun]', { yPercent: 46, scale: 1.12, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.6 } });
      gsap.to('[data-photo]', { yPercent: -14, rotate: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.6 } });
      gsap.to('[data-word]', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.6 } });
    },
    [reduce],
  );

  const first = DAYS[0].date;
  const last = DAYS[2].date;
  return (
    <section id="top" ref={root} className="relative isolate overflow-clip bg-paper pt-[4.5rem]" aria-label="Ambertide">
      <div className="grain pointer-events-none absolute inset-0 -z-10 opacity-60" aria-hidden />
      {/* the sun */}
      <motion.div className="pointer-events-none absolute left-1/2 top-[7%] -z-10 aspect-square w-[min(76vw,46rem)] -translate-x-1/2 lg:left-[58%]" initial={reduce ? false : { y: 260, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 1.3, ease: OUT }} aria-hidden>
        <div data-sun className="h-full w-full rounded-full bg-tomato">
          <div className="halftone h-full w-full rounded-full text-ink opacity-25 [mask-image:linear-gradient(to_bottom,transparent_35%,#000)]" />
        </div>
      </motion.div>

      <div className="wrap relative">
        <motion.p className="label mt-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 sm:mt-10" initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}>
          <span className="tag tag-ink">Concept festival</span>
          <span data-testid="hero-dates">
            {dayOfMonth(first)}–{dayOfMonth(last)} {monthName(first)} {YEAR}
          </span>
          <span aria-hidden>·</span>
          <span>{PLACE}</span>
        </motion.p>

        <h1 data-word className="display mt-3 flex select-none justify-between whitespace-nowrap text-[clamp(4.2rem,19.4vw,19.5rem)] leading-[0.8] sm:mt-4" aria-label="Ambertide">
          {WORD.map((ch, i) => (
            <motion.span key={i} data-letter className="inline-block will-change-[font-variation-settings]" style={{ fontVariationSettings: "'wdth' 75, 'wght' 800, 'opsz' 96" }} initial={reduce ? false : { y: '70%', opacity: 0, rotate: i % 2 ? 6 : -6 }} animate={{ y: 0, opacity: 1, rotate: 0 }} transition={{ duration: 0.8, ease: POP, delay: 0.15 + i * 0.05 }} aria-hidden>
              {ch}
            </motion.span>
          ))}
        </h1>

        <div className="relative z-10 mt-6 grid grid-cols-1 gap-x-10 gap-y-9 pb-[clamp(7rem,15vw,12rem)] lg:mt-8 lg:grid-cols-12">
          <motion.div className="lg:col-span-6" initial={reduce ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: OUT, delay: 0.7 }}>
            <p className="title text-[clamp(1.9rem,4.6vw,3.4rem)]">
              Three days. Four stages. <span className="rounded-xl bg-sun px-2 ring-2 ring-ink">One coast.</span>
            </p>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink sm:text-xl">A festival of music, light and open air on the edge of the sea. Swim at sunrise, dance at golden hour, and lose the clock somewhere in between.</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <button type="button" onClick={() => scrollToId('tickets')} className="btn btn-tomato btn-lg">
                Get tickets <Icon name="arrowRight" className="go h-5 w-5" />
              </button>
              <button type="button" onClick={() => scrollToId('lineup')} className="btn btn-lg">
                See the line-up
              </button>
            </div>
            <dl className="mt-9 flex flex-wrap gap-x-8 gap-y-3">
              {[
                [String(DAYS_TO_GO), 'days to gates'],
                [String(ARTISTS.length), 'artists'],
                ['4', 'stages'],
              ].map(([v, k]) => (
                <div key={k} className="flex items-baseline gap-2">
                  <dd className="display text-4xl" data-testid={k === 'days to gates' ? 'countdown' : undefined}>
                    {v}
                  </dd>
                  <dt className="label">{k}</dt>
                </div>
              ))}
            </dl>
          </motion.div>

          <motion.div className="relative lg:col-span-6" initial={reduce ? false : { opacity: 0, y: 40, rotate: 8 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: 0.9, ease: POP, delay: 0.85 }}>
            <div data-photo className="relative mx-auto w-full max-w-[36rem] rotate-[2.5deg] lg:ml-auto lg:mr-4">
              <div className="riso block-print aspect-[16/10] [--riso:var(--color-sun)]">
                <Picture src="/images/friends" alt="A group of friends in silhouette around a small fire on a beach at dusk" sizes="(min-width: 1024px) 560px, 92vw" priority />
              </div>
              <p className="label absolute -bottom-3 left-5 rounded-md border-2 border-ink bg-card px-2 py-1">Golden hour · concept imagery</p>
              <motion.div drag dragSnapToOrigin dragElastic={0.5} whileDrag={{ scale: 1.08, rotate: 12 }} className="absolute -right-3 -top-12 cursor-grab touch-none active:cursor-grabbing sm:-right-8 sm:-top-14">
                <Sticker text="A fictional festival · concept only · " color="#45d3a0" size={128}>
                  <span className="display text-3xl">★</span>
                </Sticker>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* two inks of sea */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-0 h-[clamp(5rem,11vw,9rem)] overflow-hidden" aria-hidden>
        {[
          ['#1f3fff', '0', '11s'],
          ['#19160f', '38%', '7s'],
        ].map(([fill, top, speed]) => (
          <svg key={fill} viewBox="0 0 2880 120" preserveAspectRatio="none" className="absolute left-0 h-full w-[200%]" style={{ top, animation: `wave-slide ${speed} linear infinite` }}>
            <path d="M0 40c120-50 240-50 360 0s240 50 360 0 240-50 360 0 240 50 360 0 240-50 360 0 240 50 360 0 240-50 360 0 240 50 360 0V120H0z" fill={fill} />
          </svg>
        ))}
      </div>
      <Tape className="display relative z-10 border-y-2 border-ink bg-ink py-3 text-[1.6rem] text-paper" items={[...ARTISTS.filter((a) => a.tier < 3).map((a) => a.name), 'All artists are invented']} />
    </section>
  );
}
