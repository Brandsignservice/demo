import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSite } from '../context/Site';
import { useReveals } from '../hooks/useReveals';
import { Arrow, SectionHead, Switch } from '../components/Ui';

const PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    monthly: 19,
    annual: 15,
    line: 'For a small team automating its first process.',
    features: ['3 AI agents', '1,000 tasks a month', '5 integrations', 'Shared workspace', 'Community support'],
  },
  {
    id: 'growth',
    name: 'Growth',
    monthly: 49,
    annual: 39,
    line: 'For companies running operations on SYNTRA.',
    features: ['15 AI agents', '25,000 tasks a month', 'Every integration', 'Workflow builder and sandbox', 'Approvals and audit trail', 'Priority support'],
    flag: 'Most chosen',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    monthly: null,
    annual: null,
    line: 'For organisations with their own rules about everything.',
    features: ['Unlimited agents and tasks', 'Dedicated environment', 'Single sign-on and role mapping', 'Custom policies and retention', 'Named success engineer'],
  },
] as const;

type PlanId = (typeof PLANS)[number]['id'];

/** I · Pricing: three fictional tiers. Choose one, switch billing, continue. */
export function Pricing() {
  const root = useRef<HTMLElement>(null);
  const { openDialog } = useSite();
  const [annual, setAnnual] = useState(false);
  const [chosen, setChosen] = useState<PlanId>('growth');
  useReveals(root);

  const plan = PLANS.find((p) => p.id === chosen)!;
  const priceOf = (p: (typeof PLANS)[number]) => (p.monthly === null ? 'Custom' : `$${annual ? p.annual : p.monthly}`);
  const proceed = () => openDialog({ kind: 'access', plan: plan.name, billing: plan.monthly === null ? undefined : annual ? 'annual' : 'monthly', price: plan.monthly === null ? 'custom pricing' : `${priceOf(plan)}/month` });

  return (
    <section ref={root} id="pricing" className="relative py-24 lg:py-40" aria-labelledby="pricing-title">
      <div className="wrap">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHead index="I" label="Pricing">
            <h2 id="pricing-title" className="display mt-7 text-[clamp(2.1rem,8.6vw,3.8rem)] lg:text-[clamp(3.2rem,5.4vw,5.6rem)]" data-lines>
              <span className="mask">
                <span>Start small.</span>
              </span>
              <span className="mask">
                <span>
                  Grow <span className="ink-signal">on purpose.</span>
                </span>
              </span>
            </h2>
          </SectionHead>
          <div className="lg:pb-3" data-fade>
            <label className="flex items-center gap-3.5">
              <span className={`text-[0.9rem] transition-colors ${annual ? 'text-dim' : 'text-snow'}`}>Monthly</span>
              <Switch checked={annual} onChange={setAnnual} label="Bill annually" />
              <span className={`text-[0.9rem] transition-colors ${annual ? 'text-snow' : 'text-dim'}`}>
                Annual <span className="mono ml-1 rounded-full bg-mint/15 px-2 py-0.5 text-[0.66rem] text-mint">save 20%</span>
              </span>
            </label>
            <p className="eyebrow mt-4 text-amber">Fictional concept pricing</p>
          </div>
        </div>

        <div role="radiogroup" aria-label="Plan" className="mt-12 grid grid-cols-1 gap-4 lg:mt-16 lg:grid-cols-3" data-stagger>
          {PLANS.map((p) => {
            const on = chosen === p.id;
            return (
              <div
                key={p.id}
                role="radio"
                aria-checked={on}
                tabIndex={0}
                onClick={() => setChosen(p.id)}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    setChosen(p.id);
                  }
                }}
                className={`panel group relative cursor-pointer p-7 transition-[box-shadow,transform] duration-500 ease-glide sm:p-8 ${on ? '-translate-y-1 !shadow-[inset_0_0_0_1.5px_#8b5cf6,0_40px_80px_-40px_rgba(109,61,245,0.9)]' : 'hover:-translate-y-0.5'}`}
              >
                {on ? <motion.span layoutId="plan-glow" className="pointer-events-none absolute -inset-px rounded-[1.25rem] bg-[radial-gradient(60%_50%_at_50%_0%,rgba(139,92,246,0.28),transparent)]" transition={{ duration: 0.5 }} /> : null}
                <div className="relative">
                  <div className="flex items-center justify-between">
                    <p className="eyebrow text-mist">{p.name}</p>
                    <span className={`flex size-6 items-center justify-center rounded-full ring-1 transition-colors duration-300 ${on ? 'bg-violet ring-violet' : 'ring-line'}`} aria-hidden="true">
                      <svg viewBox="0 0 12 12" className={`size-3 text-snow transition-opacity ${on ? 'opacity-100' : 'opacity-0'}`} fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M2.5 6.2 5 8.6l4.5-5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </div>
                  <p className="mt-6 flex items-baseline gap-2 font-[family-name:var(--font-display)] font-semibold tracking-[-0.04em]">
                    <span className="relative inline-block overflow-hidden text-[3.4rem] leading-none">
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span key={priceOf(p)} className="inline-block" initial={{ y: '70%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-70%', opacity: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
                          {priceOf(p)}
                        </motion.span>
                      </AnimatePresence>
                    </span>
                    {p.monthly !== null ? <span className="text-[0.9rem] font-normal tracking-normal text-dim">/month{annual ? ', billed yearly' : ''}</span> : null}
                  </p>
                  <p className="mt-4 min-h-10 text-[0.9rem] leading-snug text-mist">{p.line}</p>
                  {'flag' in p ? <p className="mono absolute -top-1 right-9 rounded-full bg-cyan/15 px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.1em] text-cyan-hi">{p.flag}</p> : null}
                  <ul className="mt-7 space-y-3 border-t border-line/70 pt-6">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-center gap-3 text-[0.9rem] text-snow">
                        <svg viewBox="0 0 12 12" className="size-3 shrink-0 text-cyan" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                          <path d="M2.5 6.2 5 8.6l4.5-5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        <div className="panel mt-4 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7" data-fade>
          <p className="text-[0.95rem] text-mist" role="status" aria-live="polite">
            Selected: <span className="font-semibold text-snow">{plan.name}</span> · {plan.monthly === null ? 'custom pricing' : `${priceOf(plan)} a month, billed ${annual ? 'annually' : 'monthly'}`}
          </p>
          <button type="button" className="btn btn-primary" onClick={proceed}>
            {plan.monthly === null ? 'Talk to the team' : `Continue with ${plan.name}`} <Arrow />
          </button>
        </div>
        <p className="mt-5 text-[0.8rem] leading-relaxed text-dim" data-fade>
          These prices are part of a design concept. SYNTRA AI is not a real product, nothing can be purchased and no payment details are requested anywhere on this site.
        </p>
      </div>
    </section>
  );
}
