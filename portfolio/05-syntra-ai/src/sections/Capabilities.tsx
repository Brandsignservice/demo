import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useInView } from '../hooks/useInView';
import { useReveals } from '../hooks/useReveals';
import { prefersReducedMotion } from '../lib/gsap';
import { SectionHead } from '../components/Ui';

const EASE = [0.22, 1, 0.36, 1] as const;
const HOLD = 9000;

/* ------------------------------------------------------------------ */
/* the four compositions                                               */
/* ------------------------------------------------------------------ */

const Check = ({ delay }: { delay: number }) => (
  <span className="relative flex size-5 shrink-0 items-center justify-center rounded-full ring-1 ring-line">
    <motion.span className="absolute inset-0 rounded-full bg-mint" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay, duration: 0.4, ease: EASE }} />
    <motion.svg viewBox="0 0 12 12" className="relative size-3 text-void" fill="none" stroke="currentColor" strokeWidth="2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: delay + 0.15 }}>
      <path d="M2.5 6.2 5 8.6l4.5-5" strokeLinecap="round" strokeLinejoin="round" />
    </motion.svg>
  </span>
);

/** An agent with its tools in orbit, working down a task list. */
function AgentsViz() {
  const steps = ['Read 214 supplier invoices', 'Match each against the ledger', 'Flag 3 amounts that disagree', 'Draft a summary for finance'];
  const tools = ['CRM', 'Mail', 'Ledger', 'Docs'];
  return (
    <div className="grid h-full grid-cols-1 content-center items-center gap-6 [--r:5rem] sm:grid-cols-[1fr_1.1fr] sm:gap-8 sm:[--r:7.5rem]">
      <div className="relative mx-auto aspect-square w-full max-w-[10rem] sm:max-w-[15rem]">
        <div className="absolute inset-0 rounded-full ring-1 ring-line" />
        <div className="absolute inset-[18%] rounded-full ring-1 ring-dashed ring-violet/40" />
        <div className="absolute inset-0" style={{ animation: 'orbit 22s linear infinite' }}>
          {tools.map((tool, i) => (
            <div key={tool} className="absolute left-1/2 top-1/2" style={{ transform: `rotate(${i * 90}deg) translateY(calc(var(--r) * -1))` }}>
              <div style={{ transform: `rotate(${-i * 90}deg)` }}>
                <span className="mono -ml-7 -mt-4 flex h-8 w-14 items-center justify-center rounded-lg bg-indigo-hi text-[0.66rem] text-snow ring-1 ring-line" style={{ animation: 'orbit-rev 22s linear infinite' }}>
                  {tool}
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className="absolute inset-[31%] flex items-center justify-center rounded-full bg-gradient-to-br from-violet to-electric shadow-[0_0_50px_0_rgba(139,92,246,0.7)]">
          <span className="absolute inset-0 rounded-full ring-2 ring-violet-hi/60" style={{ animation: 'ping 2.6s ease-out infinite' }} />
          <span className="eyebrow text-snow">Agent</span>
        </div>
      </div>
      <ol className="space-y-2 sm:space-y-2.5">
        {steps.map((step, i) => (
          <motion.li key={step} className="flex items-center gap-3 rounded-xl bg-void/50 px-3.5 py-2.5 ring-1 ring-line/80 sm:py-3" initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.12, duration: 0.6, ease: EASE }}>
            <Check delay={1 + i * 1.25} />
            <span className="text-[0.86rem] text-snow">{step}</span>
            <motion.span className="mono ml-auto text-[0.66rem] text-mint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 + i * 1.25 }}>
              done
            </motion.span>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

/** A branching workflow with tokens moving through it. */
function FlowViz() {
  const still = prefersReducedMotion();
  const nodes: Array<[number, number, string, string]> = [
    [70, 150, 'Trigger', 'New order'],
    [230, 150, 'Check', 'In stock?'],
    [400, 80, 'Action', 'Reserve & invoice'],
    [400, 220, 'Action', 'Reorder from supplier'],
    [565, 150, 'Notify', 'Tell the customer'],
  ];
  const paths = ['M118,150 H182', 'M278,150 C320,150 320,80 352,80', 'M278,150 C320,150 320,220 352,220', 'M448,80 C490,80 490,150 517,150', 'M448,220 C490,220 490,150 517,150'];
  return (
    <svg viewBox="0 0 640 300" className="h-full w-full" role="img" aria-label="A workflow: a new order is checked for stock, then either reserved and invoiced or reordered, and the customer is told.">
      {paths.map((d, i) => (
        <g key={d}>
          <path id={`flow-${i}`} d={d} fill="none" stroke="rgba(148,158,255,0.25)" strokeWidth="1.5" />
          <path d={d} fill="none" stroke={i === 2 || i === 4 ? '#8b5cf6' : '#22d3ee'} strokeWidth="1.5" strokeDasharray="5 11" style={{ animation: 'dash 1.6s linear infinite' }} />
        </g>
      ))}
      {!still
        ? [
            [0, 1, 3],
            [0, 2, 4],
          ].map((route, r) => (
            <circle key={r} r="5" fill={r ? '#b49bff' : '#7ee7f7'} style={{ filter: 'drop-shadow(0 0 6px currentColor)' }}>
              <animateMotion dur="4.2s" begin={`${r * 2.1}s`} repeatCount="indefinite" path={route.map((i) => paths[i]).join(' ')} calcMode="linear" />
            </circle>
          ))
        : null}
      {nodes.map(([x, y, kind, label], i) => (
        <motion.g key={label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.12, duration: 0.6, ease: EASE }}>
          <rect x={x - 48} y={y - 26} width="96" height="52" rx="12" fill="#12173f" stroke={i === 1 ? '#22d3ee' : 'rgba(148,158,255,0.35)'} />
          <text x={x} y={y - 6} textAnchor="middle" fontSize="8.5" letterSpacing="1.2" fill="#6f77a6" className="mono">
            {kind.toUpperCase()}
          </text>
          <text x={x} y={y + 10} textAnchor="middle" fontSize="10.5" fill="#eef0ff">
            {label}
          </text>
        </motion.g>
      ))}
      <text x="316" y="72" fontSize="9" fill="#7ee7f7" className="mono">
        YES
      </text>
      <text x="318" y="238" fontSize="9" fill="#b49bff" className="mono">
        NO
      </text>
    </svg>
  );
}

/** A short conversation with an assistant that cites where its answer came from. */
function AssistantViz() {
  return (
    <div className="mx-auto flex h-full max-w-[30rem] flex-col justify-center gap-3">
      <motion.div className="ml-auto max-w-[80%] rounded-2xl rounded-br-md bg-indigo-hi px-4 py-3 text-[0.9rem] text-snow ring-1 ring-line" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.5, ease: EASE }}>
        Can I still change the delivery address on order 48213?
      </motion.div>
      <motion.div className="flex items-center gap-1.5 self-start rounded-2xl rounded-bl-md bg-void/60 px-4 py-3.5 ring-1 ring-line" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0], height: ['auto', 'auto', 'auto', 0], paddingBlock: [14, 14, 14, 0] }} transition={{ delay: 0.9, duration: 1.8, times: [0, 0.1, 0.85, 1] }} aria-hidden="true">
        {[0, 1, 2].map((d) => (
          <span key={d} className="size-1.5 rounded-full bg-cyan" style={{ animation: `blink 1s ease-in-out ${d * 0.18}s infinite` }} />
        ))}
      </motion.div>
      <motion.div className="max-w-[88%] self-start rounded-2xl rounded-bl-md bg-gradient-to-br from-violet/25 to-cyan/10 px-4 py-3.5 ring-1 ring-violet/40" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.6, duration: 0.6, ease: EASE }}>
        <p className="text-[0.9rem] leading-relaxed text-snow">Yes. It has not left the warehouse, so I have moved it to 14 Canal Street and kept the Thursday slot. You will get a new confirmation in a moment.</p>
        <motion.p className="mt-3 flex flex-wrap gap-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3.3 }}>
          {['Order 48213', 'Delivery policy §4', 'Carrier status'].map((s) => (
            <span key={s} className="mono rounded-md bg-void/60 px-2 py-1 text-[0.64rem] text-cyan-hi ring-1 ring-cyan/30">
              {s}
            </span>
          ))}
        </motion.p>
      </motion.div>
      <motion.p className="eyebrow mt-1 text-dim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3.6 }}>
        Resolved without hand-off · 11 s
      </motion.p>
    </div>
  );
}

