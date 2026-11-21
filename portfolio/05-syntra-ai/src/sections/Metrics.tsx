import { useRef } from 'react';
import { useReveals } from '../hooks/useReveals';
import { Counter, SectionHead } from '../components/Ui';

/** G · Platform analytics: four demonstration figures, each with its own small instrument. */
export function Metrics() {
  const root = useRef<HTMLElement>(null);
  useReveals(root);

  return (
    <section ref={root} id="metrics" className="relative overflow-hidden border-y border-line/70 bg-navy/50 py-24 lg:py-32" aria-labelledby="metrics-title">
      <div className="grid-floor pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
      <div className="wrap relative">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHead index="G" label="Platform analytics">
            <h2 id="metrics-title" className="display mt-7 text-[clamp(2.1rem,8.6vw,3.8rem)] lg:text-[clamp(3rem,4.8vw,5rem)]" data-lines>
              <span className="mask">
                <span>
                  Built to <span className="ink-signal">keep running.</span>
                </span>
              </span>
            </h2>
          </SectionHead>
          <p className="eyebrow rounded-full px-4 py-2 text-amber ring-1 ring-amber/30" data-fade>
            Fictional demonstration metrics
          </p>
        </div>

        <dl className="mt-12 grid grid-cols-1 overflow-hidden rounded-[1.25rem] ring-1 ring-line sm:grid-cols-2 lg:mt-16 lg:grid-cols-4" data-stagger>
          <div className="relative bg-night/70 p-7 ring-1 ring-line/60">
            <dd className="font-[family-name:var(--font-display)] text-[clamp(3rem,5vw,4.6rem)] font-semibold leading-none tracking-[-0.04em]">
              <Counter value={99.9} format={(v) => v.toFixed(1)} />
              <span className="text-cyan">%</span>
            </dd>
            <dt className="mt-3 text-[0.95rem] text-mist">Platform availability</dt>
            <div className="mt-7 flex h-9 items-end gap-[3px]" aria-hidden="true">
              {Array.from({ length: 36 }).map((_, i) => (
                <span key={i} className={`flex-1 rounded-sm ${i === 22 ? 'h-[55%] bg-amber' : 'h-full bg-mint/70'}`} style={{ animation: `blink 3s ease-in-out ${i * 0.08}s infinite` }} />
              ))}
            </div>
            <p className="eyebrow mt-3 text-dim">Last 36 days</p>
          </div>

          <div className="relative bg-night/70 p-7 ring-1 ring-line/60">
            <dd className="font-[family-name:var(--font-display)] text-[clamp(3rem,5vw,4.6rem)] font-semibold leading-none tracking-[-0.04em]">
              <Counter value={10} />
              <span className="text-violet-hi">M+</span>
            </dd>
            <dt className="mt-3 text-[0.95rem] text-mist">Tasks processed</dt>
            <svg viewBox="0 0 200 36" className="mt-7 h-9 w-full" aria-hidden="true" preserveAspectRatio="none">
              <path d="M0,30 C20,28 30,22 48,24 S78,10 96,14 S128,4 150,8 S184,2 200,3" fill="none" stroke="#8b5cf6" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeDasharray="6 8" style={{ animation: 'dash 2.4s linear infinite' }} />
            </svg>
            <p className="eyebrow mt-3 text-dim">Cumulative</p>
          </div>

          <div className="relative bg-night/70 p-7 ring-1 ring-line/60">
            <dd className="font-[family-name:var(--font-display)] text-[clamp(3rem,5vw,4.6rem)] font-semibold leading-none tracking-[-0.04em]">
              <Counter value={500} />
              <span className="text-cyan">+</span>
            </dd>
            <dt className="mt-3 text-[0.95rem] text-mist">Intelligent workflows</dt>
            <div className="mt-7 grid h-9 grid-cols-[repeat(24,1fr)] grid-rows-3 gap-[3px]" aria-hidden="true">
              {Array.from({ length: 72 }).map((_, i) => (
                <span key={i} className="rounded-[2px] bg-cyan/60" style={{ animation: `blink ${2 + (i % 5) * 0.4}s ease-in-out ${(i * 37) % 19 * 0.1}s infinite` }} />
              ))}
            </div>
            <p className="eyebrow mt-3 text-dim">Running now</p>
          </div>

          <div className="relative bg-night/70 p-7 ring-1 ring-line/60">
            <dd className="font-[family-name:var(--font-display)] text-[clamp(3rem,5vw,4.6rem)] font-semibold leading-none tracking-[-0.04em]">
              24<span className="text-violet-hi">/</span>7
            </dd>
            <dt className="mt-3 text-[0.95rem] text-mist">Autonomous operations</dt>
            <div className="mt-7 flex h-9 items-center gap-3" aria-hidden="true">
              <span className="relative size-9 shrink-0 rounded-full ring-1 ring-line">
                <span className="absolute left-1/2 top-1/2 h-px w-1/2 origin-left bg-cyan" style={{ animation: 'orbit 6s linear infinite' }} />
                <span className="absolute left-1/2 top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-snow" />
              </span>
              <span className="h-px flex-1 bg-gradient-to-r from-cyan/70 to-transparent" />
            </div>
            <p className="eyebrow mt-3 text-dim">Around the clock</p>
          </div>
        </dl>
      </div>
    </section>
  );
}
