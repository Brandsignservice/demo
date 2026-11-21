import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Counter } from '../components/Counter';
import { FadeIn, SplitReveal } from '../components/Reveal';
import { SectionLabel } from '../components/SectionLabel';
import { Spotlight } from '../components/Spotlight';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';

/* ------------------------------------------------------------------ */
/* Health                                                              */
/* ------------------------------------------------------------------ */

const ECG_BEAT = 'l18 0 l6 -7 l6 7 l10 0 l5 9 l9 -58 l9 76 l6 -27 l14 0 l10 -13 l12 13 l15 0';
const ECG_PATH = `M0 60 ${Array.from({ length: 10 }, () => ECG_BEAT).join(' ')}`;

function HealthCard() {
  const [bpm, setBpm] = useState(62);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const id = window.setInterval(() => setBpm(60 + Math.round(Math.random() * 5)), 1400);
    return () => window.clearInterval(id);
  }, []);

  const vitals = [
    ['SpO₂', '98', '%'],
    ['HRV', '71', 'ms'],
    ['Skin', '+0.2', '°C'],
    ['Resp.', '14', '/min'],
  ];

  return (
    <Spotlight className="tech-card flex min-h-[30rem] flex-col overflow-hidden p-7 lg:col-span-7 lg:p-10">
      <div className="relative z-10 flex items-start justify-between gap-6">
        <div>
          <p className="eyebrow !text-ember">Health — BioCore™</p>
          <h3 className="headline mt-4 max-w-sm text-3xl lg:text-[2.75rem]">
            A cardiology lab, <span className="serif-accent">worn lightly.</span>
          </h3>
        </div>
        <div className="text-right">
          <div className="tabular flex items-baseline justify-end gap-2 text-6xl font-light leading-none tracking-tighter lg:text-7xl">
            <svg viewBox="0 0 24 22" className="mb-1 w-5 self-center text-ember" fill="currentColor" style={{ animation: 'blink 1s ease-in-out infinite' }} aria-hidden="true">
              <path d="M12 21S1 14.2 1 6.9C1 3.4 3.7 1 6.7 1c2.1 0 4 1.1 5.3 3 1.3-1.9 3.2-3 5.3-3C20.300 1 23 3.400 23 6.900 23 14.200 12 21 12 21z" />
            </svg>
            <span aria-label={`${bpm} beats per minute`}>{bpm}</span>
          </div>
          <p className="eyebrow mt-2">BPM · Live</p>
        </div>
      </div>

      <div className="relative z-10 -mx-7 my-auto py-8 lg:-mx-10" aria-hidden="true">
        <div className="relative h-28 lg:h-36">
          {[18, 50, 82].map((top) => (
            <span key={top} className="absolute inset-x-0 border-t border-dashed border-white/[0.07]" style={{ top: `${top}%` }} />
          ))}
          <svg
            viewBox="0 0 1200 120"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 size-full"
            style={{ maskImage: 'linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent)' }}
          >
            <defs>
              <linearGradient id="ecg-fade" x1="0" x2="1">
                <stop offset="0" stopColor="#ff5a1f" stopOpacity="0" />
                <stop offset="0.12" stopColor="#ff5a1f" />
                <stop offset="0.88" stopColor="#ff5a1f" />
                <stop offset="1" stopColor="#ff5a1f" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={ECG_PATH} fill="none" stroke="rgba(255,90,31,0.22)" strokeWidth="1.25" />
            <path
              d={ECG_PATH}
              fill="none"
              stroke="rgba(255,90,31,0.26)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1200}
              strokeDasharray="260 940"
              style={{ animation: 'ecg 3.2s linear infinite' }}
            />
            <path
              d={ECG_PATH}
              fill="none"
              stroke="url(#ecg-fade)"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1200}
              strokeDasharray="260 940"
              style={{ animation: 'ecg 3.2s linear infinite' }}
            />
          </svg>
        </div>
      </div>

      <dl className="relative z-10 grid grid-cols-4 gap-3 border-t border-white/10 pt-6">
        {vitals.map(([k, v, u]) => (
          <div key={k}>
            <dt className="eyebrow">{k}</dt>
            <dd className="tabular mt-2.5 text-xl font-light tracking-tight lg:text-2xl">
              {v}
              <span className="ml-1 font-mono text-[0.625rem] text-mist">{u}</span>
            </dd>
          </div>
        ))}
      </dl>
    </Spotlight>
  );
}

