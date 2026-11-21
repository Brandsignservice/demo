// Sections F to J: smart features, security, pricing, the closing call and the footer.
import { useMemo, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Icon, type IconName } from '../components/ui/Icon';
import { EASE, Segmented, Switch } from '../components/ui/kit';
import { Logo } from '../components/ui/Logo';
import { CATEGORIES } from '../data/categories';
import { PLANS, annualTotal, perMonth, plan } from '../data/plans';
import { CURRENT_MONTH } from '../data/seed';
import { insights } from '../data/selectors';
import { money } from '../lib/format';
import { Link, useRouter } from '../lib/router';
import { useDemo, type Prefs } from '../store/demo';
import { useToast } from '../store/toast';
import { LINKS } from './Nav';
import { Corners, Reveal, SectionHead, Words, useNotice } from './parts';

/* ---------------------------------------------------------- F · smart features */
function FeatureCard({ index, icon, title, text, children, delay }: { index: string; icon: IconName; title: string; text: string; children: ReactNode; delay: number }) {
  return (
    <Reveal delay={delay} className="relative flex flex-col border border-line bg-white p-6 md:p-7">
      <Corners />
      <div className="flex items-center justify-between">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-forest text-volt">
          <Icon name={icon} />
        </span>
        <span className="kicker text-fog">{index}</span>
      </div>
      <h3 className="title mt-5 text-[1.4rem]">{title}</h3>
      <p className="mt-2 text-fog">{text}</p>
      <div className="mt-auto pt-6">{children}</div>
    </Reveal>
  );
}

