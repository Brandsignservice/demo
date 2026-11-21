import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSite } from '../context/Site';
import { useReveals } from '../hooks/useReveals';
import { prefersReducedMotion } from '../lib/gsap';
import { AGENT_TYPES, simulate, type AgentType, type Run } from '../lib/sim';
import { Arrow, SectionHead, Switch } from '../components/Ui';

type Phase = 'idle' | 'running' | 'done';
const MAX = 240;
const LINE_STYLE: Record<Run['lines'][number]['kind'], string> = {
  meta: 'text-mist',
  plan: 'text-snow',
  result: 'text-cyan-hi',
  trace: 'text-violet-hi',
  note: 'text-amber',
};
const LINE_MARK: Record<Run['lines'][number]['kind'], string> = { meta: '›', plan: '·', result: '✓', trace: '⌁', note: '!' };

/** The playground: enter a task, pick an agent, run a scripted simulation. */
export function Playground() {
  const root = useRef<HTMLElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const { notify } = useSite();
  const [task, setTask] = useState('');
  const [agent, setAgent] = useState<AgentType>('operations');
  const [approval, setApproval] = useState(true);
  const [trace, setTrace] = useState(false);
  const [phase, setPhase] = useState<Phase>('idle');
  const [run, setRun] = useState<Run | null>(null);
  const [stage, setStage] = useState(-1);
  const [chars, setChars] = useState(0);
  const [error, setError] = useState('');
  const [approved, setApproved] = useState(false);
  const timers = useRef<number[]>([]);
  const fieldId = useId();
  useReveals(root);

  const clearTimers = () => {
    timers.current.forEach((t) => {
      window.clearTimeout(t);
      window.clearInterval(t);
    });
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [chars]);

  const start = () => {
    const value = task.trim();
    if (value.length < 8) {
      setError(value ? 'Give the agent a little more to go on: at least a few words.' : 'Describe a task first, or pick one of the examples.');
      input.current?.focus();
      return;
    }
    clearTimers();
    setError('');
    setApproved(false);
    const next = simulate(value, agent, { approval, trace });
    const length = next.lines.reduce((n, l) => n + l.text.length, 0);
    setRun(next);
    setPhase('running');
    setStage(0);
    setChars(0);
    const fast = prefersReducedMotion();
    const beat = fast ? 120 : 850;
    // stages advance on a clock; the transcript types itself while the plan is carried out
    [1, 2, 3, 4].forEach((s) => timers.current.push(window.setTimeout(() => setStage(s), beat * s)));
    if (fast) setChars(length);
    else {
      timers.current.push(
        window.setTimeout(() => {
          const typing = window.setInterval(() => {
            setChars((c) => {
              const n = Math.min(length, c + 5);
              if (n >= length) window.clearInterval(typing);
              return n;
            });
          }, 16);
          timers.current.push(typing);
        }, beat * 0.6),
      );
    }
    timers.current.push(
      window.setTimeout(() => {
        setChars(length);
        setPhase('done');
        setStage(5);
      }, Math.max(beat * 5, fast ? 0 : beat * 0.6 + (length / 5) * 16 + 300)),
    );
  };

  const reset = () => {
    clearTimers();
    setPhase('idle');
    setRun(null);
    setStage(-1);
    setChars(0);
    setApproved(false);
  };

  // how much of each line is visible so far
  let budget = chars;
  const visible = (run?.lines ?? []).map((l) => {
    const shown = Math.max(0, Math.min(l.text.length, budget));
    budget -= l.text.length;
    return { ...l, shown };
  });
  const samples = AGENT_TYPES.find((a) => a.id === agent)!.samples;

  return (
    <section ref={root} id="playground" className="relative py-24 lg:py-40" aria-labelledby="playground-title">
      <div className="wrap">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHead index="D" label="AI playground">
            <h2 id="playground-title" className="display mt-7 text-[clamp(2.1rem,8.6vw,3.8rem)] lg:text-[clamp(3.2rem,5.4vw,5.6rem)]" data-lines>
              <span className="mask">
                <span>Hand it</span>
              </span>
              <span className="mask">
                <span>
                  a <span className="ink-signal">real task.</span>
                </span>
              </span>
            </h2>
          </SectionHead>
          <p className="lede max-w-sm lg:pb-3" data-fade>
            Type something your team does every week and watch how an agent would approach it.
          </p>
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-xl bg-amber/[0.07] px-4 py-3 ring-1 ring-amber/25 lg:mt-10" data-fade>
          <span className="eyebrow mt-0.5 shrink-0 text-amber">Simulation</span>
          <p className="text-[0.86rem] leading-relaxed text-mist">No AI model is connected to this page. The plan and the result are scripted from templates and matched to your task by keyword, to show how the product would behave.</p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12" data-fade>
          {/* the brief */}
          <form
            className="panel p-5 sm:p-7 lg:col-span-5"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (phase !== 'running') start();
            }}
          >
            <label htmlFor={fieldId} className="eyebrow text-mist">
              Business task
            </label>
            <textarea
              ref={input}
              id={fieldId}
              className="field mt-2.5 min-h-[7.5rem] resize-none leading-relaxed"
              maxLength={MAX}
              placeholder="e.g. Reconcile last week’s supplier invoices against the ledger"
              value={task}
              onChange={(e) => {
                setTask(e.target.value);
                if (error) setError('');
              }}
              aria-invalid={!!error}
              aria-describedby={`${fieldId}-help`}
            />
            <div id={`${fieldId}-help`} className="mt-1.5 flex items-start justify-between gap-4">
              <p role="alert" className="min-h-4 text-[0.78rem] text-rose">
                {error}
              </p>
              <p className="mono shrink-0 text-[0.68rem] text-dim">
                {task.length}/{MAX}
              </p>
            </div>

            <fieldset className="mt-4">
              <legend className="eyebrow text-mist">Agent type</legend>
              <div className="mt-2.5 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Agent type">
                {AGENT_TYPES.map((a) => (
                  <button key={a.id} type="button" role="radio" aria-checked={agent === a.id} onClick={() => setAgent(a.id)} className={`rounded-xl px-3.5 py-3 text-left ring-1 transition-colors duration-300 ${agent === a.id ? 'bg-violet/20 ring-violet/60' : 'bg-void/40 ring-line hover:ring-mist/40'}`}>
                    <span className="block text-[0.9rem] font-semibold text-snow">{a.name}</span>
                    <span className="mt-0.5 block text-[0.72rem] leading-snug text-dim">{a.blurb}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-5">
              <p className="eyebrow text-dim">Try an example</p>
              <ul className="mt-2.5 space-y-1.5">
                {samples.map((s) => (
                  <li key={s}>
                    <button type="button" className="group flex w-full items-start gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-[0.84rem] text-mist transition-colors hover:bg-snow/5 hover:text-snow" onClick={() => { setTask(s); setError(''); }}>
                      <Arrow className="mt-1 size-3 shrink-0 text-cyan" />
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 space-y-3 border-t border-line/70 pt-5">
              <label className="flex items-center justify-between gap-4">
                <span className="text-[0.86rem] text-mist">Ask me before anything is sent</span>
                <Switch checked={approval} onChange={setApproval} label="Ask for approval before sending" />
              </label>
              <label className="flex items-center justify-between gap-4">
                <span className="text-[0.86rem] text-mist">Show the reasoning trace</span>
                <Switch checked={trace} onChange={setTrace} label="Show the reasoning trace" />
              </label>
            </div>

            <button type="submit" className="btn btn-primary mt-6 w-full" disabled={phase === 'running'}>
              {phase === 'running' ? 'Simulating…' : phase === 'done' ? 'Run simulation again' : 'Run simulation'} <Arrow />
            </button>
          </form>

          {/* the console */}
          <div className="panel flex min-h-[34rem] flex-col overflow-hidden lg:col-span-7">
            <div className="flex items-center justify-between border-b border-line/70 px-5 py-3.5">
              <p className="mono flex items-center gap-2.5 text-[0.74rem] text-mist">
                <span className={`size-2 rounded-full ${phase === 'running' ? 'bg-cyan' : phase === 'done' ? 'bg-mint' : 'bg-dim'}`} style={phase === 'running' ? { animation: 'blink 0.9s ease-in-out infinite' } : undefined} />
                {phase === 'idle' ? 'Waiting for a task' : phase === 'running' ? 'Simulation running' : 'Simulation finished'}
              </p>
              {phase !== 'idle' ? (
                <button type="button" className="eyebrow rounded-full px-3 py-1.5 text-mist ring-1 ring-line hover:text-snow" onClick={reset}>
                  Clear
                </button>
              ) : null}
            </div>

            {run ? (
              <div className="flex flex-1 flex-col">
                <ol className="grid grid-cols-5 gap-1.5 px-5 pt-5" aria-label="Simulation status">
                  {run.stages.map((s, i) => {
                    const done = stage > i;
                    const now = stage === i && phase === 'running';
                    return (
                      <li key={s.label} aria-current={now ? 'step' : undefined}>
                        <span className="block h-1 overflow-hidden rounded-full bg-line">
                          <span className={`block h-full origin-left rounded-full bg-gradient-to-r from-violet to-cyan transition-transform duration-500 ${done ? 'scale-x-100' : now ? 'scale-x-50' : 'scale-x-0'}`} />
                        </span>
                        <span className={`mt-2 hidden text-[0.7rem] leading-snug sm:block ${done || now ? 'text-snow' : 'text-dim'}`}>{s.label}</span>
                      </li>
                    );
                  })}
                </ol>
                <p className="mono px-5 pt-3 text-[0.72rem] text-dim" role="status" aria-live="polite">
                  {stage >= 0 && stage < 5 ? `Step ${stage + 1} of 5 · ${run.stages[stage].label} · ${run.stages[stage].detail}` : `Finished · ${run.stages[4].detail}`}
                </p>

                <div ref={log} className="mono mx-5 mt-4 max-h-[19rem] flex-1 space-y-2 overflow-y-auto rounded-xl bg-void/70 p-4 text-[0.8rem] leading-relaxed ring-1 ring-line/70" data-lenis-prevent tabIndex={0} aria-label="Simulation transcript">
                  {visible.map((l, i) =>
                    l.shown > 0 ? (
                      <p key={i} className={`flex gap-2.5 ${LINE_STYLE[l.kind]}`}>
                        <span className="w-3 shrink-0 text-dim" aria-hidden="true">
                          {LINE_MARK[l.kind]}
                        </span>
                        <span>
                          {l.kind === 'trace' ? <span className="text-dim">trace › </span> : null}
                          {l.text.slice(0, l.shown)}
                          {l.shown < l.text.length ? <span className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 bg-cyan" style={{ animation: 'blink 0.7s steps(2) infinite' }} /> : null}
                        </span>
                      </p>
                    ) : null,
                  )}
                </div>

                <AnimatePresence>
                  {phase === 'done' ? (
                    <motion.div className="px-5 pb-5 pt-4" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
                      <dl className="grid grid-cols-3 gap-2">
                        {run.summary.map((s) => (
                          <div key={s.label} className="panel-solid px-3.5 py-3">
                            <dt className="eyebrow text-[0.58rem] text-dim">{s.label}</dt>
                            <dd className="mono mt-1 text-[1rem] font-semibold text-snow">{s.value}</dd>
                          </div>
                        ))}
                      </dl>
                      <ul className="mt-3 flex flex-wrap gap-2" aria-label="Prepared actions">
                        {run.actions.map((a) => (
                          <li key={a} className={`mono flex items-center gap-2 rounded-full px-3 py-1.5 text-[0.7rem] ring-1 transition-colors duration-500 ${approved || !run.needsApproval ? 'bg-mint/10 text-mint ring-mint/40' : 'bg-snow/5 text-mist ring-line'}`}>
                            <span className={`size-1.5 rounded-full ${approved || !run.needsApproval ? 'bg-mint' : 'bg-amber'}`} />
                            {a}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        {run.needsApproval ? (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={approved}
                            onClick={() => {
                              setApproved(true);
                              notify(`${run.actions.length} actions approved · simulated`);
                            }}
                          >
                            {approved ? 'Approved' : 'Approve actions'}
                          </button>
                        ) : null}
                        <p className="text-[0.76rem] text-dim">{approved || !run.needsApproval ? 'Simulated: nothing was sent, changed or stored.' : 'Time saved is an illustrative figure.'}</p>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            ) : (
              <div className="relative flex flex-1 flex-col items-center justify-center px-8 text-center">
                <div className="relative size-28" aria-hidden="true">
                  <span className="absolute inset-0 rounded-full ring-1 ring-line" />
                  <span className="absolute inset-4 rounded-full ring-1 ring-violet/40" style={{ animation: 'ping 3.2s ease-out infinite' }} />
                  <span className="absolute inset-9 rounded-full bg-gradient-to-br from-violet to-cyan opacity-80 blur-[2px]" />
                </div>
                <p className="mt-7 font-[family-name:var(--font-display)] text-[1.3rem] font-semibold tracking-tight">The console is idle.</p>
                <p className="mt-2 max-w-xs text-[0.88rem] leading-relaxed text-mist">Describe a task on the left, choose an agent and press Run simulation. Status updates and the result appear here.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