/* ------------------------------------------------------------------ */
/* GPS                                                                 */
/* ------------------------------------------------------------------ */

const CONTOURS = [
  'M-20 70 C 60 20, 140 110, 220 60 S 360 10, 440 70',
  'M-20 110 C 70 60, 150 150, 230 100 S 350 50, 440 115',
  'M-20 150 C 60 110, 160 190, 240 140 S 360 100, 440 160',
  'M-20 195 C 80 150, 150 230, 250 185 S 370 140, 440 205',
  'M-20 240 C 70 200, 170 270, 250 232 S 360 190, 440 250',
  'M-20 285 C 90 250, 160 315, 260 278 S 370 240, 440 296',
  'M-20 330 C 70 300, 180 355, 262 322 S 380 290, 440 340',
];
const ROUTE = 'M48 300 C 92 262, 104 214, 150 206 S 214 232, 246 180 S 268 104, 322 96 S 372 72, 388 48';

function GpsCard() {
  return (
    <Spotlight className="tech-card relative flex min-h-[30rem] flex-col overflow-hidden p-7 lg:col-span-5 lg:p-10">
      <div className="absolute inset-0" aria-hidden="true">
        <svg viewBox="0 0 420 360" preserveAspectRatio="xMidYMid slice" className="size-full">
          <defs>
            <radialGradient id="map-fade" cx="0.55" cy="0.45" r="0.7">
              <stop offset="0.2" stopColor="#fff" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
            <mask id="map-mask">
              <rect width="420" height="360" fill="url(#map-fade)" />
            </mask>
          </defs>
          <g mask="url(#map-mask)">
            {CONTOURS.map((d, i) => (
              <path key={i} d={d} fill="none" stroke="rgba(201,204,209,0.26)" strokeWidth="1" />
            ))}
            {CONTOURS.map((d, i) => (
              <path key={`b${i}`} d={d} fill="none" stroke="rgba(201,204,209,0.12)" strokeWidth="1" transform="translate(6 22)" />
            ))}
            <path d={ROUTE} fill="none" stroke="rgba(255,90,31,0.25)" strokeWidth="5" strokeLinecap="round" />
            <path
              className="gps-route"
              d={ROUTE}
              fill="none"
              stroke="#ff5a1f"
              strokeWidth="2.5"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1"
              style={{ animation: 'route 5s cubic-bezier(0.65,0,0.35,1) infinite' }}
            />
            <circle cx="48" cy="300" r="4" fill="#0b0b0d" stroke="#c9ccd1" strokeWidth="1.5" />
            <g transform="translate(388 48)">
              <circle r="5" fill="#ff5a1f" />
              <circle r="5" fill="none" stroke="#ff5a1f" style={{ animation: 'pulse-ring 1.8s ease-out infinite', transformOrigin: 'center', transformBox: 'fill-box' }} />
            </g>
          </g>
        </svg>
        <div className="absolute inset-0 bg-gradient-to-t from-coal via-coal/45 to-transparent" />
      </div>

      <div className="relative z-10 flex items-start justify-between">
        <p className="eyebrow !text-ember">Navigation — Dual-band GNSS</p>
        <p className="tabular eyebrow text-right leading-relaxed">
          63.5321° N<br />19.5114° W
        </p>
      </div>
      <div className="relative z-10 mt-auto">
        <h3 className="headline max-w-xs text-3xl lg:text-[2.75rem]">
          Sub-metre, <span className="serif-accent">off the map.</span>
        </h3>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-mist">
          L1 + L5 across five constellations, fused with a barometer and a nine-axis IMU. Canyons, forests and glass towers stop being a problem.
        </p>
        <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-white/10 pt-6">
          {[
            ['Accuracy', '±0.9 m'],
            ['Lock', '2.1 s'],
            ['Offline maps', '32 GB'],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="eyebrow">{k}</dt>
              <dd className="tabular mt-2.5 text-lg font-light tracking-tight lg:text-xl">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Spotlight>
  );
}

/* ------------------------------------------------------------------ */
/* Battery                                                             */
/* ------------------------------------------------------------------ */

function BatteryCard() {
  return (
    <Spotlight className="tech-card flex min-h-[30rem] flex-col overflow-hidden p-7 lg:col-span-5 lg:p-10">
      <p className="eyebrow relative z-10 !text-ember">Power — Silicon-carbon cell</p>
      <div className="relative z-10 my-auto py-6">
        <div className="flex items-end gap-4">
          <Counter to={14} className="text-[clamp(7rem,13vw,11rem)] font-light leading-[0.8] tracking-[-0.06em]" />
          <div className="pb-2">
            <p className="headline text-3xl lg:text-4xl">days.</p>
            <p className="serif-accent text-3xl text-mist lg:text-4xl">Not hours.</p>
          </div>
        </div>
        <div className="mt-9 flex gap-1.5" aria-hidden="true">
          {Array.from({ length: 14 }, (_, i) => (
            <span key={i} className="battery-cell h-9 flex-1 origin-bottom rounded-[3px] bg-white/[0.07]">
              <span
                className="battery-fill block size-full origin-bottom rounded-[3px]"
                style={{ background: `linear-gradient(180deg, #ff8a4c, #ff5a1f ${60 + i * 2}%, #c93a08)`, opacity: 0.35 + (i / 13) * 0.65 }}
              />
            </span>
          ))}
        </div>
        <div className="mt-3 flex justify-between font-mono text-[0.625rem] uppercase tracking-[0.2em] text-fog" aria-hidden="true">
          <span>Mon</span>
          <span>Week 2</span>
          <span>Sun</span>
        </div>
      </div>
      <dl className="relative z-10 grid grid-cols-2 gap-3 border-t border-white/10 pt-6">
        <div>
          <dt className="eyebrow">Fast charge</dt>
          <dd className="tabular mt-2.5 text-lg font-light tracking-tight lg:text-xl">0 → 80% in 28 min</dd>
        </div>
        <div>
          <dt className="eyebrow">Expedition mode</dt>
          <dd className="tabular mt-2.5 text-lg font-light tracking-tight lg:text-xl">Up to 36 days</dd>
        </div>
      </dl>
    </Spotlight>
  );
}

/* ------------------------------------------------------------------ */
/* AI                                                                  */
/* ------------------------------------------------------------------ */

const INSIGHTS = [
  { tag: 'Recovery', text: 'You slept 7h 42m and HRV is 12% above baseline. Today is a day to push.' },
  { tag: 'Focus', text: 'Three meetings back-to-back after 14:00. I’ve moved your run to 07:30 — sunrise is at 07:18.' },
  { tag: 'Route', text: 'Wind turns north-east at the ridge. Take the lower trail and you’ll save eleven minutes.' },
  { tag: 'Health', text: 'Resting heart rate has dropped 4 bpm this month. Whatever you changed — keep it.' },
];

function MindCard() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setI((v) => (v + 1) % INSIGHTS.length), 4600);
    return () => window.clearInterval(id);
  }, []);
  const insight = INSIGHTS[i];

  return (
    <Spotlight className="tech-card relative flex min-h-[30rem] flex-col overflow-hidden p-7 lg:col-span-7 lg:p-10">
      {/* the "mind": layered conic light, slowly turning */}
      <div className="pointer-events-none absolute -right-24 -top-24 size-[30rem] lg:-right-10 lg:-top-32 lg:size-[38rem]" aria-hidden="true">
        <div
          className="absolute inset-[18%] rounded-full opacity-90 blur-2xl"
          style={{
            background: 'conic-gradient(from 0deg, #ff5a1f, #ffb072, #2b1206, #ff3d00, #c9ccd1, #ff5a1f)',
            animation: 'orbit 16s linear infinite',
          }}
        />
        <div className="absolute inset-[26%] rounded-full bg-coal/70 blur-xl" />
        {[30, 22, 14].map((inset, k) => (
          <div
            key={inset}
            className="absolute rounded-full border border-white/10"
            style={{ inset: `${inset}%`, animation: `orbit ${18 + k * 9}s linear infinite ${k % 2 ? 'reverse' : ''}` }}
          >
            <span className="absolute left-1/2 top-0 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-bone" />
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-l from-transparent via-transparent to-coal/60" />
      </div>

      <div className="relative z-10">
        <p className="eyebrow !text-ember">Intelligence — NEXORA Mind</p>
        <h3 className="headline mt-4 max-w-md text-3xl lg:text-[2.75rem]">
          It learns your rhythm. <span className="serif-accent">Then it gets ahead of it.</span>
        </h3>
      </div>

      <div className="relative z-10 mt-auto pt-16">
        <div className="max-w-lg rounded-2xl border border-white/10 bg-ink/70 p-5 backdrop-blur-xl lg:p-6" aria-live="off">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2.5 font-mono text-[0.625rem] uppercase tracking-[0.22em] text-ember">
              <span className="size-1.5 rounded-full bg-ember" style={{ animation: 'blink 1.6s ease-in-out infinite' }} />
              {insight.tag}
            </span>
            <span className="tabular font-mono text-[0.625rem] tracking-[0.2em] text-fog">
              0{i + 1} / 0{INSIGHTS.length}
            </span>
          </div>
          <div className="mt-4 min-h-[5.25rem] sm:min-h-[4.5rem]">
            <AnimatePresence mode="wait">
              <motion.p
                key={i}
                className="text-lg leading-snug tracking-tight lg:text-xl"
                initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -8, filter: 'blur(6px)' }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              >
                {insight.text}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
        <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-white/10 pt-6">
          {[
            ['Processing', 'On-device'],
            ['Neural engine', '8-core N1'],
            ['Your data', 'Never leaves'],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="eyebrow">{k}</dt>
              <dd className="mt-2.5 text-lg font-light tracking-tight lg:text-xl">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Spotlight>
  );
}

/* ------------------------------------------------------------------ */

export function Technology() {
  const root = useRef<HTMLElement>(null);

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.utils.toArray<HTMLElement>('.tech-card').forEach((card, i) => {
      gsap.from(card, {
        autoAlpha: 0,
        y: 70,
        scale: 0.97,
        duration: 1.3,
        ease: 'expo.out',
        delay: (i % 2) * 0.12,
        scrollTrigger: { trigger: card, start: 'top 88%', once: true },
      });
    });
    gsap.from('.battery-fill', {
      scaleY: 0,
      duration: 0.9,
      ease: 'expo.out',
      stagger: 0.07,
      scrollTrigger: { trigger: '.battery-cell', start: 'top 85%', once: true },
    });
  });

  return (
    <section ref={root} id="technology" className="relative z-30 bg-ink py-28 lg:py-44" aria-labelledby="technology-title">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[40rem]" style={{ background: 'radial-gradient(50% 60% at 20% 0%, rgba(255,90,31,0.1), transparent 70%)' }} aria-hidden="true" />
      <div className="wrap relative">
        <SectionLabel index="03" label="Technology" meta="Four systems. One intent." />
        <div className="mt-10 grid items-end gap-8 lg:mt-16 lg:grid-cols-12">
          <SplitReveal
            id="technology-title"
            className="display text-[clamp(2.75rem,8.4vw,9rem)] lg:col-span-8"
            text={['Intelligence,', { text: 'under sapphire.', className: 'serif-accent text-ember' }]}
          />
          <FadeIn className="lg:col-span-4 lg:pb-3">
            <p className="max-w-sm text-base leading-relaxed text-mist">
              Health, navigation, power and on-device intelligence — four systems designed as one, so the technology disappears and the time comes back
              to you.
            </p>
          </FadeIn>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-4 lg:mt-24 lg:grid-cols-12 lg:gap-5">
          <HealthCard />
          <GpsCard />
          <BatteryCard />
          <MindCard />
        </div>
      </div>
    </section>
  );
}
