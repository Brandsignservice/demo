import { useRef } from 'react';
import { useReveals } from '../hooks/useReveals';
import { gsap } from '../lib/gsap';
import { SectionHead } from '../components/Ui';

const STATEMENT =
  'Most companies run on a hundred tools that do not talk to each other, and on people who spend their days carrying information between them. SYNTRA sits between your systems and your teams as one layer of intelligence: it understands what is happening, decides what should happen next, and does the work.';

const PRINCIPLES = [
  ['Understands', 'Reads the systems you already use, in context, without a migration.'],
  ['Decides', 'Plans against your policies and asks before anything irreversible.'],
  ['Acts', 'Carries the work through to done, and shows every step it took.'],
];

/** A · Introduction: the statement, and the three planes that explain where SYNTRA sits. */
export function Intro() {
  const root = useRef<HTMLElement>(null);
  useReveals(root, [], () => {
    // the statement brightens word by word as it is read
    gsap.fromTo('.intro-word', { opacity: 0.16 }, { opacity: 1, ease: 'none', stagger: 0.06, scrollTrigger: { trigger: '.intro-statement', start: 'top 82%', end: 'bottom 48%', scrub: 0.6 } });
    // the three planes pull apart to show the layer in the middle
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.intro-stack', start: 'top 85%', end: 'bottom 35%', scrub: 0.8 } });
    tl.fromTo('.plane-top', { z: 0 }, { z: 150, ease: 'none' }, 0).fromTo('.plane-bottom', { z: 0 }, { z: -150, ease: 'none' }, 0).fromTo('.plane-label', { autoAlpha: 0 }, { autoAlpha: 1, ease: 'none', stagger: 0.1 }, 0.35);
  });

  return (
    <section ref={root} id="intro" className="relative overflow-hidden py-24 lg:py-40" aria-labelledby="intro-title">
      <div className="wrap">
        <SectionHead index="A" label="Introduction">
          <h2 id="intro-title" className="display mt-7 text-[clamp(2.1rem,8.6vw,3.8rem)] lg:text-[clamp(3.2rem,5.4vw,5.6rem)]" data-lines>
            <span className="mask">
              <span>Meet your new</span>
            </span>
            <span className="mask">
              <span>
                <span className="ink-signal">intelligence</span> layer.
              </span>
            </span>
          </h2>
        </SectionHead>

        <div className="mt-14 grid grid-cols-1 gap-x-12 gap-y-16 lg:mt-24 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="intro-statement font-[family-name:var(--font-display)] text-[clamp(1.3rem,2.15vw,1.95rem)] font-normal leading-[1.38] tracking-[-0.015em] text-snow" aria-label={STATEMENT}>
              {STATEMENT.split(' ').map((word, i) => (
                <span key={i} className="intro-word" aria-hidden="true">
                  {word}{' '}
                </span>
              ))}
            </p>
            <dl className="mt-12 grid grid-cols-1 gap-x-8 gap-y-7 border-t border-line/70 pt-8 sm:grid-cols-3" data-stagger>
              {PRINCIPLES.map(([term, text], i) => (
                <div key={term}>
                  <dt className="flex items-baseline gap-3">
                    <span className="mono text-[0.7rem] text-dim">0{i + 1}</span>
                    <span className="font-[family-name:var(--font-display)] text-[1.15rem] font-semibold tracking-tight">{term}</span>
                  </dt>
                  <dd className="mt-2.5 text-[0.9rem] leading-relaxed text-mist">{text}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* the layer diagram */}
          <div className="intro-stack relative flex min-h-[27rem] flex-col items-center justify-center lg:col-span-6 lg:min-h-[34rem]" aria-hidden="true">
            <div className="relative size-[17rem] [transform-style:preserve-3d] sm:size-[21rem]" style={{ transform: 'perspective(1400px) rotateX(58deg) rotateZ(-40deg)' }}>
              <div className="plane-bottom absolute inset-0 rounded-2xl bg-indigo/70 ring-1 ring-line [transform-style:preserve-3d]">
                <div className="absolute inset-4 grid grid-cols-4 grid-rows-4 gap-2.5">
                  {Array.from({ length: 16 }).map((_, i) => (
                    <span key={i} className="rounded-md bg-snow/[0.05] ring-1 ring-snow/[0.07]" />
                  ))}
                </div>
              </div>
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-violet/45 to-cyan/30 shadow-[0_0_90px_10px_rgba(109,61,245,0.45)] ring-1 ring-violet-hi/60">
                <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
                  {[
                    [18, 22, 50, 50],
                    [82, 20, 50, 50],
                    [80, 80, 50, 50],
                    [20, 78, 50, 50],
                    [50, 12, 50, 50],
                    [50, 88, 50, 50],
                  ].map(([x1, y1, x2, y2], i) => (
                    <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(238,240,255,0.55)" strokeWidth="0.5" strokeDasharray="2 3" style={{ animation: `dash 2.4s linear ${i * 0.3}s infinite` }} />
                  ))}
                  {[
                    [18, 22],
                    [82, 20],
                    [80, 80],
                    [20, 78],
                    [50, 12],
                    [50, 88],
                  ].map(([x, y], i) => (
                    <circle key={i} cx={x} cy={y} r="2.2" fill="#eef0ff" />
                  ))}
                  <circle cx="50" cy="50" r="7" fill="#eef0ff" />
                  <circle cx="50" cy="50" r="12" fill="none" stroke="rgba(238,240,255,0.5)" strokeWidth="0.5" />
                </svg>
              </div>
              <div className="plane-top absolute inset-0 rounded-2xl bg-snow/[0.04] ring-1 ring-snow/20 backdrop-blur-[2px]">
                <div className="absolute inset-5 flex flex-col justify-between">
                  {[62, 84, 46].map((w, i) => (
                    <span key={i} className="h-7 rounded-lg bg-snow/[0.07] ring-1 ring-snow/10" style={{ width: `${w}%` }} />
                  ))}
                </div>
              </div>
            </div>
            <ul className="pointer-events-none mt-16 grid w-full grid-cols-3 gap-3 text-left sm:absolute sm:inset-y-10 sm:right-0 sm:mt-0 sm:flex sm:w-auto sm:flex-col sm:justify-between sm:text-right">
              {[
                ['Your teams', 'Requests, approvals, decisions'],
                ['SYNTRA', 'The intelligence layer'],
                ['Your systems', 'Data, tools, records'],
              ].map(([name, text], i) => (
                <li key={name} className="plane-label">
                  <span className={`eyebrow block ${i === 1 ? 'text-cyan-hi' : 'text-mist'}`}>{name}</span>
                  <span className="mt-1 block text-[0.78rem] text-dim">{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
