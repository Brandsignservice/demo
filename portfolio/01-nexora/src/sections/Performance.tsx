import { useRef } from 'react';
import { Counter } from '../components/Counter';
import { FadeIn, SplitReveal } from '../components/Reveal';
import { SectionLabel } from '../components/SectionLabel';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';

const STATS = [
  { to: 14, unit: 'days', label: 'Battery life', note: 'Typical use, always-on display' },
  { to: 2000, unit: 'nits', label: 'Peak brightness', note: 'Readable in alpine noon' },
  { to: 100, unit: 'm', label: 'Water resistance', note: 'ISO 22810 · 10 ATM' },
  { to: 2.1, unit: 'sec', label: 'Satellite lock', note: 'Cold start, open sky', decimals: 1 },
];

interface Row {
  label: string;
  unit: string;
  nexora: number;
  field: number;
  /** when true the smaller number wins */
  lowerIsBetter?: boolean;
  decimals?: number;
}

const ROWS: Row[] = [
  { label: 'Battery life', unit: 'days', nexora: 14, field: 2.5, decimals: 1 },
  { label: 'Peak brightness', unit: 'nits', nexora: 2000, field: 1450 },
  { label: 'GPS accuracy', unit: 'm', nexora: 0.9, field: 3.2, lowerIsBetter: true, decimals: 1 },
  { label: 'Charge 0 → 80%', unit: 'min', nexora: 28, field: 55, lowerIsBetter: true },
  { label: 'Case weight', unit: 'g', nexora: 52, field: 61, lowerIsBetter: true },
];

function advantage(r: Row) {
  const ratio = r.lowerIsBetter ? r.field / r.nexora : r.nexora / r.field;
  return ratio >= 2 ? `${ratio.toFixed(1)}×` : `+${Math.round((ratio - 1) * 100)}%`;
}

export function Performance() {
  const root = useRef<HTMLElement>(null);

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.from('.stat-rule', { scaleX: 0, duration: 1.6, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.stat-grid', start: 'top 85%', once: true } });
    gsap.utils.toArray<HTMLElement>('.compare-row').forEach((row) => {
      const st = { trigger: row, start: 'top 90%', once: true };
      gsap.from(row.querySelectorAll('.bar'), { scaleX: 0, duration: 1.6, ease: 'expo.out', stagger: 0.12, scrollTrigger: st });
      gsap.from(row.querySelectorAll('.compare-fade'), { autoAlpha: 0, y: 16, duration: 1, ease: 'expo.out', stagger: 0.06, scrollTrigger: st });
    });
  });

  return (
    <section ref={root} id="performance" className="relative z-30 bg-ink pb-28 lg:pb-44" aria-labelledby="performance-title">
      <div className="wrap">
        <SectionLabel index="04" label="Performance" meta="Measured, not promised" />
        <SplitReveal
          id="performance-title"
          className="display mt-10 text-[clamp(2.75rem,8.4vw,9rem)] lg:mt-16"
          text={['Numbers that', { text: 'don’t blink.', className: 'serif-accent text-ember' }]}
        />

        <dl className="stat-grid mt-16 grid grid-cols-2 gap-x-5 gap-y-12 lg:mt-28 lg:grid-cols-4 lg:gap-x-8">
          {STATS.map((s) => (
            <div key={s.label} className="relative pt-6">
              <span className="stat-rule absolute inset-x-0 top-0 h-px origin-left bg-white/20" />
              <dt className="eyebrow !text-bone/80">{s.label}</dt>
              <dd className="mt-6 flex items-baseline gap-2 lg:mt-10">
                <Counter to={s.to} decimals={s.decimals ?? 0} className="text-[clamp(3rem,7.2vw,7.5rem)] font-light leading-[0.85] tracking-[-0.055em]" />
                <span className="font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-ember">{s.unit}</span>
              </dd>
              <p className="mt-4 text-sm text-mist">{s.note}</p>
            </div>
          ))}
        </dl>

        <div className="mt-24 grid gap-10 lg:mt-40 lg:grid-cols-12">
          <FadeIn className="lg:col-span-4">
            <h3 className="headline text-3xl lg:text-5xl">
              Series One <span className="serif-accent text-mist">versus the field.</span>
            </h3>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-mist">
              Benchmarked against the average of five current flagship smartwatches under identical lab conditions.
            </p>
            <ul className="mt-8 flex gap-6 font-mono text-[0.625rem] uppercase tracking-[0.2em]">
              <li className="flex items-center gap-2.5 text-bone">
                <span className="h-1.5 w-6 rounded-full bg-ember" /> Nexora
              </li>
              <li className="flex items-center gap-2.5 text-mist">
                <span className="h-1.5 w-6 rounded-full bg-white/25" /> Flagship avg.
              </li>
            </ul>
          </FadeIn>

          <div className="lg:col-span-8" role="table" aria-label="Series One compared with the flagship average">
            {ROWS.map((r) => {
              const max = Math.max(r.nexora, r.field);
              const fmt = (v: number) => v.toLocaleString('en-US', { minimumFractionDigits: r.decimals && v % 1 ? r.decimals : 0, maximumFractionDigits: r.decimals ?? 0 });
              return (
                <div key={r.label} role="row" className="compare-row grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-4 border-t border-white/10 py-7 sm:grid-cols-[11rem_1fr_4.5rem]">
                  <div role="rowheader" className="compare-fade">
                    <p className="text-lg tracking-tight">{r.label}</p>
                    {r.lowerIsBetter && <p className="eyebrow mt-2 !text-fog">Lower is better</p>}
                  </div>
                  <div role="cell" className="compare-fade order-last text-right sm:order-none sm:col-start-3 sm:row-start-1">
                    <span className="tabular font-mono text-sm text-ember">{advantage(r)}</span>
                  </div>
                  <div role="cell" className="col-span-2 space-y-2.5 sm:col-span-1 sm:col-start-2 sm:row-start-1">
                    <div className="flex items-center gap-4">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.05]">
                        <div
                          className="bar h-full origin-left rounded-full"
                          style={{ width: `${(r.nexora / max) * 100}%`, background: 'linear-gradient(90deg, #c93a08, #ff5a1f 60%, #ffb072)', boxShadow: '0 0 18px rgba(255,90,31,0.6)' }}
                        />
                      </div>
                      <span className="tabular w-24 text-right text-sm text-bone">
                        {fmt(r.nexora)} <span className="font-mono text-[0.625rem] uppercase text-mist">{r.unit}</span>
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.05]">
                        <div className="bar h-full origin-left rounded-full bg-white/25" style={{ width: `${(r.field / max) * 100}%` }} />
                      </div>
                      <span className="tabular w-24 text-right text-sm text-mist">
                        {fmt(r.field)} <span className="font-mono text-[0.625rem] uppercase text-fog">{r.unit}</span>
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
            <div className="h-px bg-white/10" />
            <p className="mt-5 text-[0.6875rem] leading-relaxed text-fog">Illustrative figures for a concept product.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
