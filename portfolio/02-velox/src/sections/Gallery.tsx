import { useRef } from 'react';
import { Chapter, MaskLines } from '../components/Reveal';
import { useGsap } from '../hooks/useGsap';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/gsap';

interface Frame {
  src: string;
  small: number;
  full: number;
  ratio: string;
  title: string;
  meta: string;
  alt: string;
  /** vertical placement in the strip */
  shift: string;
  width: string;
}

const FRAMES: Frame[] = [
  { src: '/images/gallery-1', small: 900, full: 1800, ratio: 'aspect-[3/2]', title: 'Rosso Corsa', meta: 'Hall 3 — Modena', alt: 'A red VELOX V12 from the rear three-quarter in a red-lit studio.', shift: 'lg:self-start', width: 'lg:w-[46vw]' },
  { src: '/images/gallery-4', small: 720, full: 1200, ratio: 'aspect-[4/5]', title: 'From above', meta: 'Plan — Rosso', alt: 'A red VELOX V12 seen from high above, its canopy catching a long highlight.', shift: 'lg:self-end', width: 'lg:w-[24vw]' },
  { src: '/images/gallery-2', small: 1000, full: 2000, ratio: 'aspect-[16/9]', title: 'Tunnel run', meta: 'Nero Ossidiana', alt: 'A black VELOX V12 in profile, red and white light bars streaking behind it.', shift: 'lg:self-center', width: 'lg:w-[52vw]' },
  { src: '/images/gallery-3', small: 800, full: 1400, ratio: 'aspect-square', title: 'Face to face', meta: 'Argento Liquido', alt: 'The VELOX V12 head-on, LED blades lit, mirrored in the floor.', shift: 'lg:self-start', width: 'lg:w-[30vw]' },
  { src: '/images/gallery-7', small: 720, full: 1200, ratio: 'aspect-[4/5]', title: '21 inches', meta: 'Forged, centre-lock', alt: 'Rear wheel of a red VELOX V12 with a red brake caliper behind ten forged spokes.', shift: 'lg:self-end', width: 'lg:w-[23vw]' },
  { src: '/images/gallery-6', small: 900, full: 1800, ratio: 'aspect-[3/2]', title: 'Low light', meta: 'Night session', alt: 'Low front view of the VELOX V12 with its light blades glowing.', shift: 'lg:self-center', width: 'lg:w-[44vw]' },
  { src: '/images/gallery-5', small: 800, full: 1400, ratio: 'aspect-square', title: 'One red line', meta: 'Tail — Nero', alt: 'The VELOX V12 from directly behind: a single full-width red tail lamp.', shift: 'lg:self-start', width: 'lg:w-[30vw]' },
  { src: '/images/gallery-8', small: 900, full: 1800, ratio: 'aspect-[3/2]', title: 'Leaving', meta: 'Argento Liquido', alt: 'A silver VELOX V12 from high behind, a red light trail crossing the floor.', shift: 'lg:self-end', width: 'lg:w-[46vw]' },
];

export function Gallery() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const count = useRef<HTMLSpanElement>(null);

  useGsap(root, () => {
    const mm = gsap.matchMedia();
    // desktop: vertical scroll drives the strip sideways while the section is pinned
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const el = track.current!;
      const distance = () => el.scrollWidth - window.innerWidth;
      const tween = gsap.to(el, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: '.gallery-pin',
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.7,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
            if (count.current) count.current.textContent = String(Math.min(FRAMES.length, Math.floor(self.progress * FRAMES.length) + 1)).padStart(2, '0');
          },
        },
      });
      gsap.utils.toArray<HTMLElement>('.gallery-frame img').forEach((img) => {
        gsap.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: img.parentElement, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
      });
      return () => ScrollTrigger.refresh();
    });
    if (prefersReducedMotion()) return;
    mm.add('(max-width: 1023px)', () => {
      const el = track.current!;
      const onScroll = () => {
        const p = el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth);
        if (bar.current) bar.current.style.transform = `scaleX(${p})`;
        if (count.current) count.current.textContent = String(Math.min(FRAMES.length, Math.floor(p * FRAMES.length) + 1)).padStart(2, '0');
      };
      el.addEventListener('scroll', onScroll, { passive: true });
      return () => el.removeEventListener('scroll', onScroll);
    });
  });

  return (
    <section ref={root} id="gallery" className="relative pt-24 lg:pt-40" aria-labelledby="gallery-title">
      <div className="gallery-pin relative flex flex-col overflow-hidden lg:h-screen lg:pb-8 lg:pt-24">
        <div className="shell flex shrink-0 items-end justify-between gap-6">
          <div>
            <Chapter index="07" title="Performance gallery" />
            <MaskLines
              id="gallery-title"
              label="Frames per second."
              className="display mt-6 text-[clamp(2.8rem,6.2vw,6.5rem)]"
              lines={[
                <>
                  <span className="metal">Frames</span> <span className="outline-text">per second.</span>
                </>,
              ]}
            />
          </div>
          <p className="label hidden pb-3 sm:block">
            <span ref={count} className="tabular !text-white">
              01
            </span>{' '}
            / 0{FRAMES.length}
          </p>
        </div>

        <div
          ref={track}
          className="no-scrollbar mt-8 flex min-h-0 flex-1 snap-x snap-mandatory gap-5 overflow-x-auto px-[var(--pad)] max-lg:pb-2 lg:mt-10 lg:w-max lg:snap-none lg:gap-[4vw] lg:overflow-visible"
          tabIndex={0}
          role="group"
          aria-label="Gallery — scroll horizontally"
        >
          {FRAMES.map((f, i) => (
            <figure key={f.src} className={`gallery-frame group relative flex w-[82vw] shrink-0 snap-center flex-col sm:w-[60vw] ${f.width} ${f.shift} lg:max-h-full`}>
              <div className={`brackets relative overflow-hidden bg-carbon ${f.ratio} lg:max-h-[58vh]`}>
                <img
                  src={`${f.src}.webp`}
                  srcSet={`${f.src}-${f.small}.webp ${f.small}w, ${f.src}.webp ${f.full}w`}
                  sizes="(min-width: 1024px) 46vw, 82vw"
                  alt={f.alt}
                  loading="lazy"
                  decoding="async"
                  className="absolute -inset-x-[7%] inset-y-0 h-full w-[114%] max-w-none object-cover transition-[scale,filter] duration-[1400ms] ease-out group-hover:scale-[1.05] group-hover:brightness-110"
                />
                <span className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-red transition-transform duration-700 ease-out group-hover:scale-x-100" aria-hidden="true" />
              </div>
              <figcaption className="mt-4 flex items-baseline justify-between gap-4">
                <span className="flex items-baseline gap-4">
                  <span className="label !text-red">0{i + 1}</span>
                  <span className="font-display text-2xl font-600 uppercase tracking-wide transition-transform duration-500 ease-out group-hover:translate-x-1.5 lg:text-3xl">{f.title}</span>
                </span>
                <span className="label">{f.meta}</span>
              </figcaption>
            </figure>
          ))}
          <div className="hidden w-[6vw] shrink-0 lg:block" aria-hidden="true" />
        </div>

        <div className="shell mt-6 shrink-0">
          <div className="h-px w-full bg-white/12">
            <span ref={bar} className="block h-px w-full origin-left scale-x-0 bg-red" />
          </div>
        </div>
      </div>
    </section>
  );
}