export function SmartFeatures() {
  const { state, txns, summaries } = useDemo();
  const tips = useMemo(() => insights(txns, summaries, state.budgets, state.goals, CURRENT_MONTH), [txns, summaries, state.budgets, state.goals]);
  const lead = tips.find((t) => t.id === 'category') ?? tips[0];
  const save = tips.find((t) => t.id === 'save');
  const month = summaries[CURRENT_MONTH];
  const bars = (['groceries', 'dining', 'shopping'] as const).map((c) => ({ id: c, label: CATEGORIES[c].label, used: state.budgets[c] > 0 ? Math.min(100, (month.byCategory[c] / state.budgets[c]) * 100) : 0 }));

  return (
    <section id="smart" className="relative bg-mist py-[clamp(4.5rem,10vw,9rem)]">
      <div className="wrap">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <SectionHead index="F" kicker="Smart features" lines={['It notices,', 'so you do not have to.']} accentLine={0} />
          </div>
          <Reveal className="lg:col-span-4" delay={0.1}>
            <p className="text-[1.0625rem] leading-relaxed text-fog">Monvex watches the patterns in your account and speaks up when something is worth a look. In this demo the observations come from simple, transparent rules over the sample data.</p>
          </Reveal>
        </div>

        <div className="mt-[clamp(2.5rem,6vw,4.5rem)] grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 xl:grid-cols-4">
          <FeatureCard index="F.1" icon="spark" title="Intelligent spending insights" text="Plain-language notes when a category drifts from your usual." delay={0}>
            {lead && (
              <div className="rounded-2xl bg-mist p-4">
                <p className="text-[0.9375rem] font-semibold leading-snug">{lead.title}</p>
                <p className="mt-1 text-[0.8125rem] leading-relaxed text-fog">{lead.body}</p>
              </div>
            )}
          </FeatureCard>

          <FeatureCard index="F.2" icon="sliders" title="Automated budgeting" text="Budgets drawn from your own habits and rebalanced in one tap." delay={0.07}>
            <ul className="grid gap-3">
              {bars.map((b, i) => (
                <li key={b.id}>
                  <div className="flex justify-between text-[0.8125rem]">
                    <span className="font-medium">{b.label}</span>
                    <span className="nums text-fog">{b.used.toFixed(0)}%</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-ink/10">
                    <motion.div className={`h-full rounded-full ${b.used > 85 ? 'bg-amber' : 'bg-jade'}`} initial={{ width: 0 }} whileInView={{ width: `${b.used}%` }} viewport={{ once: true }} transition={{ duration: 1, ease: EASE, delay: 0.2 + i * 0.1 }} />
                  </div>
                </li>
              ))}
            </ul>
          </FeatureCard>

          <FeatureCard index="F.3" icon="target" title="Savings recommendations" text="A realistic amount to set aside, and what it would get you." delay={0.14}>
            <div className="on-dark rounded-2xl bg-forest p-4 text-white">
              <p className="text-[0.9375rem] font-semibold leading-snug">{save ? save.title : 'Create a goal to get a suggestion'}</p>
              <p className="mt-1 text-[0.8125rem] leading-relaxed text-white/70">{save ? save.body : 'Suggestions are based on what you kept last month.'}</p>
            </div>
          </FeatureCard>

          <FeatureCard index="F.4" icon="shield" title="Financial activity monitoring" text="A running record of sign-ins, card changes and larger payments." delay={0.21}>
            <ol className="relative grid gap-3 pl-5">
              <span className="absolute bottom-2 left-[0.3rem] top-2 w-px bg-line" aria-hidden />
              {state.notices.slice(0, 3).map((n) => (
                <li key={n.id} className="relative text-[0.8125rem]">
                  <span className={`absolute -left-5 top-1 h-2.5 w-2.5 rounded-full ring-4 ring-white ${n.read ? 'bg-ink/25' : 'bg-jade'}`} aria-hidden />
                  <span className="block font-semibold leading-snug">{n.title}</span>
                  <span className="block text-fog">{n.body}</span>
                </li>
              ))}
            </ol>
          </FeatureCard>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- G · security */
const CONTROLS: { key: keyof Prefs; icon: IconName; title: string; text: string }[] = [
  { key: 'twoStep', icon: 'lock', title: 'Multi-factor authentication', text: 'A one-time code as well as your passcode whenever a new device signs in.' },
  { key: 'biometric', icon: 'finger', title: 'Secure account access', text: 'Open the app with a fingerprint or face, and lock it again the moment you leave.' },
  { key: 'notifyPayments', icon: 'bell', title: 'Transaction notifications', text: 'An alert for every payment, so anything unexpected is seen straight away.' },
  { key: 'hideBalances', icon: 'eyeOff', title: 'Privacy-focused design', text: 'Blur every amount in one tap when someone is looking over your shoulder.' },
];

export function Security() {
  const { state, dispatch, balance } = useDemo();
  const toast = useToast();
  const p = state.prefs;

  return (
    <section id="security" className="on-dark relative isolate overflow-hidden bg-night py-[clamp(4.5rem,10vw,9rem)] text-white">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="ledger absolute inset-0 [mask-image:radial-gradient(60%_70%_at_80%_40%,#000,transparent_80%)]" />
        <svg viewBox="0 0 600 600" className="absolute -left-[12%] top-[8%] h-[80%] opacity-70" fill="none" stroke="rgb(255 255 255 / 0.07)">
          {[120, 180, 240, 290].map((r) => (
            <circle key={r} cx="300" cy="300" r={r} />
          ))}
        </svg>
      </div>
      <div className="wrap grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6">
          <p className="kicker flex items-center gap-3 text-volt">
            <span className="rounded-full border border-volt/40 px-2 py-0.5">G</span> Security &amp; trust
          </p>
          <h2 className="display mt-5 text-[clamp(2.4rem,6.4vw,5.4rem)]">
            <span className="block">
              <Words text="Your finances." />
            </span>
            <span className="block">
              <Words text="Your control." delay={0.14} accent="text-volt" />
            </span>
          </h2>
          <Reveal delay={0.15}>
            <p className="mt-6 max-w-xl text-[1.0625rem] leading-relaxed text-white/75 md:text-lg">Security should be something you can see and operate, not a promise in small print. Every protection in Monvex is a control in your hands. Flip the switches and watch the phone respond.</p>
          </Reveal>

          {/* the phone that reacts */}
          <Reveal delay={0.2} className="mt-10">
            <div className="relative mx-auto w-full max-w-[19rem] rounded-[2.4rem] border border-white/15 bg-forest p-3 lg:mx-0" aria-live="polite">
              <div className="rounded-[1.8rem] bg-night p-4">
                <div className="flex items-center justify-between text-xs text-white/55">
                  <span className="nums">14:32</span>
                  <span className="flex items-center gap-1.5">
                    <Icon name={p.biometric ? 'finger' : 'lock'} className="h-3.5 w-3.5 text-volt" /> {p.biometric ? 'Unlocked by touch' : 'Passcode only'}
                  </span>
                </div>
                <p className="mt-5 text-xs text-white/55">Everyday account</p>
                <p className={`figure mt-1 text-[1.9rem] leading-none ${p.hideBalances ? 'veil' : ''}`} aria-label={p.hideBalances ? 'Balance hidden' : undefined}>
                  {money(balance)}
                </p>
                <div className="mt-5 grid gap-2">
                  <motion.div animate={{ opacity: p.notifyPayments ? 1 : 0.3, scale: p.notifyPayments ? 1 : 0.97 }} transition={{ duration: 0.35 }} className="flex items-center gap-3 rounded-2xl bg-white/[0.08] px-3 py-2.5 text-[0.8125rem]">
                    <span className="grid h-7 w-7 flex-none place-items-center rounded-lg bg-volt text-night">
                      <Icon name="bell" className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold">{p.notifyPayments ? 'Payment alert' : 'Alerts are off'}</span>
                      <span className={`block truncate text-white/60 ${p.hideBalances && p.notifyPayments ? 'veil' : ''}`}>{p.notifyPayments ? 'Kettle & Crumb · −$16.40' : 'You will not be told about payments'}</span>
                    </span>
                  </motion.div>
                  <div className="flex items-center gap-3 rounded-2xl bg-white/[0.08] px-3 py-2.5 text-[0.8125rem]">
                    <span className={`grid h-7 w-7 flex-none place-items-center rounded-lg ${p.twoStep ? 'bg-jade text-white' : 'bg-white/10 text-white/60'}`}>
                      <Icon name={p.twoStep ? 'shield' : 'info'} className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold">{p.twoStep ? 'New sign-in needs a code' : 'Sign-in uses a passcode only'}</span>
                      <span className="block truncate font-[family-name:var(--font-mono)] tracking-[0.2em] text-white/60">{p.twoStep ? '• • •  • • •' : 'two-step is off'}</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        <div className="lg:col-span-6 lg:pt-16">
          <ul className="grid gap-3">
            {CONTROLS.map((c, i) => (
              <Reveal key={c.key} delay={0.08 * i}>
                <li className={`flex list-none items-center gap-4 rounded-3xl border p-5 transition-colors duration-300 md:p-6 ${p[c.key] ? 'border-volt/35 bg-white/[0.07]' : 'border-white/12 bg-white/[0.03]'}`}>
                  <span className={`grid h-12 w-12 flex-none place-items-center rounded-2xl transition-colors duration-300 ${p[c.key] ? 'bg-volt text-night' : 'bg-white/10 text-white/70'}`}>
                    <Icon name={c.icon} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="title block text-[1.2rem]">{c.title}</span>
                    <span className="mt-1 block text-[0.9375rem] leading-relaxed text-white/65">{c.text}</span>
                  </span>
                  <Switch
                    dark
                    label={c.title}
                    checked={p[c.key]}
                    onChange={(v) => {
                      dispatch({ type: 'pref', key: c.key, value: v });
                      toast(`${c.title} ${v ? 'on' : 'off'}`);
                    }}
                  />
                </li>
              </Reveal>
            ))}
          </ul>
          <Reveal delay={0.3}>
            <p className="mt-6 flex items-start gap-3 rounded-2xl border border-white/12 px-4 py-3.5 text-sm leading-relaxed text-white/65">
              <Icon name="info" className="mt-0.5 h-4 w-4 flex-none text-volt" />
              <span>These controls illustrate a design. Monvex is a concept: it holds no certifications, protects no real account and makes no security guarantees.</span>
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- H · pricing */
export function Pricing() {
  const { state, dispatch } = useDemo();
  const { navigate } = useRouter();
  const toast = useToast();
  const chosen = plan(state.plan);

  return (
    <section id="pricing" className="relative bg-paper py-[clamp(4.5rem,10vw,9rem)]">
      <div className="wrap">
        <SectionHead index="H" kicker="Pricing" lines={['Simple plans.', 'No surprises.']} accentLine={1} center>
          <p>Three fictional plans. Choose one to see it applied across the demo. Nothing is charged, ever.</p>
        </SectionHead>
        <Reveal className="mt-8 flex justify-center" delay={0.1}>
          <Segmented label="Billing period" value={state.billing} onChange={(billing) => dispatch({ type: 'plan', plan: state.plan, billing })} options={[{ value: 'monthly', label: 'Monthly' }, { value: 'annual', label: 'Annual · 2 months free' }]} />
        </Reveal>

        <div role="radiogroup" aria-label="Plan" className="mt-10 grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-3">
          {PLANS.map((p, i) => {
            const on = p.id === state.plan;
            return (
              <Reveal key={p.id} delay={0.08 * i} className="h-full">
                <motion.div animate={{ y: on ? -8 : 0 }} transition={{ type: 'spring', stiffness: 300, damping: 26 }} className={`relative flex h-full flex-col rounded-[2rem] border p-6 transition-colors duration-300 md:p-8 ${on ? 'on-dark border-forest bg-forest text-white shadow-[0_40px_80px_-50px_rgb(4_19_14/0.8)]' : 'border-line bg-white'}`} data-testid="plan" data-plan={p.id} data-selected={on}>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="title text-[1.6rem]">{p.name}</h3>
                    {p.id === 'premium' && <span className={`tag ${on ? 'tag-volt' : 'bg-forest text-volt'}`}>Most chosen</span>}
                  </div>
                  <p className={`mt-2 min-h-[3rem] ${on ? 'text-white/70' : 'text-fog'}`}>{p.tagline}</p>
                  <p className="mt-5 flex items-baseline gap-2">
                    <span className="figure text-[3.25rem] leading-none" data-testid="plan-price">
                      {p.monthly === 0 ? 'Free' : money(perMonth(p, state.billing), { whole: state.billing === 'monthly' })}
                    </span>
                    {p.monthly > 0 && <span className={on ? 'text-white/65' : 'text-fog'}>/ month</span>}
                  </p>
                  <p className={`mt-1 min-h-[1.5rem] text-sm ${on ? 'text-white/65' : 'text-fog'}`}>{p.monthly === 0 ? 'No card needed' : state.billing === 'annual' ? `${money(annualTotal(p), { whole: true })} billed yearly, saving ${money(p.monthly * 2, { whole: true })}` : 'Billed monthly, cancel any time'}</p>
                  <ul className="mt-6 grid gap-3">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-3 text-[0.9375rem]">
                        <span className={`mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full ${on ? 'bg-volt text-night' : 'bg-mint text-pine'}`}>
                          <Icon name="check" className="h-3 w-3" strokeWidth={2.6} />
                        </span>
                        {f}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-8">
                    <button
                      type="button"
                      role="radio"
                      aria-checked={on}
                      aria-label={`${p.name} plan, ${p.monthly === 0 ? 'free' : `${money(perMonth(p, state.billing))} a month`}`}
                      onClick={() => {
                        if (!on) {
                          dispatch({ type: 'plan', plan: p.id });
                          toast(`${p.name} selected — simulated, nothing charged`);
                        }
                      }}
                      className={`btn w-full ${on ? 'btn-volt' : 'btn-line'}`}
                    >
                      {on ? (
                        <>
                          <Icon name="check" className="h-4 w-4" strokeWidth={2.4} /> Selected
                        </>
                      ) : (
                        `Choose ${p.name}`
                      )}
                    </button>
                  </div>
                </motion.div>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="relative mt-6 flex flex-col gap-4 border border-line bg-mist p-5 md:flex-row md:items-center md:justify-between md:p-6" delay={0.15}>
          <Corners />
          <p className="text-[1.0625rem]" aria-live="polite">
            You picked <span className="font-semibold">{chosen.name}</span>
            {chosen.monthly > 0 ? (
              <>
                {' '}
                at <span className="nums font-semibold" data-testid="plan-summary">{state.billing === 'annual' ? `${money(annualTotal(chosen), { whole: true })} a year` : `${money(chosen.monthly, { whole: true })} a month`}</span>
              </>
            ) : (
              <>
                {' '}
                — <span className="font-semibold" data-testid="plan-summary">free</span>
              </>
            )}
            . <span className="text-fog">It is a simulation: no payment details are asked for and nothing is charged.</span>
          </p>
          <button type="button" onClick={() => navigate('/dashboard/settings')} className="btn btn-forest flex-none">
            Continue with {chosen.name} <Icon name="arrowRight" className="go h-4 w-4" />
          </button>
        </Reveal>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- I · final CTA */
export function FinalCTA() {
  return (
    <section className="relative isolate overflow-hidden bg-jade-ink py-[clamp(5rem,12vw,10rem)] text-white" aria-labelledby="cta-title">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="ledger absolute inset-0 [--ledger:rgb(255_255_255/0.08)]" />
        <motion.svg viewBox="0 0 800 800" className="absolute -right-[16%] -top-[30%] h-[150%]" fill="none" initial={{ rotate: -30 }} whileInView={{ rotate: 0 }} viewport={{ once: true }} transition={{ duration: 2.2, ease: EASE }}>
          {[160, 230, 300, 370].map((r) => (
            <circle key={r} cx="400" cy="400" r={r} stroke="rgb(255 255 255 / 0.14)" />
          ))}
          <path d="M400 30a370 370 0 0 1 370 370" stroke="#c8f04b" strokeWidth="3" strokeLinecap="round" />
          <circle cx="770" cy="400" r="9" fill="#c8f04b" />
        </motion.svg>
      </div>
      <div className="wrap">
        <p className="kicker text-volt">Ready when you are</p>
        <h2 id="cta-title" className="display mt-5 max-w-[12ch] text-[clamp(2.8rem,9.4vw,8.5rem)]">
          <span className="block">
            <Words text="Make every" />
          </span>
          <span className="block">
            <Words text="move count." delay={0.14} accent="text-volt" />
          </span>
        </h2>
        <Reveal delay={0.2} className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Link to="/dashboard" className="btn btn-volt !min-h-[3.5rem] !px-8 !text-base">
            Explore Monvex <Icon name="arrowRight" className="go h-4 w-4" />
          </Link>
          <p className="max-w-xs text-sm text-white/80">Opens the interactive dashboard. No sign-up, no real money, nothing to install.</p>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------- J · footer */
export function Footer() {
  const { navigate } = useRouter();
  const notice = useNotice();
  const columns: { title: string; items: string[] }[] = [
    { title: 'Support', items: ['Help centre', 'Contact us', 'System status', 'Report a problem'] },
    { title: 'Company', items: ['About Monvex', 'Careers', 'Press', 'Partners'] },
    { title: 'Legal', items: ['Privacy notice', 'Terms of use', 'Cookie settings', 'Disclosures'] },
  ];

  return (
    <footer className="on-dark relative overflow-hidden bg-night text-white">
      <div className="wrap pb-8 pt-[clamp(3.5rem,7vw,6rem)]">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <Logo />
            <p className="title mt-5 max-w-xs text-[1.5rem] text-white/90">Banking, reimagined.</p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60">Monvex Technologies is a fictional company created for a design and engineering portfolio. It is not a bank, holds no licence and offers no financial services.</p>
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Social profiles">
              {['Instagram', 'LinkedIn', 'YouTube'].map((s) => (
                <li key={s}>
                  <button type="button" onClick={() => notice(s)} className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/15 px-4 text-sm text-white/80 transition-colors hover:border-volt hover:text-white">
                    {s} <Icon name="arrowUpRight" className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 lg:col-span-8">
            <div>
              <h2 className="kicker text-white/50">Product</h2>
              <ul className="mt-4 grid gap-1">
                {LINKS.map((l) => (
                  <li key={l.id}>
                    <a
                      href={`#${l.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/#${l.id}`);
                      }}
                      className="inline-block py-1.5 text-white/80 underline-offset-4 hover:text-white hover:underline"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
                <li>
                  <Link to="/dashboard" className="inline-block py-1.5 font-semibold text-volt underline-offset-4 hover:underline">
                    Dashboard demo
                  </Link>
                </li>
              </ul>
            </div>
            {columns.map((c) => (
              <div key={c.title}>
                <h2 className="kicker text-white/50">{c.title}</h2>
                <ul className="mt-4 grid gap-1">
                  {c.items.map((item) => (
                    <li key={item}>
                      <button type="button" onClick={() => notice(item)} className="py-1.5 text-left text-white/80 underline-offset-4 hover:text-white hover:underline">
                        {item}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <p className="display pointer-events-none mt-[clamp(3rem,7vw,5.5rem)] select-none text-[clamp(3.5rem,20vw,20rem)] leading-[0.8] text-white/[0.06]" aria-hidden>
          Monvex
        </p>

        <div className="mt-8 flex flex-col gap-3 border-t border-white/12 pt-6 text-sm text-white/55 md:flex-row md:items-center md:justify-between">
          <p>© 2026 Monvex — a fictional fintech concept. All accounts, balances, cards and transactions are simulated.</p>
          <button type="button" onClick={() => navigate('/')} className="self-start py-1 text-white/75 underline-offset-4 hover:text-white hover:underline md:self-auto">
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