/** A trend, a comparison, and the one thing worth acting on. */
function InsightViz() {
  const line = 'M20,170 C70,160 95,150 135,152 S205,120 250,126 S320,90 365,96 S430,44 470,40 S560,60 620,30';
  const bars = [46, 62, 38, 74, 58, 90, 66, 104];
  return (
    <div className="relative h-full">
      <svg viewBox="0 0 640 300" className="h-full w-full" role="img" aria-label="A chart of weekly revenue with one point called out: refunds in the EU rose 18 percent, probably because of a carrier delay.">
        {[60, 120, 180, 240].map((y) => (
          <line key={y} x1="20" x2="620" y1={y} y2={y} stroke="rgba(148,158,255,0.1)" strokeDasharray="3 6" />
        ))}
        {bars.map((h, i) => (
          <motion.rect key={i} x={36 + i * 74} width="30" rx="5" fill="rgba(139,92,246,0.4)" initial={{ y: 250, height: 0 }} animate={{ y: 250 - h, height: h }} transition={{ delay: 0.2 + i * 0.06, duration: 0.8, ease: EASE }} />
        ))}
        <motion.path d={line} fill="none" stroke="#22d3ee" strokeWidth="2.5" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 10px rgba(34,211,238,0.7))' }} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.5, duration: 1.8, ease: EASE }} />
        <motion.g initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 2.2, duration: 0.5, ease: EASE }} style={{ transformOrigin: '470px 40px' }}>
          <circle cx="470" cy="40" r="14" fill="rgba(251,191,36,0.18)" />
          <circle cx="470" cy="40" r="5" fill="#fbbf24" />
        </motion.g>
        <line x1="20" x2="620" y1="250" y2="250" stroke="rgba(148,158,255,0.2)" />
      </svg>
      <motion.div className="panel absolute left-[36%] top-[16%] max-w-[15rem] rounded-xl bg-navy p-3.5 sm:left-[42%]" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.5, duration: 0.6, ease: EASE }}>
        <p className="eyebrow text-amber">Worth a look</p>
        <p className="mt-1.5 text-[0.84rem] leading-snug text-snow">Refunds in the EU are up 18% this week. Nine in ten cite late delivery from one carrier.</p>
        <p className="mono mt-2 text-[0.66rem] text-cyan-hi">Suggested: switch 3 routes →</p>
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

