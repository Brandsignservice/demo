import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useShop } from '../context/Shop';
import { useGsap } from '../hooks/useGsap';
import { COLLECTION_NO, HERO_SLIDES, SEASON } from '../data/content';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { Link } from '../lib/router';
import { scrollToTarget } from '../lib/scroll';
import { Arrow, PauseIcon, PlayIcon } from '../components/Icons';
import { Picture } from '../components/Picture';

/** Portrait screens (phones, upright tablets) get the portrait photographs. */
export const PORTRAIT = '(max-aspect-ratio: 3/4)';

const STRIPS = 5;
const HOLD = 7000;

/** Five vertical strips, each revealed from the floor up: the cut of a runway curtain. */
function strips(ys: number[]) {
  const pts = ['0% 100%'];
  ys.forEach((y, i) => {
    pts.push(`${(i / STRIPS) * 100}% ${y}%`, `${((i + 1) / STRIPS) * 100}% ${y}%`);
  });
  pts.push('100% 100%');
  return `polygon(${pts.join(',')})`;
}
const OPEN = strips(Array(STRIPS).fill(0));
const SHUT = strips(Array(STRIPS).fill(100));

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const layers = useRef<Array<HTMLDivElement | null>>([]);
  const { entered, setHeroTone } = useShop();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(true);
  const current = useRef(0);
  const busy = useRef(false);
  const tween = useRef<gsap.core.Timeline | null>(null);
  const slide = HERO_SLIDES[index];

  const go = useCallback(
    (target: number) => {
      const next = (target + HERO_SLIDES.length) % HERO_SLIDES.length;
      if (busy.current || next === current.current) return;
      const incoming = layers.current[next];
      const outgoing = layers.current[current.current];
      if (!incoming || !outgoing) return;
      busy.current = true;
      const from = current.current;
      current.current = next;
      setIndex(next);

      layers.current.forEach((el, i) => {
        if (el) el.style.zIndex = i === next ? '2' : i === from ? '1' : '0';
      });
      const finish = () => {
        layers.current.forEach((el, i) => {
          if (el && i !== next) el.style.clipPath = SHUT;
        });
        busy.current = false;
      };

      if (prefersReducedMotion()) {
        incoming.style.clipPath = OPEN;
        setHeroTone(HERO_SLIDES[next].tone);
        finish();
        return;
      }
      const ys = Array(STRIPS).fill(100);
      const img = incoming.querySelector('img');
      incoming.style.clipPath = SHUT;
      const tl = gsap.timeline({ onComplete: finish });
      ys.forEach((_, i) => {
        tl.to(ys, { [i]: 0, duration: 1.15, ease: 'expo.inOut', onUpdate: () => (incoming.style.clipPath = strips(ys)) }, i * 0.075);
      });
      if (img) tl.fromTo(img, { scale: 1.2 }, { scale: 1, duration: 2.2, ease: 'power3.out' }, 0);
      tl.add(() => setHeroTone(HERO_SLIDES[next].tone), 0.55);
      tween.current = tl;
    },
    [setHeroTone],
  );

  // The type over the first frame is ivory; tell the header.
  useEffect(() => {
    setHeroTone(HERO_SLIDES[0].tone);
    return () => {
      tween.current?.kill();
    };
  }, [setHeroTone]);

  // Advance on a timer while the hero is on screen and the visitor has not paused it.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const running = playing && entered && visible;
  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => {
      if (!document.hidden) go(current.current + 1);
    }, HOLD);
    return () => window.clearTimeout(t);
  }, [running, index, go]);

  // Entrance, timed to the opening doorway of the loader, and a slow drift on scroll.
  useGsap(
    root,
    () => {
      if (prefersReducedMotion()) return;
      const lines = gsap.utils.toArray<HTMLElement>('.hero-line');
      if (!entered) {
        gsap.set(lines, { yPercent: 120 });
        gsap.set('.hero-fade', { autoAlpha: 0, y: 22 });
        gsap.set('.hero-media', { scale: 1.22 });
        return;
      }
      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .fromTo('.hero-media', { scale: 1.22 }, { scale: 1, duration: 2.8, ease: 'power3.out' }, 0)
        .fromTo(lines, { yPercent: 120 }, { yPercent: 0, duration: 1.5, stagger: 0.13 }, 0.55)
        .fromTo('.hero-fade', { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.1, ease: 'power3.out' }, 1.05);

      gsap.to('.hero-drift', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero-copy', { yPercent: -14, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: '75% top', scrub: true } });
    },
    [entered],
  );

  const light = slide.tone === 'light';

  return (
    <section
      ref={root}
      id="top"
      className={`relative h-[100svh] min-h-[37rem] overflow-hidden bg-bordeaux-deep transition-colors duration-1000 ${light ? 'text-ivory' : 'text-ink'}`}
      aria-roledescription="carousel"
      aria-label="The campaign, in three frames"
    >
      {/* photographs */}
      <div className="hero-drift absolute inset-0">
        <div className="hero-media absolute inset-0">
          {HERO_SLIDES.map((s, i) => (
            <div
              key={s.image}
              ref={(el) => {
                layers.current[i] = el;
              }}
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: i === 0 ? OPEN : SHUT, zIndex: i === 0 ? 2 : 0 }}
              role="group"
              aria-roledescription="slide"
              aria-label={`Frame ${i + 1} of ${HERO_SLIDES.length}: ${s.look}, ${s.piece}`}
              aria-hidden={i !== index}
            >
              <Picture
                src={s.image}
                mobileSrc={s.mobile}
                alt={s.alt}
                sizes="100vw"
                priority={i === 0}
                mobileMedia={PORTRAIT}
                className="size-full object-cover portrait:!object-center"
                style={{ objectPosition: s.position }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* tone washes that keep the type legible on small screens */}
      <div className={`pointer-events-none absolute inset-0 z-[3] transition-opacity duration-1000 ${light ? 'opacity-100' : 'opacity-0'}`} aria-hidden="true">
        <div className="absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-noir/70 via-noir/25 to-transparent lg:h-1/2 lg:from-noir/45 lg:via-noir/10" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-noir/35 to-transparent" />
      </div>
      <div className={`pointer-events-none absolute inset-0 z-[3] transition-opacity duration-1000 lg:hidden ${light ? 'opacity-0' : 'opacity-100'}`} aria-hidden="true">
        <div className="absolute inset-x-0 bottom-0 h-[66%] bg-gradient-to-t from-ivory from-35% via-ivory/80 via-65% to-transparent" />
      </div>

      <div
        className={`pointer-events-none absolute bottom-0 left-0 z-[3] hidden h-[38%] w-[56%] transition-opacity duration-1000 lg:block ${light ? 'opacity-0' : 'opacity-100'}`}
        style={{ background: 'radial-gradient(ellipse at 0% 100%, rgba(246,240,231,0.86) 0%, rgba(246,240,231,0.5) 38%, rgba(246,240,231,0) 72%)' }}
        aria-hidden="true"
      />

      {/* copy */}
      <div className="hero-copy gutter relative z-10 flex h-full flex-col justify-end pb-24 lg:justify-center lg:pb-24 lg:pt-[7.5rem]">
        <p className="hero-fade label mb-5 flex items-center gap-4 lg:mb-7 lg:[@media(max-height:760px)]:mb-4">
          <span className="h-px w-10 bg-current" aria-hidden="true" />
          <span>
            <span className="max-sm:hidden">{COLLECTION_NO} · </span>
            {SEASON}
          </span>
        </p>
        <h1 className={`display text-[clamp(2.75rem,12.4vw,4.6rem)] transition-colors duration-1000 lg:text-[clamp(3.4rem,min(6.9vw,13.8vh),9.4rem)] ${light ? '' : 'text-bordeaux'}`} aria-label="Beyond the ordinary.">
          <span className="mask" aria-hidden="true">
            <span className="hero-line">Beyond</span>
          </span>
          <span className="mask" aria-hidden="true">
            <span className="hero-line">
              <span className="serif-i mr-[0.14em] inline-block -translate-y-[0.04em] text-[0.66em] lowercase">the</span>Ordinary.
            </span>
          </span>
        </h1>
        <div className="mt-6 flex flex-col gap-7 lg:mt-10 lg:gap-9 lg:[@media(max-height:760px)]:mt-6 lg:[@media(max-height:760px)]:gap-6">
          <p className="hero-fade body max-w-[19rem] text-[1rem] lg:text-[1.0625rem]">Discover a new expression of modern elegance.</p>
          <div className="hero-fade flex flex-col gap-3 xs:flex-row">
            <button type="button" className={`btn ${light ? 'btn-ivory' : 'btn-solid'}`} onClick={() => scrollToTarget('#collection')}>
              Explore collection
            </button>
            <button
              type="button"
              className="btn btn-line"
              style={light ? ({ '--btn-fill': 'var(--color-ivory)', '--btn-ink': 'var(--color-bordeaux)' } as CSSProperties) : undefined}
              onClick={() => scrollToTarget('#maison')}
            >
              Discover our world
            </button>
          </div>
        </div>
      </div>

      {/* frame counter and controls */}
      <div className="hero-fade gutter absolute inset-x-0 bottom-6 z-10 lg:inset-x-auto lg:bottom-9 lg:left-0 lg:w-[34rem] lg:pr-0">
        <div className="mb-3 hidden h-6 lg:block lg:[@media(max-height:700px)]:hidden" aria-live={playing ? 'off' : 'polite'}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p key={index} className="flex items-baseline gap-4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45, ease: 'easeOut' }}>
              <span className={`label-sm whitespace-nowrap ${light ? 'opacity-70' : ''}`}>{slide.look}</span>
              <span className="serif whitespace-nowrap text-[1.15rem] leading-none">{slide.piece}</span>
              <Link to={`/piece/${slide.productId}`} className="label-sm group ml-auto inline-flex items-center gap-3">
                <span className="drawn whitespace-nowrap">Shop the look</span>
                <Arrow className="w-6 shrink-0 transition-transform duration-500 group-hover:translate-x-1.5" />
              </Link>
            </motion.p>
          </AnimatePresence>
        </div>
        <div className="flex w-full items-center gap-4">
          <span className="label tabular">{String(index + 1).padStart(2, '0')}</span>
          <span className="relative h-px flex-1 bg-current/25" aria-hidden="true">
            <span
              key={`${index}-${running}`}
              className="absolute inset-y-0 left-0 w-full origin-left bg-current"
              style={running ? { animation: `hero-progress ${HOLD}ms linear forwards` } : { transform: 'scaleX(0.04)' }}
            />
          </span>
          <span className="label tabular opacity-60">{String(HERO_SLIDES.length).padStart(2, '0')}</span>
          <div className="ml-1 flex items-center">
            <button type="button" className="flex size-10 items-center justify-center" onClick={() => go(current.current - 1)} aria-label="Previous frame">
              <Arrow direction="left" className="w-6" />
            </button>
            <button type="button" className="flex size-10 items-center justify-center" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause the slideshow' : 'Play the slideshow'} aria-pressed={!playing}>
              {playing ? <PauseIcon /> : <PlayIcon />}
            </button>
            <button type="button" className="flex size-10 items-center justify-center" onClick={() => go(current.current + 1)} aria-label="Next frame">
              <Arrow className="w-6" />
            </button>
          </div>
        </div>
      </div>

      {/* scroll cue */}
      <button
        type="button"
        className="hero-fade absolute bottom-0 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-3 pb-0 lg:flex"
        onClick={() => scrollToTarget('#collection')}
        aria-label="Scroll to the collection"
      >
        <span className="label-sm opacity-80">Scroll</span>
        <span className="relative block h-12 w-px overflow-hidden bg-current/25">
          <span className="absolute inset-0 bg-current" style={{ animation: 'scroll-cue 2.6s cubic-bezier(0.76,0,0.24,1) infinite' }} />
        </span>
      </button>
    </section>
  );
}
