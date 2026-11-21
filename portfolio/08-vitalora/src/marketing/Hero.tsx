import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { VISIT_ICON } from '../components/care/Doctors';
import { GoalRing } from '../components/care/Goals';
import { StageBar } from '../components/charts/charts';
import { Icon } from '../components/ui/Icon';
import { Avatar, CountUp, EASE } from '../components/ui/kit';
import { Picture } from '../components/ui/Picture';
import { VISIT_TYPES, doctor, face } from '../data/doctors';
import { dayMetrics, sleepTotal } from '../data/health';
import { useGsap } from '../hooks/useGsap';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { TODAY } from '../lib/clock';
import { dateFriendly, duration, number, time12 } from '../lib/format';
import { gsap } from '../lib/gsap';
import { Link, scrollToId } from '../lib/router';
import { todayProgress, upcoming, useDemo } from '../store/demo';

/** Points on the figure, as percentages of its box. */
const SPOTS = [
  { id: 'heart', x: 53, y: 28, label: 'Heart', side: 'right' as const },
  { id: 'breath', x: 36, y: 36, label: 'Breathing', side: 'left' as const },
  { id: 'core', x: 50, y: 58, label: 'Core & posture', side: 'left' as const },
  { id: 'move', x: 67, y: 80, label: 'Movement', side: 'left' as const },
];

// the figure melts into the page on every side
const MASK = 'linear-gradient(to bottom, transparent 0%, #000 12%, #000 78%, transparent 100%), linear-gradient(to right, transparent 0%, #000 13%, #000 87%, transparent 100%)';
const FADE = { maskImage: MASK, WebkitMaskImage: MASK, maskComposite: 'intersect', WebkitMaskComposite: 'source-in' } as const;

function Ecg({ className = '' }: { className?: string }) {
  const d = 'M0 20h22l5-3 5 3h10l4-14 5 26 5-18 4 6h16l5-4 6 4h20l4-12 5 22 4-14 4 4h18';
  return (
    <svg viewBox="0 0 180 40" className={className} fill="none" aria-hidden>
      <path d={d} stroke="var(--color-coral)" strokeOpacity={0.2} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke="var(--color-coral)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="0.3 0.7" style={{ ['--len' as string]: 1, animation: 'ecg 3.4s linear infinite' }} />
    </svg>
  );
}

