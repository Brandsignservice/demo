// Section A: what Vitalora is and how its ecosystem fits together.
import { useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Icon, type IconName } from '../components/ui/Icon';
import { CountUp } from '../components/ui/kit';
import { Mark } from '../components/ui/Logo';
import { useGsap } from '../hooks/useGsap';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { gsap } from '../lib/gsap';
import { Reveal, SectionHead } from './parts';

const NODES: { id: string; label: string; icon: IconName; x: number; y: number; text: string; points: string[] }[] = [
  { id: 'patients', label: 'Patients', icon: 'user', x: 18, y: 22, text: 'One calm place for visits, records, reminders and progress, on any device.', points: ['Book and manage visits', 'See records and reports', 'Follow everyday goals'] },
  { id: 'professionals', label: 'Care professionals', icon: 'heart', x: 82, y: 22, text: 'Specialists share summaries and next steps straight into the same space.', points: ['Video, clinic or phone', 'Shared visit summaries', 'Clear follow-up plans'] },
  { id: 'tools', label: 'Intelligent tools', icon: 'spark', x: 50, y: 88, text: 'Gentle tools turn scattered information into a picture that is easy to read.', points: ['Timely reminders', 'Readable trends', 'Everything in one timeline'] },
];

const STEPS = [
  { n: '01', title: 'Find the right specialist', text: 'Search by name or field of care and compare who is available soonest.' },
  { n: '02', title: 'Book in a few taps', text: 'Choose how to meet, pick a time that suits you and send the request.' },
  { n: '03', title: 'Meet your way', text: 'By video, in the clinic or on the phone. The choice stays with you.' },
  { n: '04', title: 'Keep everything together', text: 'Summaries, reports and reminders settle into one organised record.' },
];

const STATS = [
  { value: 8, label: 'sample specialists' },
  { value: 6, label: 'connected services' },
  { value: 3, label: 'ways to meet' },
  { value: 90, label: 'days of sample insights' },
];

