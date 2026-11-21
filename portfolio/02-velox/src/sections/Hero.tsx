import { useEffect, useRef, useState } from 'react';
import { Button } from '../components/Button';
import { useSite } from '../context/Site';
import { useCarViewer } from '../hooks/useCarViewer';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { scrollToTarget } from '../lib/scroll';

const LINES = ['Born to', 'break', 'limits.'];

const TRAILS = [
  { top: '31%', width: '34vw', delay: '0s', dur: '3.8s', o: 0.9 },
  { top: '44%', width: '52vw', delay: '1.4s', dur: '5.2s', o: 0.55 },
  { top: '63%', width: '26vw', delay: '2.6s', dur: '3.2s', o: 0.8 },
  { top: '71%', width: '44vw', delay: '0.7s', dur: '4.6s', o: 0.45 },
];

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { entered, webgl, heroReady } = useSite();
  const reduce = prefersReducedMotion();
  const { viewer, failed } = useCarViewer(canvas, { view: 'hero', cinematic: true, reflections: true }, webgl === true && !reduce);
  const [live, setLive] = useState(false);

  // release the preloader as soon as the live scene exists — or clearly will not
  useEffect(() => {
    if (viewer || failed || webgl === false || reduce) heroReady();
  }, [viewer, failed, webgl, reduce, heroReady]);

  // hand over from the poster frame to the live render once it has drawn
  useEffect(() => {
    if (!viewer) return;
    viewer.reveal.value = entered ? 1 : 0;
    viewer.hold = !entered;
    const off = viewer.onFrame(() => {
      setLive(true);
      off();
    });
    // too slow for film? keep the poster frame instead
    const offSlow = viewer.onSlow(() => {
      setLive(false);
      viewer.halt();
    });
    return () => {
      off();
      offSlow();
    };
  }, [viewer]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!viewer || !entered) return;
    viewer.hold = false;
    const t = gsap.to(viewer.reveal, { value: 1, duration: 3, ease: 'power3.out' });
    return () => {
      t.kill();
    };
  }, [viewer, entered]);

  // scroll: the camera swings toward profile while the titles clear the frame
  useGsap(
    root,
    () => {
      if (!viewer || prefersReducedMotion()) return;
      gsap.to(viewer.offset, {
        az: 0.72,
        dist: 1.4,
        el: 0.05,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
      });
    },
    [viewer],
  );

  useGsap(
    root,
    () => {
      if (prefersReducedMotion()) return;
      if (!entered) {
        gsap.set('.hero-line', { yPercent: 110 });
        gsap.set('.hero-fade', { autoAlpha: 0 });
        gsap.set('.hero-media', { scale: 1.12 });
        return;
      }
      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .from('.hero-media', { scale: 1.12, duration: 3.2, ease: 'power3.out' }, 0)
        .from('.hero-line', { yPercent: 110, skewY: 6, duration: 1.5, stagger: 0.12 }, 0.35)
        .from('.hero-fade', { autoAlpha: 0, y: 22, duration: 1.2, stagger: 0.08 }, 1);

      const st = { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: true };
      const vh = () => window.innerHeight;
      gsap.to('.hero-title', { xPercent: -14, autoAlpha: 0, ease: 'none', scrollTrigger: { ...st, start: () => `top top-=${vh() * 0.06}`, end: () => `top top-=${vh() * 0.42}` } });
      gsap.to('.hero-aside', { y: -50, autoAlpha: 0, ease: 'none', scrollTrigger: { ...st, start: () => `top top-=${vh() * 0.04}`, end: () => `top top-=${vh() * 0.36}` } });
      gsap.to('.hero-poster', { scale: 1.1, ease: 'none', scrollTrigger: st });
      gsap.to('.hero-shade', { autoAlpha: 1, ease: 'none', scrollTrigger: { ...st, start: () => `top top-=${vh() * 0.42}` } });
    },
    [entered],
  );

  return (
    <section ref={root} id="top" className="relative h-[165svh]" aria-labelledby="hero-title">
      <div className="h-screen-safe sticky top-0 min-h-[36rem] overflow-clip bg-void">
        {/* film frame: poster first, live render fades in over it */}
        <div className="hero-media absolute inset-0">
          <picture>
            <source media="(max-width: 767px)" srcSet="/images/hero-mobile.webp" type="image/webp" />
            <source srcSet="/images/hero-1280.webp 1280w, /images/hero.webp 2400w" sizes="100vw" type="image/webp" />
            <img
              src="/images/hero.webp"
              alt="The VELOX V12 hypercar in liquid silver, low and wide on a black mirror floor, red light trails streaking behind it."
              width={2400}
              height={1350}
              fetchPriority="high"
              className="hero-poster absolute inset-0 size-full object-cover object-[60%_50%] md:object-center"
            />
          </picture>
          <canvas
            ref={canvas}
            aria-hidden="true"
            className={`absolute inset-0 size-full transition-opacity duration-[1400ms] ease-out ${live ? 'opacity-100' : 'opacity-0'}`}
          />
        </div>

        {/* atmosphere */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {TRAILS.map((t, i) => (
            <span
              key={i}
              className="streak left-0"
              style={{ top: t.top, width: t.width, opacity: t.o, animation: `streak-run ${t.dur} cubic-bezier(0.6,0,0.3,1) ${t.delay} infinite` }}
            />
          ))}
          <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_60%_45%,transparent_40%,rgba(3,3,3,0.75)_100%)]" />
          <div className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-void via-void/70 to-transparent" />
          <div className="absolute inset-y-0 left-0 w-[45%] bg-gradient-to-r from-void/70 to-transparent max-md:hidden" />
          <div className="hero-shade invisible absolute inset-0 bg-void opacity-0" />
        </div>

        {/* titles */}
        <div className="shell absolute inset-0 flex flex-col justify-end pb-7 lg:pb-12">
          <div className="hero-title">
            <p className="hero-fade label mb-5 flex items-center gap-4 !text-white lg:mb-7">
              <span className="h-px w-10 bg-red" />
              Velox Automotive
            </p>
            <h1 id="hero-title" aria-label="Born to break limits." className="display metal text-[clamp(4.1rem,19.5vw,7.5rem)] md:text-[clamp(6rem,11.6vw,14rem)]">
              {LINES.map((line, i) => (
                <span key={line} className="line-mask" aria-hidden="true">
                  <span className="hero-line" style={{ paddingLeft: `${i * 0.38}em` }}>
                    {line}
                  </span>
                </span>
              ))}
            </h1>
          </div>

          <div className="hero-aside mt-7 flex flex-col gap-6 md:absolute md:bottom-12 md:right-[var(--pad)] md:mt-0 md:max-w-[23rem] md:items-end md:text-right xl:right-[calc(var(--pad)+5.5rem)]">
            <p className="hero-fade font-display text-2xl font-500 uppercase tracking-[0.18em] text-silver lg:text-[1.7rem]">
              Engineering <span className="italic text-white">the extraordinary.</span>
            </p>
            <div className="flex flex-col gap-3 sm:flex-row md:flex-col md:items-end">
              <span className="hero-fade">
                <Button href="#showcase">Explore the machine</Button>
              </span>
              <span className="hero-fade">
                <Button href="#philosophy" variant="line">
                  Discover Velox
                </Button>
              </span>
            </div>
          </div>
        </div>

        {/* frame furniture */}
        <div className="pointer-events-none absolute inset-0 hidden lg:block" aria-hidden="true">
          <p className="hero-fade label absolute left-[var(--pad)] top-28">V12 — 1,200 HP — 385 KM/H</p>
          <p className="hero-fade label absolute right-[var(--pad)] top-28 xl:right-[calc(var(--pad)+5.5rem)]">N° 001 / 099</p>
        </div>
        <a
          href="#machine"
          onClick={(e) => {
            e.preventDefault();
            scrollToTarget('#machine');
          }}
          aria-label="Scroll to The Machine"
          className="hero-fade absolute bottom-10 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 lg:flex"
        >
          <span className="label !text-white">Scroll</span>
          <span className="relative block h-16 w-px overflow-hidden bg-white/20">
            <span className="absolute inset-0 bg-red" style={{ animation: 'scroll-tick 2s cubic-bezier(0.83,0,0.17,1) infinite' }} />
          </span>
        </a>
      </div>
    </section>
  );
}
