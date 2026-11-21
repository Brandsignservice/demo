import { useRef } from 'react';
import { Button } from '../components/Button';
import { Embers } from '../components/Embers';
import { FadeIn } from '../components/Reveal';
import { WatchSlot, makePose } from '../components/WatchSlot';
import { useExperience } from '../context/Experience';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';

const LINES = ['Your time', 'starts now.'];

export function FinalCTA() {
  const root = useRef<HTMLElement>(null);
  const { openReserve } = useExperience();
  const pose = useRef(makePose({ rx: -0.5, ry: 0.0, rz: 0, fitW: 0.8, fitH: 0.74, parallax: 0.6, float: 0.5 })).current;

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.from('.cta-char', {
      yPercent: 115,
      duration: 1.4,
      ease: 'expo.out',
      stagger: 0.028,
      scrollTrigger: { trigger: '.cta-title', start: 'top 82%', once: true },
    });
    gsap.fromTo('.cta-glow', { scale: 0.7, autoAlpha: 0.3 }, { scale: 1.1, autoAlpha: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: true } });
    gsap.fromTo(pose, { rx: -1.15, ry: -0.6 }, { rx: -0.42, ry: 0, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 80%', end: 'bottom bottom', scrub: 0.5 } });
  });

  return (
    <section ref={root} id="reserve" className="relative flex min-h-[112svh] flex-col overflow-clip pt-32 lg:pt-44" aria-labelledby="cta-title">
      <div className="absolute inset-0" aria-hidden="true">
        <div
          className="cta-glow absolute bottom-[-46%] left-1/2 aspect-square w-[min(190vw,170svh)] -translate-x-1/2"
          style={{ background: 'radial-gradient(closest-side, rgba(255,90,31,0.55), rgba(255,90,31,0.2) 40%, rgba(255,90,31,0.05) 64%, transparent 76%)' }}
        />
        <Embers className="absolute inset-0 size-full" density={0.7} />
      </div>

      <div className="wrap relative z-30 text-center">
        <FadeIn y={12}>
          <p className="eyebrow !text-ember">Series One — Reservations open</p>
        </FadeIn>
        <h2 id="cta-title" aria-label="Your time starts now." className="cta-title display mt-8 text-[clamp(3.25rem,13.6vw,17rem)]">
          {LINES.map((line, i) => (
            <span key={line} className="block" aria-hidden="true">
              {line.split(' ').map((word, w) => (
                <span key={w} className="inline-block whitespace-nowrap">
                  {word.split('').map((ch, j) => (
                    <span key={j} className="mask">
                      <span className={`cta-char ${i === 1 && w === 1 ? 'serif-accent text-ember' : ''}`}>{ch}</span>
                    </span>
                  ))}
                  {w < line.split(' ').length - 1 && <span className="inline-block w-[0.22em]" />}
                </span>
              ))}
            </span>
          ))}
        </h2>
        <FadeIn className="mx-auto mt-8 lg:mt-10" delay={0.2}>
          <p className="mx-auto max-w-md text-base leading-relaxed text-bone/75">
            First edition of 5,000 pieces, shipping worldwide in spring 2027. Reserve yours today — no payment until it is ready for your wrist.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" onClick={openReserve}>
              Reserve Series One
            </Button>
            <Button size="lg" variant="ghost" href="#collection">
              Compare finishes
            </Button>
          </div>
          <p className="eyebrow mt-7">From $1,290 · Free shipping · 30-day returns</p>
        </FadeIn>
      </div>

      <WatchSlot pose={pose} className="relative mt-10 min-h-[56svh] flex-1" fallbackScale={1.1} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-40 bg-gradient-to-t from-ink to-transparent" aria-hidden="true" />
    </section>
  );
}