export function Platform() {
  const root = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [node, setNode] = useState('patients');
  const [step, setStep] = useState(0);
  const small = useMediaQuery('(max-width: 639px)');
  // on narrow screens the two upper labels move inwards so they stay inside the page
  const nodes = NODES.map((n) => ({ ...n, x: small && n.x !== 50 ? (n.x < 50 ? 24 : 72) : n.x }));
  const active = nodes.find((n) => n.id === node)!;
  const [a, b, c] = nodes;

  useGsap(
    root,
    () => {
      if (reduce) {
        setStep(STEPS.length - 1);
        return;
      }
      // the journey line fills as the steps scroll past
      gsap.fromTo('[data-journey]', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '[data-steps]', start: 'top 78%', end: 'bottom 55%', scrub: 0.6, onUpdate: (self) => setStep(Math.min(STEPS.length - 1, Math.floor(self.progress * STEPS.length))) } });
    },
    [reduce],
  );

  return (
    <section id="platform" ref={root} className="relative bg-white py-[clamp(4.5rem,9vw,8rem)]" aria-labelledby="platform-title">
      <div className="wrap">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <SectionHead id="platform-title" eyebrow="Our platform" lines={['One connected place', 'for every part of your care.']} accent={1}>
              <p>Vitalora brings patients, healthcare professionals and intelligent health tools into a single, welcoming space. Instead of separate portals, phone queues and paper letters, everything about your care moves together.</p>
            </SectionHead>

            {/* the three descriptions share one grid cell, so choosing a part never moves the page */}
            <div className="mt-8 grid grid-cols-1 rounded-3xl bg-ice p-5 sm:p-6" data-testid="platform-panel">
              {nodes.map((n) => {
                const on = n.id === node;
                return (
                  <div key={n.id} aria-hidden={on ? undefined : true} data-active={on} className={`[grid-area:1/1] transition-all duration-400 ease-[var(--ease-calm)] ${on ? 'translate-y-0 opacity-100 delay-100' : 'invisible translate-y-2 opacity-0'}`}>
                    <p className="title flex items-center gap-2.5 text-[1.25rem]">
                      <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-teal shadow-[var(--shadow-soft)]">
                        <Icon name={n.icon} className="h-[1.125rem] w-[1.125rem]" />
                      </span>
                      {n.label}
                    </p>
                    <p className="mt-3 text-slate">{n.text}</p>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {n.points.map((p) => (
                        <li key={p} className="tag bg-white text-deep">
                          <Icon name="check" className="h-3 w-3 text-lagoon" strokeWidth={2.6} /> {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
            <p className="sr-only" aria-live="polite">
              {active.label}: {active.text}
            </p>
          </div>

          {/* the ecosystem */}
          <Reveal className="lg:col-span-6" delay={0.1}>
            <div className="relative mx-auto aspect-square w-full max-w-[31rem]">
              <div className="wash-mint absolute inset-[6%]" aria-hidden />
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" fill="none" aria-hidden>
                <circle cx="50" cy="48" r="33" stroke="var(--color-line)" strokeWidth="0.35" strokeDasharray="0.6 1.8" />
                {nodes.map((n) => (
                  <g key={n.id}>
                    <line x1="50" y1="48" x2={n.x} y2={n.y} stroke={n.id === node ? 'var(--color-lagoon)' : 'var(--color-line)'} strokeWidth={n.id === node ? 0.7 : 0.45} style={{ transition: 'stroke .4s, stroke-width .4s' }} />
                    <line x1="50" y1="48" x2={n.x} y2={n.y} stroke="var(--color-lagoon)" strokeWidth="0.9" strokeLinecap="round" strokeDasharray="0.1 4" style={{ animation: 'flow 2.4s linear infinite', opacity: n.id === node ? 1 : 0.35, transition: 'opacity .4s' }} />
                  </g>
                ))}
                {/* the three sides also talk to each other */}
                <path d={`M${a.x} ${a.y}Q50 8 ${b.x} ${b.y}M${b.x} ${b.y}Q${b.x - 4} 62 ${c.x} ${c.y}M${c.x} ${c.y}Q${a.x + 4} 62 ${a.x} ${a.y}`} stroke="var(--color-line)" strokeWidth="0.35" strokeDasharray="0.8 1.6" />
              </svg>

              <div className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2">
                <span className="absolute inset-0 rounded-[1.6rem] bg-mint" style={{ animation: 'pulse-ring 3.2s ease-out infinite' }} aria-hidden />
                <span className="relative grid h-24 w-24 place-items-center rounded-[1.6rem] bg-white shadow-[var(--shadow-lift)] sm:h-28 sm:w-28">
                  <Mark className="h-14 w-14 sm:h-16 sm:w-16" />
                </span>
              </div>

              <div role="radiogroup" aria-label="Parts of the Vitalora ecosystem">
                {nodes.map((n) => {
                  const on = n.id === node;
                  return (
                    <button key={n.id} type="button" role="radio" aria-checked={on} onClick={() => setNode(n.id)} onMouseEnter={() => setNode(n.id)} className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3 transition-all duration-400 sm:gap-2.5 sm:py-2 sm:pl-2 sm:pr-4 ${on ? 'bg-deep text-white shadow-[var(--shadow-lift)]' : 'bg-white text-ink shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-lift)]'}`} style={{ left: `${n.x}%`, top: `${n.y}%` }}>
                      <span className={`grid h-9 w-9 flex-none place-items-center rounded-full sm:h-10 sm:w-10 ${on ? 'bg-mint text-deep' : 'bg-mint-soft text-teal'}`}>
                        <Icon name={n.icon} className="h-5 w-5" />
                      </span>
                      <span className="whitespace-nowrap text-sm font-semibold sm:text-[0.9375rem]">{n.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>
        </div>

        {/* how it works */}
        <div className="mt-[clamp(3.5rem,7vw,6rem)]" data-steps>
          <Reveal>
            <h3 className="title text-[1.5rem]">How it works</h3>
          </Reveal>
          <div className="relative mt-8">
            <div className="absolute left-0 right-0 top-[1.35rem] hidden h-0.5 rounded-full bg-frost lg:block" aria-hidden>
              <div data-journey className="h-full origin-left rounded-full bg-gradient-to-r from-mint to-lagoon" />
            </div>
            <ol className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s, i) => (
                <Reveal key={s.n} delay={i * 0.08}>
                  <li className="relative list-none">
                    <span className={`relative grid h-11 w-11 place-items-center rounded-full text-sm font-bold transition-colors duration-500 ${i <= step ? 'bg-deep text-white' : 'bg-frost text-slate'}`}>{s.n}</span>
                    <h4 className="title mt-4 text-[1.2rem]">{s.title}</h4>
                    <p className="mt-2 text-[0.9375rem] leading-relaxed text-slate">{s.text}</p>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>

        {/* the demo in numbers */}
        <Reveal className="mt-[clamp(3rem,6vw,5rem)]">
          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {STATS.map((s, i) => (
              <div key={s.label} className={`p-5 sm:p-6 ${i % 2 ? 'leaf-r bg-mint-soft' : 'leaf bg-sky-soft'}`}>
                <dd className="figure text-[clamp(2.4rem,5vw,3.4rem)] leading-none text-deep">
                  <CountUp value={s.value} />
                </dd>
                <dt className="mt-2 text-sm font-semibold text-deep/80">{s.label}</dt>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-slate">These figures describe this demonstration, not a real service.</p>
        </Reveal>
      </div>
    </section>
  );
}