export function Hero() {
  const { state } = useDemo();
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const fine = useMediaQuery('(hover: hover) and (pointer: fine)');
  const [spot, setSpot] = useState(0);
  const [held, setHeld] = useState(false);

  const today = dayMetrics(TODAY);
  const progress = todayProgress(state);
  const next = upcoming(state)[0];
  const nextDoctor = next ? doctor(next.doctorId) : undefined;
  const detail: Record<string, string> = {
    heart: `${today.restingHr} bpm resting`,
    breath: 'Calm and steady',
    core: 'Posture reminders on',
    move: `${number(progress.steps.value)} steps today`,
  };

  // the highlighted point moves on by itself until someone takes over
  useEffect(() => {
    if (held || reduce) return;
    const t = window.setInterval(() => setSpot((s) => (s + 1) % SPOTS.length), 3400);
    return () => window.clearInterval(t);
  }, [held, reduce]);

  useGsap(
    root,
    () => {
      if (reduce || !fine || !stage.current) return;
      // the whole scene leans gently towards the pointer
      const rx = gsap.quickTo(stage.current, 'rotationX', { duration: 1.1, ease: 'power3.out' });
      const ry = gsap.quickTo(stage.current, 'rotationY', { duration: 1.1, ease: 'power3.out' });
      const el = root.current!;
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 9);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 7);
      };
      const leave = () => {
        rx(0);
        ry(0);
      };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      return () => {
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerleave', leave);
      };
    },
    [reduce, fine],
  );

  // with reduced motion everything is simply there
  const rise = (delay: number) => (reduce ? { initial: false as const } : { initial: { opacity: 0, y: 26 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, ease: EASE, delay } });
  const float = (delay: number, x = 0) => (reduce ? { initial: false as const } : { initial: { opacity: 0, scale: 0.9, x }, animate: { opacity: 1, scale: 1, x: 0 }, transition: { duration: 0.9, ease: EASE, delay } });

  return (
    <section id="top" ref={root} className="relative isolate overflow-clip bg-ice">
      {/* organic light */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="wash-mint absolute -left-[12%] top-[8%] h-[70%] w-[55%]" style={{ animation: 'drift 18s ease-in-out infinite' }} />
        <div className="wash-sky absolute -right-[10%] -top-[14%] h-[80%] w-[60%]" style={{ animation: 'drift-b 22s ease-in-out infinite' }} />
        <div className="wash-white absolute left-[30%] top-[40%] h-[70%] w-[50%]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-white" />
      </div>

      <div className="wrap grid min-h-[100svh] grid-cols-1 items-center gap-8 pb-14 pt-28 lg:grid-cols-12 lg:gap-4 lg:pb-16 lg:pt-32">
        <div className="lg:col-span-6">
          <motion.p {...rise(0.1)} className="eyebrow inline-flex max-w-full items-center gap-2 rounded-full bg-white py-1.5 pl-2 pr-4 text-deep shadow-[var(--shadow-soft)]">
            <span className="tag tag-mint flex-none">Concept</span>
            <span className="truncate">A healthier tomorrow starts today</span>
          </motion.p>

          <h1 className="display mt-6 text-[clamp(3rem,10.5vw,6.6rem)] text-deep" aria-label="Your health. Our priority.">
            <motion.span {...rise(0.2)} className="block" aria-hidden>
              Your health.
            </motion.span>
            <motion.span {...rise(0.32)} className="relative block w-max max-w-full" aria-hidden>
              <span className="bg-gradient-to-r from-teal via-lagoon to-[#3fb6a8] bg-clip-text pb-[0.1em] text-transparent">Our priority.</span>
              <svg viewBox="0 0 400 24" preserveAspectRatio="none" className="absolute -bottom-[0.02em] left-0 h-[0.16em] w-full" fill="none">
                <path d="M2 14h120l14-9 16 16 14-12 10 5h222" stroke="var(--color-mint)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" pathLength={1} style={{ strokeDasharray: 1, strokeDashoffset: 1, animation: 'dash 1.6s var(--ease-calm) 1.1s forwards' }} />
              </svg>
            </motion.span>
          </h1>

          <motion.p {...rise(0.5)} className="mt-7 max-w-[31rem] text-lg leading-relaxed text-slate md:text-xl">
            Smarter healthcare experiences designed around you. Discover a better way to manage your wellbeing.
          </motion.p>

          <motion.div {...rise(0.62)} className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={() => scrollToId('platform')} className="btn btn-deep btn-lg">
              Explore Vitalora <Icon name="arrowRight" className="go h-4 w-4" />
            </button>
            <button type="button" onClick={() => scrollToId('specialists')} className="btn btn-soft btn-lg">
              <Icon name="search" className="h-4 w-4" /> Find a specialist
            </button>
          </motion.div>

          <motion.div {...rise(0.78)} className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4">
            <div className="flex items-center">
              {['dr-marlowe', 'dr-asante', 'dr-sato', 'dr-okonkwo'].map((id, i) => (
                <span key={id} className={i ? '-ml-3' : ''}>
                  <Avatar src={face(id)} size="h-11 w-11" ring />
                </span>
              ))}
              <p className="ml-3 text-sm leading-snug text-slate">
                <span className="block font-semibold text-ink">8 sample specialists</span>
                across 8 fields of care
              </p>
            </div>
            <Link to="/portal" className="group flex items-center gap-2 text-sm font-semibold text-deep">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-white shadow-[var(--shadow-soft)] transition-transform duration-300 group-hover:scale-110">
                <Icon name="grid" className="h-4 w-4" />
              </span>
              <span className="underline-offset-4 group-hover:underline">Preview the patient portal</span>
            </Link>
          </motion.div>
        </div>

        {/* the visual: an anatomy figure with a living interface around it */}
        <div className="lg:col-span-6">
          <div className="relative mx-auto aspect-[4/5] w-full max-w-[26rem] [perspective:1400px] sm:max-w-[30rem] lg:ml-auto lg:mr-4 lg:max-w-[33rem]">
            <div ref={stage} className="absolute inset-0 [transform-style:preserve-3d]">
              {/* halo and orbit */}
              <div className="absolute inset-[9%] bg-gradient-to-br from-mint-soft via-white to-sky-soft" style={{ animation: 'morph 16s ease-in-out infinite', borderRadius: '58% 42% 55% 45% / 46% 54% 46% 54%' }} aria-hidden />
              <svg viewBox="0 0 400 500" className="absolute inset-0 h-full w-full" fill="none" aria-hidden>
                <g style={{ transformOrigin: '200px 250px', animation: 'orbit 46s linear infinite' }}>
                  <ellipse cx="200" cy="250" rx="186" ry="226" stroke="var(--color-teal)" strokeOpacity="0.22" strokeDasharray="2 10" strokeLinecap="round" strokeWidth="1.5" />
                  <circle cx="200" cy="24" r="5" fill="var(--color-lagoon)" />
                  <circle cx="386" cy="250" r="3.5" fill="var(--color-sky)" />
                </g>
                <ellipse cx="200" cy="250" rx="150" ry="192" stroke="var(--color-teal)" strokeOpacity="0.1" strokeWidth="1" />
              </svg>

              {/* figure */}
              <motion.div className="absolute inset-x-[10%] inset-y-[3%]" initial={reduce ? false : { opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.4, ease: EASE, delay: 0.3 }}>
                <div className="relative h-full w-full" style={FADE}>
                  <Picture src="/images/figure" alt="A translucent glass model of a human torso with a softly glowing heart: an illustrative health visual" sizes="(min-width: 1024px) 430px, 80vw" priority className="h-full w-full object-contain" />
                  {/* a soft scan line travelling down the body */}
                  <div className="pointer-events-none absolute inset-x-[8%] top-0 h-full" aria-hidden>
                    <div className="h-[3px] rounded-full bg-gradient-to-r from-transparent via-lagoon/70 to-transparent shadow-[0_0_26px_8px_rgb(143_227_200/0.55)]" style={{ animation: 'scan 8s var(--ease-breath) infinite' }} />
                  </div>
                </div>

                {/* points of interest */}
                <div role="group" aria-label="Explore the visual">
                  {SPOTS.map((s, i) => {
                    const on = i === spot;
                    return (
                      <div key={s.id} className="absolute h-0 w-0" style={{ left: `${s.x}%`, top: `${s.y}%` }}>
                        <button type="button" onClick={() => { setSpot(i); setHeld(true); }} onMouseEnter={() => { setSpot(i); setHeld(true); }} onFocus={() => { setSpot(i); setHeld(true); }} aria-pressed={on} aria-label={`${s.label}: ${detail[s.id]} (sample)`} className="relative grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full">
                          <span className={`absolute h-4 w-4 rounded-full ${on ? 'bg-mint' : 'bg-white/70'}`} style={{ animation: 'pulse-ring 2.6s ease-out infinite', animationDelay: `${i * 0.5}s` }} />
                          <span className={`relative h-3.5 w-3.5 rounded-full ring-[3px] ring-white transition-colors duration-300 ${on ? 'bg-deep' : 'bg-lagoon'}`} />
                        </button>
                        <motion.div initial={false} animate={{ opacity: on ? 1 : 0, x: on ? 0 : s.side === 'right' ? -8 : 8 }} transition={{ duration: 0.4, ease: EASE }} className={`pointer-events-none absolute top-0 w-max -translate-y-1/2 rounded-2xl bg-deep px-3 py-2 text-white shadow-[var(--shadow-lift)] ${s.side === 'right' ? 'left-5' : 'right-5'}`} aria-hidden>
                          <p className="text-xs font-semibold text-mint">{s.label}</p>
                          <p className="text-[0.8125rem] font-semibold">{detail[s.id]}</p>
                        </motion.div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>

              {/* floating interface */}
              <motion.div {...float(0.9, -16)} className="absolute -left-1 top-[5%] w-[11.5rem] sm:-left-6 sm:w-[13rem]" style={{ z: 70 }}>
                <div className="card p-3.5" style={{ animation: reduce ? undefined : 'bob 7s ease-in-out infinite' }}>
                  <p className="flex items-center gap-2 text-xs font-semibold text-slate">
                    <span className="grid h-7 w-7 place-items-center rounded-xl bg-coral-soft text-coral">
                      <Icon name="heart" className="h-4 w-4" />
                    </span>
                    Resting heart rate
                  </p>
                  <p className="figure mt-2 text-[1.7rem] leading-none">
                    <CountUp value={today.restingHr} /> <span className="text-sm font-semibold text-slate">bpm</span>
                  </p>
                  <Ecg className="mt-1.5 h-8 w-full" />
                </div>
              </motion.div>

              {nextDoctor && next && (
                <motion.div {...float(1.05, 16)} className="absolute -right-1 top-[36%] w-[12.5rem] sm:-right-8 sm:w-[14.5rem]" style={{ z: 110 }}>
                  <div className="card p-3.5" style={{ animation: reduce ? undefined : 'bob 8.5s ease-in-out 0.8s infinite' }}>
                    <p className="text-xs font-semibold text-slate">Next visit</p>
                    <div className="mt-2 flex items-center gap-2.5">
                      <Avatar src={face(nextDoctor.id)} size="h-11 w-11" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{nextDoctor.name}</p>
                        <p className="truncate text-xs text-slate">{nextDoctor.specialty}</p>
                      </div>
                    </div>
                    <p className="mt-2.5 flex items-center gap-1.5 rounded-xl bg-mint-soft px-2.5 py-1.5 text-xs font-semibold text-deep">
                      <Icon name={VISIT_ICON[next.type]} className="h-3.5 w-3.5 flex-none" />
                      <span className="sr-only">{VISIT_TYPES[next.type].short} visit, </span>
                      <span className="truncate">
                        {dateFriendly(next.date)} · {time12(next.time)}
                      </span>
                    </p>
                  </div>
                </motion.div>
              )}

              <motion.div {...float(1.2, -16)} className="absolute bottom-[9%] left-0 hidden w-[12.5rem] xs:block sm:-left-4" style={{ z: 90 }}>
                <div className="card p-3.5" style={{ animation: reduce ? undefined : 'bob 9s ease-in-out 1.4s infinite' }}>
                  <p className="flex items-center gap-2 text-xs font-semibold text-slate">
                    <span className="grid h-7 w-7 place-items-center rounded-xl bg-sky-soft text-[#134b6b]">
                      <Icon name="moon" className="h-4 w-4" />
                    </span>
                    Last night
                  </p>
                  <p className="figure mt-2 text-[1.5rem] leading-none">{duration(sleepTotal(today.sleep))}</p>
                  <div className="mt-2.5">
                    <StageBar sleep={today.sleep} />
                  </div>
                </div>
              </motion.div>

              <motion.div {...float(1.35, 16)} className="absolute bottom-[1%] right-[4%] hidden xs:block" style={{ z: 50 }}>
                <div className="card flex items-center gap-3 p-3 pr-4" style={{ animation: reduce ? undefined : 'bob 7.5s ease-in-out 0.4s infinite' }}>
                  <GoalRing size={58} />
                  <p className="text-xs leading-snug text-slate">
                    <span className="block text-sm font-semibold text-ink">Today’s goals</span>
                    sample progress
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
          <p className="mt-3 text-center text-xs text-slate lg:pr-4 lg:text-right">Illustrative visual · every figure is sample data</p>
        </div>
      </div>

      {/* scroll cue */}
      <button type="button" onClick={() => scrollToId('platform')} className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-3 rounded-full bg-white py-2 pl-2.5 pr-4 text-sm font-semibold text-deep shadow-[var(--shadow-soft)] [@media(min-height:46rem)]:lg:flex" aria-label="Scroll to learn about the platform">
        <span className="relative block h-8 w-5 rounded-full bg-mint-soft">
          <span className="absolute left-1/2 top-1.5 -ml-[3px] h-1.5 w-1.5 rounded-full bg-teal" style={{ animation: 'cue 2.2s var(--ease-calm) infinite' }} />
        </span>
        Scroll to explore
      </button>
    </section>
  );
}