interface Capability {
  id: string;
  name: string;
  line: string;
  body: string;
  points: string[];
  viz: () => ReactNode;
}

const CAPABILITIES: Capability[] = [
  {
    id: 'agents',
    name: 'AI Agents',
    line: 'Autonomous AI-powered task execution.',
    body: 'Give an agent a goal instead of a script. It breaks the work into steps, picks the tools it is allowed to use, checks its own results and tells you what it did.',
    points: ['Plans multi-step work on its own', 'Scoped permissions for every tool', 'Asks before anything irreversible'],
    viz: AgentsViz,
  },
  {
    id: 'workflows',
    name: 'Workflow Automation',
    line: 'Connect business processes intelligently.',
    body: 'Describe a process in plain language and SYNTRA turns it into a workflow that spans your systems, handles the exceptions and keeps a record of every run.',
    points: ['Branches on real business context', 'Recovers from failed steps', 'Every run is replayable'],
    viz: FlowViz,
  },
  {
    id: 'assistants',
    name: 'AI Assistants',
    line: 'Personalized intelligent support.',
    body: 'Assistants that know the customer, the order and the policy, answer in your voice, act on the request and show exactly which sources they relied on.',
    points: ['Grounded in your own knowledge', 'Acts as well as answers', 'Hands off with full context'],
    viz: AssistantViz,
  },
  {
    id: 'insight',
    name: 'Business Intelligence',
    line: 'Turn information into actionable insights.',
    body: 'Instead of another dashboard to read, you get the three things that changed, why they changed, and a recommended next step you can approve in one click.',
    points: ['Finds the change that matters', 'Explains the likely cause', 'Proposes the next action'],
    viz: InsightViz,
  },
];

