import { useRef } from 'react';
import { ArrowLink } from '../components/Arrow';
import { useSite } from '../context/Site';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { scrollToTarget } from '../lib/scroll';

const LINES = ['Designing spaces.', 'Creating feelings.'];

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const { entered } = useSite();

  useGsap(
    root,
    () => {
      if (prefersReducedMotion()) return;
      if (!entered) {
        gsap.set('.hero-line', { yPercent: 108 });
        gsap.set('.hero-fade', { autoAlpha: 0 });
        gsap.set('.hero-img', { scale: 1.22 });
        return;
      }
      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .from('.hero-img', { scale: 1.22, duration: 3.6, ease: 'power3.out' }, 0)
        .from('.hero-line', { yPercent: 108, duration: 2, stagger: 0.18 }, 0.5)
        .from('.hero-fade', { autoAlpha: 0, y: 18, duration: 1.8, stagger: 0.14 }, 1.4);

      // as the page moves on, the photograph is "framed": it pulls in from the edges and drifts
      const st = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true };
      gsap.to('.hero-frame', { clipPath: 'inset(0% 4.4vw 9% 4.4vw)', ease: 'none', scrollTrigger: st });
      gsap.to('.hero-drift', { yPercent: 14, ease: 'none', scrollTrigger: st });
      gsap.to('.hero-copy', { yPercent: -18, autoAlpha: 0, ease: 'none', scrollTrigger: { ...st, end: '62% top' } });
    },
    [entered],
  );

  return (
    <section ref={root} id="top" className="h-screen-safe relative min-h-[38rem] bg-ivory" aria-labelledby="hero-title">
      <div className="hero-frame absolute inset-0 overflow-hidden" style={{ clipPath: 'inset(0% 0vw 0% 0vw)' }}>
        <div className="hero-drift absolute inset-0">
          <picture>
            <source media="(max-width: 767px)" srcSet="/images/hero-960.webp" type="image/webp" />
            <img
              src="/images/hero.webp"
              alt="A contemporary residence at golden hour: a travertine volume cantilevered over a glass pavilion, mirrored in a long still pool."
              width={1920}
              height={1080}
              fetchPriority="high"
              className="hero-img absolute inset-0 size-full object-cover object-[58%_50%]"
            />
          </picture>
        </div>
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute inset-0 bg-night/15" />
          <div className="absolute inset-x-0 bottom-0 h-[70%] bg-gradient-to-t from-night/75 via-night/25 to-transparent" />
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-night/45 to-transparent" />
        </div>

        <div className="hero-copy frame absolute inset-0 flex flex-col justify-end pb-9 text-ivory lg:pb-14">
          <p className="hero-fade caption mb-6 flex items-center gap-4 lg:mb-9">
            <span className="h-px w-10 bg-ivory/60" />
            Architecture &amp; Interiors — Est. 2013
          </p>
          <h1 id="hero-title" aria-label="Designing spaces. Creating feelings." className="display-caps text-[clamp(2.35rem,7.9vw,9.4rem)] leading-[0.98] tracking-[0.02em]">
            {LINES.map((line, i) => (
              <span key={line} className="line-mask" aria-hidden="true">
                <span className={`hero-line ${i === 1 ? 'italic lg:pl-[1.4em]' : ''}`}>{line}</span>
              </span>
            ))}
          </h1>
          <div className="mt-8 grid items-end gap-7 lg:mt-12 lg:grid-cols-12">
            <p className="hero-fade max-w-md text-[1.0625rem] leading-relaxed text-ivory/85 lg:col-span-5 lg:col-start-1">
              Architecture is more than structure. It is the art of shaping how we experience life.
            </p>
            <div className="hero-fade lg:col-span-3 lg:col-start-7">
              <ArrowLink href="#projects" light>
                Explore our work
              </ArrowLink>
            </div>
            <a
              href="#studio"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget('#studio');
              }}
              className="hero-fade hidden items-center gap-4 justify-self-end lg:col-span-3 lg:col-start-10 lg:flex"
              aria-label="Scroll to the studio introduction"
            >
              <span className="caption">Scroll</span>
              <span className="relative block h-12 w-px overflow-hidden bg-ivory/30">
                <span className="absolute inset-0 bg-ivory" style={{ animation: 'drop 2.8s cubic-bezier(0.76,0,0.24,1) infinite' }} />
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
