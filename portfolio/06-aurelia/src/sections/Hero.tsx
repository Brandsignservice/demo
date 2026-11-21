import { useEffect, useRef, useState } from 'react';
import { Arrow } from '../components/Icons';
import { Picture } from '../components/Picture';
import { Waves } from '../components/Waves';
import { useSite } from '../context/Site';
import { HERO_SLIDES } from '../data/content';
import { useGsap } from '../hooks/useGsap';
import { useInView } from '../hooks/useInView';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { gsap } from '../lib/gsap';
import { scrollToTarget } from '../lib/scroll';

const PORTRAIT = '(max-aspect-ratio: 4/5)';
const HOLD = 7.5;
const pad = (n: number) => String(n).padStart(2, '0');

export function Hero() {
  const { entered, modal, menuOpen } = useSite();
  const root = useRef<HTMLElement>(null);
  const slides = useRef<(HTMLDivElement | null)[]>([]);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const timer = useRef<gsap.core.Tween | null>(null);
  const first = useRef(true);
  const [index, setIndex] = useState(0);
  const [under, setUnder] = useState(0);
  const [paused, setPaused] = useState(false);
  const inView = useInView(root);
  const reduce = useMediaQuery('(prefers-reduced-motion: reduce)');
  const playing = entered && inView && !paused && !reduce && !modal && !menuOpen;

  const go = (next: number) => {
    const n = (next + HERO_SLIDES.length) % HERO_SLIDES.length;
    if (n === index) return;
    setUnder(index);
    setIndex(n);
  };

  // Opening: the photograph settles, the headline rises out of the water line.
  useGsap(
    root,
    () => {
      const lines = '[data-hero="line"]';
      const soft = '[data-hero="soft"]';
      if (reduce) return;
      if (!entered) {
        gsap.set(lines, { yPercent: 120 });
        gsap.set(soft, { autoAlpha: 0, y: 24 });
        return;
      }
      gsap.from(lines, { yPercent: 120, duration: 1.6, ease: 'expo.out', stagger: 0.12, delay: 0.25 });
      gsap.from(soft, { autoAlpha: 0, y: 24, duration: 1.2, ease: 'power3.out', stagger: 0.09, delay: 0.75 });

      // leaving the hero: the picture sinks a little, the words lift away and the tide comes in
      const st = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true };
      gsap.to('[data-hero="media"]', { yPercent: 14, ease: 'none', scrollTrigger: st });
      gsap.to('[data-hero="copy"]', { yPercent: -16, autoAlpha: 0, ease: 'none', scrollTrigger: { ...st, end: '75% top' } });
      gsap.to('[data-wave="0"]', { yPercent: -34, ease: 'none', scrollTrigger: st });
      gsap.to('[data-wave="1"]', { yPercent: -20, ease: 'none', scrollTrigger: st });
    },
    [entered, reduce],
  );

  // Slide change: the next frame rises like a tide with a curved edge, then drifts.
  useGsap(
    root,
    () => {
      const el = slides.current[index];
      const img = el?.querySelector('img');
      if (!el || !img || reduce) return;
      if (first.current) {
        if (!entered) {
          gsap.set(img, { scale: 1.3 });
          return;
        }
        first.current = false;
        gsap.timeline().fromTo(img, { scale: 1.3 }, { scale: 1.08, duration: 3, ease: 'power3.out' }).to(img, { scale: 1.16, duration: 10, ease: 'none' });
        return;
      }
      gsap.fromTo(el, { clipPath: 'ellipse(80% 0% at 50% 100%)' }, { clipPath: 'ellipse(170% 160% at 50% 100%)', duration: 2, ease: 'expo.inOut' });
      gsap.timeline().fromTo(img, { scale: 1.24 }, { scale: 1.08, duration: 2.8, ease: 'power3.out' }).to(img, { scale: 1.16, duration: 10, ease: 'none' });
    },
    [index, entered, reduce],
  );

  // Autoplay runs on a single tween that also draws the progress bar, so pausing is exact.
  useEffect(() => {
    const bar = bars.current[index];
    if (!bar || !entered || reduce) return;
    const tween = gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: HOLD, ease: 'none', paused: true, onComplete: () => go(index + 1) });
    timer.current = tween;
    return () => {
      tween.kill();
      gsap.set(bar, { scaleX: 0 });
      timer.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, entered, reduce]);
  useEffect(() => {
    timer.current?.paused(!playing);
  }, [playing, index, entered]);

  const slide = HERO_SLIDES[index];

  return (
    <section id="top" ref={root} className="relative isolate h-[100svh] min-h-[40rem] overflow-hidden bg-abyss text-white" aria-roledescription="carousel" aria-label="Aurelia — find your somewhere">
      <div data-hero="media" className="absolute inset-0 -z-10">
        {HERO_SLIDES.map((s, i) => (
          <div
            key={s.image}
            ref={(el) => {
              slides.current[i] = el;
            }}
            className="absolute inset-0 overflow-hidden"
            style={{ zIndex: i === index ? 2 : i === under ? 1 : 0, visibility: i === index || i === under ? 'visible' : 'hidden' }}
            aria-hidden={i !== index}
          >
            <Picture src={s.image} mobileSrc={`${s.image}-m`} mobileMedia={PORTRAIT} alt={i === index ? s.alt : ''} sizes="100vw" priority={i === 0} className="h-full w-full object-cover will-change-transform" />
          </div>
        ))}
        {/* drifting haze and the scrims that keep the type legible */}
        <div className="absolute inset-0 z-[3] bg-gradient-to-b from-abyss/55 via-transparent to-transparent" style={{ height: '34%' }} />
        <div className="absolute inset-x-0 bottom-0 z-[3] h-[72%] bg-gradient-to-t from-abyss/80 via-abyss/35 to-transparent" />
        <div className="absolute -inset-x-[10%] top-[4%] z-[3] h-[52%] bg-[radial-gradient(ellipse_50%_50%_at_50%_50%,rgb(255_255_255/0.2),transparent_100%)]" style={{ animation: 'haze 16s ease-in-out infinite' }} />
      </div>

      <div data-hero="copy" className="wrap relative flex h-full flex-col justify-end pb-[clamp(5.75rem,15vh,10.5rem)]">
        <p data-hero="soft" className="label eyebrow text-white/90">
          The world is yours
        </p>
        <h1 className="display mt-5 text-[clamp(2.9rem,min(13.4vw,20vh),12.5rem)] leading-[0.9]">
          <span className="mask">
            <span data-hero="line">Find your</span>
          </span>
          <span className="mask">
            <span data-hero="line" className="serif-i text-apricot" style={{ letterSpacing: '-0.04em' }}>
              Somewhere.
            </span>
          </span>
        </h1>

        <div className="mt-7 flex flex-col gap-6 lg:mt-9 xl:flex-row xl:items-end xl:justify-between">
          <p data-hero="soft" className="max-w-[26rem] text-[1.0625rem] leading-relaxed text-white/90 md:text-lg">
            Extraordinary places. Meaningful journeys. Experiences beyond expectations.
          </p>
          <div data-hero="soft" className="flex flex-wrap gap-3">
            <a
              href="#destinations"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget('#destinations');
              }}
              className="btn btn-sun"
            >
              Explore destinations <Arrow />
            </a>
            <a
              href="#experiences"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget('#experiences');
              }}
              className="btn btn-glass"
            >
              Discover experiences
            </a>
          </div>
        </div>

        {/* frame selector */}
        <div data-hero="soft" className="mt-8 flex items-center gap-4 lg:absolute lg:right-[clamp(1.25rem,5vw,4.5rem)] lg:top-[24%] lg:mt-0 lg:flex-col lg:items-end lg:gap-5 lg:[text-shadow:0_1px_20px_rgb(7_39_55/0.6)]">
          <p className="hidden text-right lg:block" aria-live="polite">
            <span className="serif block text-2xl leading-none">{slide.place}</span>
            <span className="label mt-2 block text-white/75">{slide.sea}</span>
          </p>
          <div className="flex items-center gap-2 lg:flex-col lg:items-end lg:gap-1" role="group" aria-label="Choose a photograph">
            {HERO_SLIDES.map((s, i) => (
              <button key={s.image} type="button" onClick={() => go(i)} aria-label={`Photograph ${i + 1} of ${HERO_SLIDES.length}: ${s.place}`} aria-current={i === index} className="group flex h-11 items-center gap-2.5">
                <span className={`label transition-opacity ${i === index ? 'opacity-100' : 'opacity-60 group-hover:opacity-100'}`}>{pad(i + 1)}</span>
                <span className={`relative block h-px overflow-hidden bg-white/35 transition-[width] duration-700 ease-[var(--ease-tide)] ${i === index ? 'w-14 lg:w-20' : 'w-5 lg:w-8'}`}>
                  <span
                    ref={(el) => {
                      bars.current[i] = el;
                    }}
                    className={`absolute inset-0 origin-left bg-white ${i === index ? '' : 'opacity-0'}`}
                    style={{ transform: reduce && i === index ? 'none' : 'scaleX(0)' }}
                  />
                </span>
              </button>
            ))}
          </div>
          {!reduce && (
            <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play photographs' : 'Pause photographs'} className="grid h-11 w-11 place-items-center rounded-full border border-white/40 bg-white/10 backdrop-blur transition-colors hover:bg-white/25">
              {paused ? (
                <svg viewBox="0 0 12 12" className="h-3 w-3" fill="currentColor" aria-hidden>
                  <path d="M3 1.500v9l7.500-4.500z" />
                </svg>
              ) : (
                <svg viewBox="0 0 12 12" className="h-3 w-3" fill="currentColor" aria-hidden>
                  <path d="M2.500 1.500h2.500v9H2.500zM7 1.500h2.500v9H7z" />
                </svg>
              )}
            </button>
          )}
        </div>
      </div>

      {/* scroll cue */}
      <a
        href="#intro"
        onClick={(e) => {
          e.preventDefault();
          scrollToTarget('#intro');
        }}
        data-hero="soft"
        className="absolute bottom-[clamp(3.6rem,8vw,7rem)] left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-2 [@media(min-height:44rem)]:lg:flex"
        aria-label="Scroll to the introduction"
      >
        <span className="relative block h-10 w-6 rounded-full border border-white/60">
          <span className="absolute left-1/2 top-2 -ml-[2px] h-1.5 w-1 rounded-full bg-white" style={{ animation: 'bob 2.2s ease-in-out infinite' }} />
        </span>
        <span className="label text-white/80">Scroll</span>
      </a>

      <Waves className="absolute inset-x-0 -bottom-px z-10" />
    </section>
  );
}
