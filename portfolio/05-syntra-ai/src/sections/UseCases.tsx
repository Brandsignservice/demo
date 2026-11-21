import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useReveals } from '../hooks/useReveals';
import { SectionHead } from '../components/Ui';

const CASES = [
  {
    id: 'commerce',
    tag: 'E-commerce automation',
    company: 'Northwind Goods',
    title: 'Stock, pricing and order exceptions, handled before anyone opens a spreadsheet.',
    story: 'An online retailer with 4,000 products let SYNTRA watch stock, supplier lead times and stuck orders. It reorders inside budget rules, reprices slow lines every night and clears most order exceptions on its own.',
    flow: ['Detect', 'Decide', 'Reorder', 'Notify'],
    stats: [
      { label: 'Stock-outs per month', before: 86, after: 31, unit: '' },
      { label: 'Time to clear an order exception', before: 360, after: 4, unit: ' min' },
    ],
    accent: '#22d3ee',
  },
  {
    id: 'support',
    tag: 'Customer support intelligence',
    company: 'Harbor Home',
    title: 'Seven in ten questions answered and resolved without a hand-off.',
    story: 'A furniture brand connected its help desk, orders and carrier data. Assistants now answer with the customer’s real delivery date, change addresses and issue refunds within policy, and pass the rest to a person with full context.',
    flow: ['Understand', 'Look up', 'Resolve', 'Hand off'],
    stats: [
      { label: 'Resolved without hand-off', before: 22, after: 71, unit: '%' },
      { label: 'Median first reply', before: 540, after: 38, unit: ' s' },
    ],
    accent: '#b49bff',
  },
  {
    id: 'operations',
    tag: 'Business operations automation',
    company: 'Atlas Freight',
    title: 'Month-end close in one day instead of nine.',
    story: 'A logistics firm gave an operations agent its inbox, supplier portal and ledger. It matches invoices as they arrive, chases what is missing and leaves finance with a short list of real exceptions.',
    flow: ['Ingest', 'Match', 'Chase', 'Post'],
    stats: [
      { label: 'Days to close the month', before: 9, after: 1, unit: '' },
      { label: 'Invoices matched automatically', before: 41, after: 99, unit: '%' },
    ],
    accent: '#34d399',
  },
];

/** F · Intelligence in action: three fictional customers. One panel is open at a time on wide screens. */
export function UseCases() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(0);
  const wide = useMediaQuery('(min-width: 1024px)');
  useReveals(root);

  return (
    <section ref={root} id="use-cases" className="relative py-24 lg:py-40" aria-labelledby="cases-title">
      <div className="wrap">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHead index="F" label="Intelligence in action">
            <h2 id="cases-title" className="display mt-7 text-[clamp(2.1rem,8.6vw,3.8rem)] lg:text-[clamp(3.2rem,5.4vw,5.6rem)]" data-lines>
              <span className="mask">
                <span>Three teams.</span>
              </span>
              <span className="mask">
                <span>
                  Three <span className="ink-signal">outcomes.</span>
                </span>
              </span>
            </h2>
          </SectionHead>
          <p className="lede max-w-sm lg:pb-3" data-fade>
            Illustrative scenarios. The companies and their numbers are invented to show what the platform is for.
          </p>
        </div>

        <div className="mt-12 flex flex-col gap-4 lg:mt-20 lg:h-[34rem] lg:flex-row" data-fade>
          {CASES.map((c, i) => {
            const on = !wide || open === i;
            return (
              <motion.article
                key={c.id}
                layout={wide}
                transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1] }}
                className={`panel relative overflow-hidden ${wide ? (on ? 'flex-[3.2]' : 'flex-1 cursor-pointer') : ''}`}
                onClick={() => wide && setOpen(i)}
              >
                <div className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full opacity-40 blur-3xl" style={{ background: c.accent }} aria-hidden="true" />
                <motion.div layout={wide ? 'position' : false} className="relative flex h-full flex-col p-6 sm:p-8">
                  <div className="flex items-center justify-between gap-4">
                    <p className="eyebrow" style={{ color: c.accent }}>
                      0{i + 1} · {c.tag}
                    </p>
                    {wide ? (
                      <button type="button" className="flex size-9 shrink-0 items-center justify-center rounded-full ring-1 ring-line transition-colors hover:ring-snow/50" aria-expanded={on} aria-controls={`case-${c.id}`} aria-label={`${on ? 'Showing' : 'Show'} ${c.tag}`} onClick={() => setOpen(i)}>
                        <svg viewBox="0 0 14 14" className={`size-3.5 transition-transform duration-500 ${on ? 'rotate-45' : ''}`} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                          <path d="M7 1v12M1 7h12" strokeLinecap="round" />
                        </svg>
                      </button>
                    ) : null}
                  </div>

                  {wide && !on ? (
                    <div className="mt-auto">
                      <p className="mono text-[0.7rem] text-dim">{c.company}</p>
                      <p className="mt-2 font-[family-name:var(--font-display)] text-[1.4rem] font-semibold leading-tight tracking-tight">{c.tag}</p>
                    </div>
                  ) : (
                    <motion.div id={`case-${c.id}`} className="mt-8 flex flex-1 flex-col" initial={wide ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: wide ? 0.3 : 0 }}>
                      <p className="mono text-[0.7rem] text-dim">{c.company} · fictional customer</p>
                      <h3 className="mt-3 max-w-xl font-[family-name:var(--font-display)] text-[clamp(1.4rem,2.3vw,2.1rem)] font-semibold leading-[1.12] tracking-tight">{c.title}</h3>
                      <p className="mt-4 max-w-xl text-[0.94rem] leading-relaxed text-mist">{c.story}</p>
                      <ol className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-2" aria-label="How the work flows">
                        {c.flow.map((f, k) => (
                          <li key={f} className="flex items-center gap-2">
                            <span className="mono rounded-full bg-void/50 px-3 py-1.5 text-[0.7rem] text-snow ring-1 ring-line">{f}</span>
                            {k < c.flow.length - 1 ? <span className="h-px w-4 bg-line" aria-hidden="true" /> : null}
                          </li>
                        ))}
                      </ol>
                      <dl className="mt-auto grid grid-cols-1 gap-5 pt-8 sm:grid-cols-2">
                        {c.stats.map((s) => {
                          const max = Math.max(s.before, s.after);
                          return (
                            <div key={s.label}>
                              <dt className="text-[0.8rem] text-mist">{s.label}</dt>
                              <dd className="mt-3 space-y-2">
                                {(
                                  [
                                    ['Before', s.before, 'rgba(148,158,255,0.35)'],
                                    ['With SYNTRA', s.after, c.accent],
                                  ] as const
                                ).map(([name, value, color]) => (
                                  <div key={name} className="flex items-center gap-3">
                                    <span className="eyebrow w-24 shrink-0 text-[0.58rem] text-dim">{name}</span>
                                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-void/60">
                                      <motion.span className="block h-full rounded-full" style={{ background: color }} initial={{ width: 0 }} whileInView={{ width: `${Math.max(4, (value / max) * 100)}%` }} viewport={{ once: true }} transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.2 }} />
                                    </span>
                                    <span className="mono w-16 shrink-0 text-right text-[0.8rem] text-snow">
                                      {value}
                                      {s.unit}
                                    </span>
                                  </div>
                                ))}
                              </dd>
                            </div>
                          );
                        })}
                      </dl>
                    </motion.div>
                  )}
                </motion.div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
