import { useRef } from 'react';
import { useShop } from '../context/Shop';
import { useGsap } from '../hooks/useGsap';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useReveals } from '../hooks/useReveals';
import { CAMPAIGN_FRAMES, SEASON } from '../data/content';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { scrollToTarget } from '../lib/scroll';
import { Picture } from '../components/Picture';

const STRIPS = 6;
const N = CAMPAIGN_FRAMES.length;

/** Vertical strips that open from the floor or fall from the ceiling. */
function strips(ys: number[], from: 'bottom' | 'top') {
  const edge = from === 'bottom' ? 100 : 0;
  const pts = [`0% ${edge}%`];
  ys.forEach((y, i) => {
    const v = from === 'bottom' ? y : 100 - y;
    pts.push(`${(i / STRIPS) * 100}% ${v}%`, `${((i + 1) / STRIPS) * 100}% ${v}%`);
  });
  pts.push(`100% ${edge}%`);
  return `polygon(${pts.join(',')})`;
}

/** Desktop: the section pins and each frame is cut in by scrolling. */
function Pinned() {
  const root = useRef<HTMLElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const { entered } = useShop();

  useGsap(
    root,
    () => {
      if (!entered) return;
      const frames = gsap.utils.toArray<HTMLElement>('.cmp-frame');
      const captions = gsap.utils.toArray<HTMLElement>('.cmp-caption');
      const marks = gsap.utils.toArray<HTMLElement>('.cmp-mark');
      gsap.set(captions.slice(1), { autoAlpha: 0, y: 26 });
      gsap.set(marks[0], { opacity: 1 });

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: `+=${(N - 1) * 95}%`,
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
        },
      });
      trigger.current = tl.scrollTrigger ?? null;

      frames.forEach((frame, i) => {
        if (i === 0) return;
        const from = i % 2 ? 'bottom' : 'top';
        const ys = Array(STRIPS).fill(100);
        const paint = () => (frame.style.clipPath = strips(ys, from));
        paint();
        const at = i - 1;
        ys.forEach((_, k) => {
          const order = from === 'bottom' ? k : STRIPS - 1 - k;
          tl.to(ys, { [k]: 0, duration: 0.62, ease: 'power2.inOut', onUpdate: paint }, at + 0.08 + order * 0.045);
        });
        const img = frame.querySelector('img');
        if (img) tl.fromTo(img, { scale: 1.18 }, { scale: 1, duration: 1 }, at);
        const prev = frames[i - 1].querySelector('img');
        if (prev) tl.to(prev, { yPercent: from === 'bottom' ? -6 : 6, duration: 1 }, at);
        tl.to(captions[i - 1], { autoAlpha: 0, y: -26, duration: 0.25 }, at + 0.2)
          .to(captions[i], { autoAlpha: 1, y: 0, duration: 0.3 }, at + 0.55)
          .to(marks[i - 1], { opacity: 0.4, duration: 0.2 }, at + 0.4)
          .to(marks[i], { opacity: 1, duration: 0.2 }, at + 0.4);
      });
      tl.to('.cmp-progress', { scaleX: 1, duration: N - 1 }, 0);
    },
    [entered],
  );

  const jump = (i: number) => {
    const st = trigger.current;
    if (!st) return;
    scrollToTarget(st.start + ((st.end - st.start) * i) / (N - 1) + 2);
  };

  return (
    <section ref={root} id="campaign" className="relative h-screen overflow-hidden bg-noir text-ivory" aria-labelledby="campaign-title">
      {CAMPAIGN_FRAMES.map((frame, i) => (
        <div key={frame.image} className="cmp-frame absolute inset-0 overflow-hidden" style={{ zIndex: i }}>
          <Picture src={frame.image} alt={frame.alt} sizes="100vw" className="size-full object-cover" />
        </div>
      ))}
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-noir/80 via-noir/10 to-noir/35" aria-hidden="true" />

      <div className="gutter absolute inset-x-0 top-0 z-20 flex items-center justify-between pt-28">
        <p className="label">D · The campaign</p>
        <p className="label hidden text-ivory/70 md:block">The Art of Being · {SEASON} · Photographed in Paris</p>
      </div>

      <div className="gutter absolute inset-x-0 bottom-0 z-20 pb-12">
        <h2 id="campaign-title" className="sr-only">
          The campaign: The Art of Being
        </h2>
        <div className="relative h-[15.5rem]">
          {CAMPAIGN_FRAMES.map((frame) => (
            <div key={frame.no} className="cmp-caption absolute inset-x-0 bottom-0 flex items-end justify-between gap-10">
              <div className="flex items-end gap-8">
                <span className="serif-i text-[7.5rem] leading-[0.8] text-champagne-light">{frame.no}</span>
                <div className="pb-1">
                  <p className="display text-[clamp(3rem,5.6vw,6.4rem)]">{frame.title}</p>
                </div>
              </div>
              <p className="serif max-w-[24rem] pb-2 text-[1.3rem] leading-snug text-ivory/90">{frame.caption}</p>
            </div>
          ))}
        </div>
        <div className="mt-9 flex items-center gap-6">
          <div className="relative h-px flex-1 bg-ivory/25">
            <span className="cmp-progress absolute inset-0 origin-left scale-x-0 bg-champagne-light" />
          </div>
          <ol className="flex items-center gap-1" aria-label="Campaign frames">
            {CAMPAIGN_FRAMES.map((frame, i) => (
              <li key={frame.no}>
                <button type="button" className="cmp-mark serif flex h-10 min-w-10 items-center justify-center px-2 text-[1.05rem] opacity-40 transition-opacity hover:!opacity-100" onClick={() => jump(i)} aria-label={`Frame ${i + 1}: ${frame.title}`}>
                  {frame.no}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/** Small screens and reduced motion: the frames become a rail to swipe through. */
function Rail() {
  const root = useRef<HTMLElement>(null);
  useReveals(root);
  return (
    <section ref={root} id="campaign" className="relative overflow-hidden bg-noir pb-20 pt-20 text-ivory lg:pb-28 lg:pt-28" aria-labelledby="campaign-title">
      <div className="gutter">
        <div className="flex items-center justify-between border-b border-ivory/20 pb-5" data-fade>
          <p className="label">D · The campaign</p>
          <p className="label text-ivory/60">Swipe</p>
        </div>
        <h2 id="campaign-title" className="display mt-10 text-[clamp(2.9rem,13vw,5.5rem)]" data-lines aria-label="The Art of Being">
          <span className="mask" aria-hidden="true">
            <span>The Art</span>
          </span>
          <span className="mask" aria-hidden="true">
            <span>
              <span className="serif-i mr-[0.12em] text-[0.68em] lowercase text-champagne-light">of</span>Being
            </span>
          </span>
        </h2>
        <p className="body mt-6 max-w-md text-ivory/70" data-fade>
          Five frames from the campaign, photographed in Paris for {SEASON}.
        </p>
      </div>
      <ol className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[clamp(1.25rem,4.2vw,4.5rem)] pb-2 sm:gap-6" aria-label="Campaign frames, scroll horizontally" tabIndex={0} data-lenis-prevent-touch>
        {CAMPAIGN_FRAMES.map((frame) => (
          <li key={frame.no} className="w-[82vw] shrink-0 snap-center sm:w-[60vw] lg:w-[46vw]">
            <div className="aspect-[4/5] overflow-hidden bg-bordeaux-deep">
              <Picture src={`${frame.image}-m`} alt={frame.alt} sizes="(min-width: 1024px) 46vw, 82vw" className="size-full object-cover" />
            </div>
            <div className="mt-5 flex items-baseline gap-4">
              <span className="serif-i text-[2rem] leading-none text-champagne-light">{frame.no}</span>
              <p className="serif text-[1.6rem] leading-none">{frame.title}</p>
            </div>
            <p className="mt-3 max-w-sm text-[0.92rem] leading-relaxed text-ivory/70">{frame.caption}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** D · The campaign: a full-width cinematic gallery. */
export function Campaign() {
  const desktop = useMediaQuery('(min-width: 1024px) and (prefers-reduced-motion: no-preference)');
  return desktop ? <Pinned /> : <Rail />;
}