/** B · AI capabilities: four tabs, each with its own live composition. */
export function Capabilities() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [held, setHeld] = useState(false);
  const inView = useInView(stage, '0px', 0.3);
  useReveals(root);

  const auto = inView && !held && !prefersReducedMotion();
  useEffect(() => {
    if (!auto) return;
    const t = window.setTimeout(() => {
      setIndex((i) => (i + 1) % CAPABILITIES.length);
      setCycle((c) => c + 1);
    }, HOLD);
    return () => window.clearTimeout(t);
  }, [auto, index, cycle]);

  const select = (i: number) => {
    setIndex(i);
    setCycle((c) => c + 1);
  };
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const dir = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (i + dir + CAPABILITIES.length) % CAPABILITIES.length;
    select(next);
    document.getElementById(`cap-tab-${CAPABILITIES[next].id}`)?.focus();
  };
  const cap = CAPABILITIES[index];
  const Viz = cap.viz;

  return (
    <section ref={root} id="capabilities" className="relative py-24 lg:py-40" aria-labelledby="capabilities-title">
      <div className="wrap">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHead index="B" label="AI capabilities">
            <h2 id="capabilities-title" className="display mt-7 text-[clamp(2.1rem,8.6vw,3.8rem)] lg:text-[clamp(3.2rem,5.4vw,5.6rem)]" data-lines>
              <span className="mask">
                <span>Four ways</span>
              </span>
              <span className="mask">
                <span>
                  it <span className="ink-signal">works</span> for you.
                </span>
              </span>
            </h2>
          </SectionHead>
          <p className="lede max-w-sm lg:pb-3" data-fade>
            One platform, four kinds of work. Each is shown below as it would run, with scripted sample data.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-x-10 gap-y-6 lg:mt-20 lg:grid-cols-12" onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
          <div className="lg:col-span-5" data-fade>
            <div role="tablist" aria-label="Capabilities" aria-orientation="vertical" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:block lg:overflow-visible lg:px-0">
              {CAPABILITIES.map((c, i) => {
                const on = i === index;
                return (
                  <div key={c.id} className="shrink-0 lg:border-t lg:border-line/70 lg:last:border-b">
                    <button
                      type="button"
                      role="tab"
                      id={`cap-tab-${c.id}`}
                      aria-selected={on}
                      aria-controls="cap-panel"
                      tabIndex={on ? 0 : -1}
                      onClick={() => select(i)}
                      onKeyDown={(e) => onKey(e, i)}
                      className={`group relative flex w-full items-baseline gap-4 rounded-full px-4 py-2.5 text-left transition-colors duration-300 lg:rounded-none lg:px-0 lg:py-6 ${on ? 'bg-violet/20 ring-1 ring-violet/40 lg:bg-transparent lg:ring-0' : 'ring-1 ring-line lg:ring-0'}`}
                    >
                      <span className={`mono hidden text-[0.72rem] transition-colors lg:block ${on ? 'text-cyan' : 'text-dim'}`}>0{i + 1}</span>
                      <span className="flex-1">
                        <span className={`block whitespace-nowrap font-[family-name:var(--font-display)] text-[0.9rem] font-semibold tracking-tight transition-colors duration-300 lg:whitespace-normal lg:text-[clamp(1.5rem,2.3vw,2.2rem)] ${on ? 'text-snow' : 'text-mist group-hover:text-snow lg:text-dim'}`}>{c.name}</span>
                        <span className={`mt-1.5 hidden text-[0.9rem] transition-colors duration-300 lg:block ${on ? 'text-mist' : 'text-dim'}`}>{c.line}</span>
                      </span>
                      {on ? (
                        <span className="absolute inset-x-0 -bottom-px hidden h-px bg-line lg:block">
                          <span key={`${cycle}-${auto}`} className="block h-full origin-left bg-gradient-to-r from-violet to-cyan" style={auto ? { animation: `grow ${HOLD}ms linear forwards` } : { transform: 'scaleX(1)' }} />
                        </span>
                      ) : null}
                    </button>
                    <div className={`hidden grid-rows-[0fr] transition-[grid-template-rows] duration-700 ease-signal lg:grid ${on ? '!grid-rows-[1fr]' : ''}`}>
                      <div className="overflow-hidden">
                        <div className="pb-7 pl-9">
                          <p className="max-w-md text-[0.95rem] leading-relaxed text-mist">{c.body}</p>
                          <ul className="mt-4 space-y-2">
                            {c.points.map((p) => (
                              <li key={p} className="flex items-center gap-3 text-[0.86rem] text-snow">
                                <span className="size-1 rounded-full bg-cyan" aria-hidden="true" />
                                {p}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7" data-fade data-delay="0.1">
            <div ref={stage} id="cap-panel" role="tabpanel" aria-labelledby={`cap-tab-${cap.id}`} tabIndex={0} className="panel relative overflow-hidden p-5 sm:p-8 lg:sticky lg:top-28">
              <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-[radial-gradient(closest-side,rgba(109,61,245,0.35),transparent)]" aria-hidden="true" />
              <div className="relative flex items-center justify-between">
                <p className="eyebrow text-dim">
                  <span className="text-cyan-hi">{cap.name}</span> · sample run
                </p>
                <button type="button" className="eyebrow rounded-full px-3 py-1.5 text-mist ring-1 ring-line transition-colors hover:text-snow" onClick={() => setCycle((c) => c + 1)}>
                  Replay
                </button>
              </div>
              <div className="relative mt-6 min-h-[25.5rem] sm:min-h-[22rem]">
                <AnimatePresence mode="wait">
                  <motion.div key={`${cap.id}-${cycle}`} className="absolute inset-0" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.02 }} transition={{ duration: 0.45, ease: EASE }}>
                    <Viz />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
            <div className="mt-6 lg:hidden">
              <p className="text-[0.95rem] leading-relaxed text-mist">
                <span className="text-snow">{cap.line}</span> {cap.body}
              </p>
              <ul className="mt-4 space-y-2">
                {cap.points.map((p) => (
                  <li key={p} className="flex items-center gap-3 text-[0.86rem] text-snow">
                    <span className="size-1 rounded-full bg-cyan" aria-hidden="true" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
