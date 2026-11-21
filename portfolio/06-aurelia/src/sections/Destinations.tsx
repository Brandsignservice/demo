import { useEffect, useMemo, useRef, useState } from 'react';
import { Arrow, Chevron } from '../components/Icons';
import { Picture } from '../components/Picture';
import { useSite } from '../context/Site';
import { DESTINATIONS, MOODS, type Mood } from '../data/content';
import { useGsap } from '../hooks/useGsap';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useReveals } from '../hooks/useReveals';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { scrollToTarget } from '../lib/scroll';

type Filter = Mood | 'all';
const FILTERS: { id: Filter; label: string }[] = [{ id: 'all', label: 'All places' }, ...MOODS.filter((m) => m.id !== 'adventure')];
const pad = (n: number) => String(n).padStart(2, '0');

export function Destinations() {
  const { openModal, entered } = useSite();
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const sun = useRef<HTMLSpanElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [current, setCurrent] = useState(0);
  const [ends, setEnds] = useState({ start: true, end: false });

  const roomy = useMediaQuery('(min-width: 1024px) and (min-height: 720px)');
  const reduce = useMediaQuery('(prefers-reduced-motion: reduce)');
  const pinned = roomy && !reduce;

  const list = useMemo(() => DESTINATIONS.filter((d) => filter === 'all' || d.moods.includes(filter)), [filter]);
  const total = list.length + 1; // plus the closing card

  const cards = () => Array.from(track.current?.querySelectorAll<HTMLElement>('[data-card]') ?? []);
  const distance = () => Math.max(0, (track.current?.scrollWidth ?? 0) - (viewport.current?.clientWidth ?? 0));

  /** Reflects how far along the gallery is, whichever way it is being scrolled. */
  const report = (progress: number) => {
    const p = Math.min(1, Math.max(0, progress));
    if (fill.current) fill.current.style.transform = `scaleX(${p})`;
    if (sun.current) sun.current.style.left = `${p * 100}%`;
    const items = cards();
    const base = items[0]?.offsetLeft ?? 0;
    const x = p * distance() + 12;
    let at = 0;
    items.forEach((c, i) => {
      if (c.offsetLeft - base <= x) at = i;
    });
    if (p > 0.995) at = items.length - 1;
    setCurrent(at);
    setEnds({ start: p < 0.005, end: p > 0.995 || distance() < 8 });
  };

  useReveals(root, [pinned]);

  // Desktop: the section pins and the row of places slides sideways as the page scrolls.
  useGsap(
    root,
    () => {
      trigger.current = null;
      if (!pinned || !entered || !track.current || !pin.current) return;
      if (distance() < 40) {
        report(0);
        return;
      }
      const slide = gsap.to(track.current, { x: () => -distance(), ease: 'none' });
      trigger.current = ScrollTrigger.create({
        trigger: pin.current,
        start: 'top top',
        end: () => `+=${distance()}`,
        pin: true,
        scrub: 0.8,
        animation: slide,
        invalidateOnRefresh: true,
        anticipatePin: 1,
        onUpdate: (self) => report(self.progress),
        onRefresh: (self) => report(self.progress),
      });
      // each photograph drifts inside its arch as it crosses the screen
      gsap.utils.toArray<HTMLElement>('[data-card-img]').forEach((img) => {
        gsap.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: img.parentElement, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true } });
      });
      return () => {
        trigger.current = null;
      };
    },
    [pinned, entered, filter],
  );

  // Touch and reduced motion: the row scrolls natively and snaps card by card.
  useEffect(() => {
    const el = viewport.current;
    if (!el || pinned) return;
    const onScroll = () => report(distance() ? el.scrollLeft / distance() : 0);
    onScroll();
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      el.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pinned, filter]);

  /** Moves one card along: to the next card that is clearly ahead of (or behind) where the row now sits. */
  const move = (dir: 1 | -1) => {
    const items = cards();
    if (!items.length) return;
    const base = items[0].offsetLeft;
    const st = trigger.current;
    const x = st ? st.progress * distance() : (viewport.current?.scrollLeft ?? 0);
    const offsets = items.map((c) => c.offsetLeft - base);
    const ahead = offsets.find((o) => o > x + 48);
    const behind = [...offsets].reverse().find((o) => o < x - 48);
    const offset = dir > 0 ? (ahead ?? distance()) : (behind ?? 0);
    if (st) {
      const p = distance() ? Math.min(1, offset / distance()) : 0;
      scrollToTarget(st.start + (st.end - st.start) * p);
    } else {
      viewport.current?.scrollTo({ left: offset, behavior: reduce ? 'auto' : 'smooth' });
    }
  };

  const choose = (next: Filter) => {
    if (next === filter) return;
    // start the new selection from its first card
    const st = trigger.current;
    if (st && st.progress > 0.001) scrollToTarget(st.start, true);
    viewport.current?.scrollTo({ left: 0 });
    setFilter(next);
  };

  return (
    <section id="destinations" ref={root} className="relative" aria-labelledby="destinations-title">
      <div ref={pin} className={`flex flex-col ${pinned ? 'h-[100svh] pb-6 pt-[4.75rem]' : 'py-[clamp(4rem,9vw,7rem)]'}`}>
        <div className={`wrap flex flex-col gap-7 ${pinned ? 'lg:flex-row lg:items-end lg:justify-between' : 'xl:flex-row xl:items-end xl:justify-between'}`}>
          <div>
            <p data-fade className="label eyebrow text-ink/60">
              Explore the world
            </p>
            <h2 id="destinations-title" data-lines className={`display mt-4 ${pinned ? 'text-[clamp(2.2rem,3.7vw,3.5rem)]' : 'text-[clamp(2.5rem,5.4vw,5rem)]'}`}>
              <span className="mask">
                <span>Six places we</span>
              </span>
              <span className="mask">
                <span>
                  know <span className="serif-i text-ember">by heart.</span>
                </span>
              </span>
            </h2>
          </div>
          <div data-fade className={pinned ? 'lg:max-w-[34rem]' : 'xl:max-w-[34rem]'}>
            <div className={`-mx-[clamp(1.25rem,5vw,4.5rem)] flex gap-2 overflow-x-auto px-[clamp(1.25rem,5vw,4.5rem)] pb-1 no-scrollbar lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 ${pinned ? 'lg:justify-end' : 'xl:justify-end'}`} role="group" aria-label="Filter destinations by mood">
              {FILTERS.map((f) => {
                const on = f.id === filter;
                const n = f.id === 'all' ? DESTINATIONS.length : DESTINATIONS.filter((d) => d.moods.includes(f.id as Mood)).length;
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => choose(f.id)}
                    className={`chip !min-h-11 flex-none !px-4 transition-colors duration-300 ${on ? '!border-ocean bg-ocean text-shell' : 'bg-shell/60 text-ink/80 hover:border-ink/50'}`}
                  >
                    {f.label}
                    <span className={`text-[0.6875rem] ${on ? 'text-shell/70' : 'text-ink/45'}`}>{n}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div
          ref={viewport}
          className={`mt-7 flex min-h-0 flex-1 ${pinned ? 'items-center [overflow-x:clip]' : 'snap-x snap-mandatory overflow-x-auto scroll-px-[clamp(1.25rem,5vw,4.5rem)] no-scrollbar'}`}
          tabIndex={pinned ? undefined : 0}
          role="region"
          aria-label={`Destination gallery, ${list.length} of ${DESTINATIONS.length} places shown`}
        >
          <div ref={track} key={filter} className="flex w-max items-start gap-5 px-[clamp(1.25rem,5vw,4.5rem)] will-change-transform md:gap-8 lg:gap-12">
            {list.map((d, i) => (
              <article
                key={d.id}
                data-card
                className={`group relative w-[min(74vw,19rem)] flex-none snap-start md:w-[20rem] ${pinned ? '!w-[calc(min(46vh_-_3rem,31rem)*0.75)]' : ''} ${i % 2 ? 'lg:mt-6 [@media(min-height:56rem)]:lg:mt-12' : ''}`}
                style={{ animation: `card-in 0.9s var(--ease-tide) ${0.08 * i}s backwards` }}
              >
                <button type="button" onClick={() => openModal({ kind: 'destination', id: d.id })} className="block w-full rounded-[1.75rem] text-left" aria-label={`${d.name}: ${d.tagline}. Open details`}>
                  <span className="arch relative block aspect-[3/4] overflow-hidden bg-sand">
                    <span data-card-img className="absolute inset-y-0 -left-[8%] -right-[8%] block">
                      <Picture src={d.image} alt={d.alt} sizes="(min-width: 1024px) 360px, 300px" className="h-full w-full object-cover transition-transform duration-[1.4s] ease-[var(--ease-tide)] group-hover:scale-[1.07]" />
                    </span>
                    <span className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-abyss/70 to-transparent" />
                    <span className="absolute bottom-5 left-5 flex items-end gap-3 text-white">
                      <span className="serif-i text-5xl leading-none">{pad(i + 1)}</span>
                      <span className="label pb-1.5 text-white/80">{d.region}</span>
                    </span>
                    <span className="absolute left-1/2 top-1/2 grid h-24 w-24 -translate-x-1/2 -translate-y-1/2 scale-50 place-items-center rounded-full bg-sunset text-abyss opacity-0 transition-all duration-500 ease-[var(--ease-tide)] group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100">
                      <span className="label">Explore</span>
                    </span>
                  </span>
                  <span className="mt-4 block">
                    <span className="serif block text-[1.9rem] leading-none">{d.name}</span>
                    <span className="mt-2 block text-[0.9375rem] text-ink/65">{d.tagline}</span>
                  </span>
                </button>
              </article>
            ))}

            {/* closing card: a way onwards */}
            <article data-card className={`relative w-[min(74vw,19rem)] flex-none snap-start md:w-[20rem] ${pinned ? '!w-[calc(min(46vh_-_3rem,31rem)*0.75)]' : ''} ${list.length % 2 ? 'lg:mt-6 [@media(min-height:56rem)]:lg:mt-12' : ''}`} style={{ animation: `card-in 0.9s var(--ease-tide) ${0.08 * list.length}s backwards` }}>
              <div className="arch flex aspect-[3/4] flex-col items-center justify-center bg-ocean px-7 text-center text-shell">
                <p className="serif-i text-[1.7rem] leading-tight">Not sure where your somewhere is?</p>
                <p className="mt-3 text-sm text-shell/75">Tell us the month and the mood. We will suggest the place.</p>
                <a
                  href="#discover"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToTarget('#discover');
                  }}
                  className="btn btn-sun btn-sm mt-6"
                >
                  Find my journey <Arrow />
                </a>
              </div>
            </article>
          </div>
        </div>

        {/* progress: a small sun travelling along the horizon */}
        <div className="wrap mt-6 flex items-center gap-5">
          <p className="label w-16 flex-none text-ink/60" aria-live="polite">
            <span className="text-ink">{pad(Math.min(current + 1, total))}</span> / {pad(total)}
          </p>
          <div className="relative h-px flex-1 bg-ink/15">
            <span ref={fill} className="absolute inset-0 origin-left bg-ocean" style={{ transform: 'scaleX(0)' }} />
            <span ref={sun} className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sunset ring-4 ring-ivory" style={{ left: '0%' }} />
          </div>
          <div className="flex flex-none gap-2">
            <button type="button" onClick={() => move(-1)} disabled={ends.start} aria-label="Previous destination" className="grid h-12 w-12 place-items-center rounded-full border border-ink/20 transition-colors hover:border-ocean hover:bg-ocean hover:text-shell disabled:pointer-events-none disabled:opacity-30">
              <Chevron className="h-4 w-4 rotate-180" />
            </button>
            <button type="button" onClick={() => move(1)} disabled={ends.end} aria-label="Next destination" className="grid h-12 w-12 place-items-center rounded-full border border-ink/20 transition-colors hover:border-ocean hover:bg-ocean hover:text-shell disabled:pointer-events-none disabled:opacity-30">
              <Chevron />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
