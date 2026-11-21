import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSite } from '../context/Site';
import { useInView } from '../hooks/useInView';
import { useReveals } from '../hooks/useReveals';
import { AGENTS, HOURLY, HOURS, MIX, SEED_ACTIVITY, SERIES, STREAM, TEAMS, WORKFLOWS, type Activity, type Agent, type EventKind, type Metric, type Range } from '../data/workspace';
import { AreaChart, BarChart, Donut, Spark } from '../components/Charts';
import { SectionHead, Switch } from '../components/Ui';

type View = 'overview' | 'agents' | 'workflows' | 'analytics' | 'activity';

const VIEWS: Array<{ id: View; label: string; icon: string }> = [
  { id: 'overview', label: 'Overview', icon: 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z' },
  { id: 'agents', label: 'Agents', icon: 'M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM4 21c0-4 3.6-7 8-7s8 3 8 7' },
  { id: 'workflows', label: 'Workflows', icon: 'M5 4h4v4H5zM15 16h4v4h-4zM7 8v4a4 4 0 0 0 4 4h4' },
  { id: 'analytics', label: 'Analytics', icon: 'M4 20V10M10 20V4M16 20v-7M22 20H2' },
  { id: 'activity', label: 'Activity', icon: 'M2 12h4l3-8 4 16 3-8h6' },
];

const STATUS: Record<Agent['status'], { label: string; dot: string; text: string }> = {
  active: { label: 'Active', dot: 'bg-mint', text: 'text-mint' },
  idle: { label: 'Idle', dot: 'bg-amber', text: 'text-amber' },
  paused: { label: 'Paused', dot: 'bg-dim', text: 'text-dim' },
};
const KIND: Record<EventKind, { label: string; cls: string }> = {
  agent: { label: 'Agent', cls: 'text-violet-hi bg-violet/15 ring-violet/30' },
  workflow: { label: 'Flow', cls: 'text-cyan-hi bg-cyan/10 ring-cyan/30' },
  alert: { label: 'Alert', cls: 'text-amber bg-amber/10 ring-amber/30' },
};
const METRICS: Record<Metric, { label: string; format: (v: number) => string; color: string }> = {
  tasks: { label: 'Tasks processed', format: (v) => v.toLocaleString('en-US'), color: '#22d3ee' },
  success: { label: 'Success rate', format: (v) => `${v.toFixed(1)}%`, color: '#34d399' },
  latency: { label: 'Decision latency', format: (v) => `${Math.round(v)} ms`, color: '#b49bff' },
};

const Segmented = <T extends string>({ value, options, onChange, label }: { value: T; options: Array<{ id: T; label: string }>; onChange: (v: T) => void; label: string }) => (
  <div role="radiogroup" aria-label={label} className="inline-flex rounded-full bg-void/60 p-1 ring-1 ring-line">
    {options.map((o) => (
      <button key={o.id} type="button" role="radio" aria-checked={value === o.id} onClick={() => onChange(o.id)} className={`mono relative rounded-full px-3 py-1.5 text-[0.68rem] font-medium uppercase tracking-[0.08em] transition-colors duration-300 ${value === o.id ? 'text-void' : 'text-mist hover:text-snow'}`}>
        {value === o.id ? <motion.span layoutId={`seg-${label}`} className="absolute inset-0 rounded-full bg-snow" transition={{ type: 'spring', stiffness: 420, damping: 34 }} /> : null}
        <span className="relative">{o.label}</span>
      </button>
    ))}
  </div>
);

function ActivityRow({ item }: { item: Activity }) {
  const kind = KIND[item.kind];
  return (
    <motion.li layout initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="flex items-start gap-3 border-b border-line/50 py-3 last:border-b-0">
      <span className={`eyebrow mt-0.5 w-12 shrink-0 rounded-md py-1 text-center text-[0.58rem] ring-1 ${kind.cls}`}>{kind.label}</span>
      <p className="min-w-0 flex-1 text-[0.84rem] leading-snug text-mist">
        <span className="font-semibold text-snow">{item.who}</span> · {item.text}
      </p>
      <span className="mono shrink-0 pt-0.5 text-[0.66rem] text-dim">{item.when}</span>
    </motion.li>
  );
}

/** C · Interactive AI workspace: a dashboard with sample data in which every control works. */
export function Workspace() {
  const root = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const inView = useInView(frame, '0px', 0.15);
  const { notify } = useSite();
  const [view, setView] = useState<View>('overview');
  const [agents, setAgents] = useState(AGENTS);
  const [sandbox, setSandbox] = useState(false);
  const [live, setLive] = useState(true);
  const [activity, setActivity] = useState(SEED_ACTIVITY);
  const [filter, setFilter] = useState<'all' | EventKind>('all');
  const [range, setRange] = useState<Range>('7D');
  const [metric, setMetric] = useState<Metric>('tasks');
  const [runs, setRuns] = useState<Record<string, number>>({});
  const [tasks, setTasks] = useState(18204);
  const cursor = useRef(0);
  const nextId = useRef(100);
  const timers = useRef<number[]>([]);
  useReveals(root);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const push = (entry: Omit<Activity, 'id' | 'when'>) => setActivity((list) => [{ ...entry, id: nextId.current++, when: 'now' }, ...list.map((a) => (a.when === 'now' ? { ...a, when: 'moments ago' } : a))].slice(0, 14));

  // The stream adds a scripted event every few seconds while the dashboard is on screen.
  useEffect(() => {
    if (!live || !inView) return;
    const t = window.setInterval(() => {
      push(STREAM[cursor.current++ % STREAM.length]);
      setTasks((n) => n + 6 + Math.floor(Math.random() * 18));
    }, 4200);
    return () => window.clearInterval(t);
  }, [live, inView]);

  const activeCount = agents.filter((a) => a.status === 'active').length;
  const scale = sandbox ? 0.031 : 1;
  const series = SERIES[range];

  const toggleAgent = (id: string, on: boolean) => {
    const agent = agents.find((a) => a.id === id);
    setAgents((list) => list.map((a) => (a.id === id ? { ...a, status: on ? 'active' : 'paused', load: on ? Math.max(18, AGENTS.find((x) => x.id === id)!.load || 24) : 0 } : a)));
    if (agent) {
      notify(`${agent.name} ${on ? 'resumed' : 'paused'} · simulated`);
      push({ kind: 'agent', who: agent.name, text: on ? 'Resumed by you and picked its queue back up' : 'Paused by you; queued work is held' });
    }
  };

  const runWorkflow = (id: string) => {
    const wf = WORKFLOWS.find((w) => w.id === id)!;
    if (runs[id] !== undefined && runs[id] <= wf.steps.length) return;
    wf.steps.forEach((_, i) => {
      timers.current.push(window.setTimeout(() => setRuns((r) => ({ ...r, [id]: i + 1 })), 650 * (i + 1)));
    });
    setRuns((r) => ({ ...r, [id]: 0 }));
    timers.current.push(
      window.setTimeout(
        () => {
          setRuns((r) => ({ ...r, [id]: wf.steps.length + 1 }));
          push({ kind: 'workflow', who: wf.id, text: `Manual run finished in ${wf.seconds} s, all ${wf.steps.length} steps passed` });
          notify(`${wf.name} completed · simulated`);
        },
        650 * (wf.steps.length + 1),
      ),
    );
  };

  const kpis = useMemo(
    () => [
      { label: 'Tasks today', value: Math.round(tasks * scale).toLocaleString('en-US'), delta: '+8.2%', spark: HOURLY.slice(6, 20), color: '#22d3ee' },
      { label: 'Success rate', value: sandbox ? '100%' : '98.6%', delta: '+0.3 pt', spark: SERIES['30D'].success, color: '#34d399' },
      { label: 'Decision latency', value: sandbox ? '31 ms' : '38 ms', delta: '−4 ms', spark: SERIES['30D'].latency, color: '#b49bff' },
      { label: 'Active agents', value: `${activeCount} / ${agents.length}`, delta: activeCount === agents.length ? 'all running' : `${agents.length - activeCount} resting`, spark: [3, 4, 4, 5, 5, 4, 5, activeCount], color: '#fbbf24' },
    ],
    [tasks, scale, sandbox, activeCount, agents.length],
  );
  const shown = activity.filter((a) => filter === 'all' || a.kind === filter);

  return (
    <section ref={root} id="workspace" className="relative py-24 lg:py-40" aria-labelledby="workspace-title">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[40rem] bg-[radial-gradient(60%_60%_at_50%_0%,rgba(109,61,245,0.16),transparent)]" aria-hidden="true" />
      <div className="wrap relative">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHead index="C" label="Interactive AI workspace">
            <h2 id="workspace-title" className="display mt-7 text-[clamp(2.1rem,8.6vw,3.8rem)] lg:text-[clamp(3.2rem,5.4vw,5.6rem)]" data-lines>
              <span className="mask">
                <span>One room for</span>
              </span>
              <span className="mask">
                <span>
                  the whole <span className="ink-signal">operation.</span>
                </span>
              </span>
            </h2>
          </SectionHead>
          <p className="lede max-w-sm lg:pb-3" data-fade>
            A working model of the SYNTRA workspace. Switch views, pause an agent, run a workflow. The data is a sample and nothing leaves your browser.
          </p>
        </div>

        <div ref={frame} className="panel mt-12 overflow-hidden lg:mt-20" data-fade>
          {/* top bar */}
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-line/70 px-4 py-3 sm:px-6">
            <p className="mono flex items-center gap-2 text-[0.74rem] text-dim">
              <span className={`size-2 rounded-full ${sandbox ? 'bg-amber' : 'bg-mint'}`} />
              syntra <span aria-hidden="true">/</span> <span className="text-mist">acme-ops</span> <span aria-hidden="true">/</span> <span className="text-snow">{view}</span>
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <Segmented
                label="Environment"
                value={sandbox ? 'sandbox' : 'production'}
                options={[
                  { id: 'production', label: 'Production' },
                  { id: 'sandbox', label: 'Sandbox' },
                ]}
                onChange={(v) => {
                  setSandbox(v === 'sandbox');
                  notify(`Switched to ${v} · simulated`);
                }}
              />
              <label className="flex items-center gap-2.5">
                <span className="eyebrow text-mist">Live stream</span>
                <Switch checked={live} onChange={setLive} label="Live activity stream" />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[13rem_1fr]">
            {/* sidebar */}
            <nav aria-label="Workspace" className="no-scrollbar flex gap-1 overflow-x-auto border-b border-line/70 p-3 lg:flex-col lg:overflow-visible lg:border-b-0 lg:border-r lg:p-4">
              {VIEWS.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  aria-current={view === v.id ? 'page' : undefined}
                  onClick={() => setView(v.id)}
                  className={`relative flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-[0.86rem] font-medium transition-colors duration-300 ${view === v.id ? 'text-snow' : 'text-mist hover:text-snow'}`}
                >
                  {view === v.id ? <motion.span layoutId="ws-nav" className="absolute inset-0 rounded-xl bg-violet/20 ring-1 ring-violet/40" transition={{ type: 'spring', stiffness: 420, damping: 34 }} /> : null}
                  <svg viewBox="0 0 24 24" className="relative size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={v.icon} />
                  </svg>
                  <span className="relative">{v.label}</span>
                  {v.id === 'agents' ? <span className="mono relative ml-auto hidden text-[0.66rem] text-dim lg:inline">{activeCount}</span> : null}
                </button>
              ))}
              <p className="mt-auto hidden px-3.5 pt-8 text-[0.72rem] leading-relaxed text-dim lg:block">Sample workspace. Figures are scripted for this demonstration.</p>
            </nav>

            {/* views */}
            <div className="min-h-[36rem] min-w-0 p-4 sm:p-6" aria-live="off">
              <AnimatePresence mode="wait">
                <motion.div key={view} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
                  {sandbox ? <p className="mono mb-4 rounded-lg bg-amber/10 px-3 py-2 text-[0.72rem] text-amber ring-1 ring-amber/30">Sandbox: test data only. Nothing here would reach a customer.</p> : null}

                  {view === 'overview' ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                        {kpis.map((k) => (
                          <div key={k.label} className="panel-solid p-4">
                            <p className="eyebrow text-dim">{k.label}</p>
                            <p className="mono mt-2 text-[1.5rem] font-semibold leading-none text-snow sm:text-[1.7rem]">{k.value}</p>
                            <div className="mt-3 flex items-end justify-between gap-3">
                              <span className="mono text-[0.68rem] text-mint">{k.delta}</span>
                              <Spark data={k.spark} color={k.color} className="h-6 w-20" />
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="grid grid-cols-1 gap-3 xl:grid-cols-3">
                        <div className="panel-solid p-4 xl:col-span-2">
                          <div className="flex items-center justify-between">
                            <p className="eyebrow text-mist">Tasks processed · last 24 hours</p>
                            <p className="mono text-[0.68rem] text-dim">hover for values</p>
                          </div>
                          <div className="mt-3">
                            <AreaChart title="Tasks processed per hour over the last 24 hours" data={HOURLY.map((v) => Math.round(v * scale))} labels={HOURS} />
                          </div>
                        </div>
                        <div className="panel-solid p-4">
                          <div className="flex items-center justify-between">
                            <p className="eyebrow text-mist">Agent status</p>
                            <button type="button" className="mono text-[0.68rem] text-cyan-hi hover:underline" onClick={() => setView('agents')}>
                              manage →
                            </button>
                          </div>
                          <ul className="mt-3 space-y-3">
                            {agents.slice(0, 5).map((a) => (
                              <li key={a.id} className="flex items-center gap-3">
                                <span className={`size-2 shrink-0 rounded-full ${STATUS[a.status].dot}`} />
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate text-[0.84rem] font-semibold text-snow">{a.name}</span>
                                  <span className="block truncate text-[0.7rem] text-dim">{a.role}</span>
                                </span>
                                <span className="h-1.5 w-16 overflow-hidden rounded-full bg-line">
                                  <motion.span className="block h-full rounded-full bg-gradient-to-r from-violet to-cyan" animate={{ width: `${a.load}%` }} transition={{ duration: 0.6 }} />
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      <div className="panel-solid p-4">
                        <div className="flex items-center justify-between">
                          <p className="eyebrow flex items-center gap-2 text-mist">
                            <span className={`size-1.5 rounded-full ${live ? 'bg-mint' : 'bg-dim'}`} style={live ? { animation: 'blink 1.6s ease-in-out infinite' } : undefined} />
                            Recent activity
                          </p>
                          <button type="button" className="mono text-[0.68rem] text-cyan-hi hover:underline" onClick={() => setView('activity')}>
                            view all →
                          </button>
                        </div>
                        <ul className="mt-1">
                          <AnimatePresence initial={false}>
                            {activity.slice(0, 4).map((a) => (
                              <ActivityRow key={a.id} item={a} />
                            ))}
                          </AnimatePresence>
                        </ul>
                      </div>
                    </div>
                  ) : null}

                  {view === 'agents' ? (
                    <div>
                      <div className="mb-4 flex items-center justify-between">
                        <p className="text-[0.9rem] text-mist">
                          <span className="font-semibold text-snow">{activeCount} active</span> of {agents.length} agents
                        </p>
                        <p className="eyebrow text-dim">Toggle to pause or resume</p>
                      </div>
                      <ul className="space-y-2">
                        {agents.map((a) => (
                          <li key={a.id} className="panel-solid grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 p-4 sm:grid-cols-[1.4fr_0.8fr_0.7fr_1fr_auto]">
                            <div className="min-w-0">
                              <p className="truncate text-[0.95rem] font-semibold text-snow">
                                {a.name} <span className="mono ml-1 text-[0.68rem] font-normal text-dim">{a.id}</span>
                              </p>
                              <p className="truncate text-[0.78rem] text-mist">{a.role}</p>
                            </div>
                            <p className={`eyebrow order-3 flex items-center gap-2 sm:order-none ${STATUS[a.status].text}`}>
                              <span className={`size-1.5 rounded-full ${STATUS[a.status].dot}`} />
                              {STATUS[a.status].label}
                            </p>
                            <p className="mono order-4 text-[0.78rem] text-mist sm:order-none">
                              {Math.round(a.tasks * scale).toLocaleString('en-US')} <span className="text-dim">tasks</span>
                            </p>
                            <div className="order-5 col-span-2 flex items-center gap-3 sm:order-none sm:col-span-1">
                              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                                <motion.span className="block h-full rounded-full bg-gradient-to-r from-violet to-cyan" animate={{ width: `${a.load}%` }} transition={{ duration: 0.6 }} />
                              </span>
                              <span className="mono w-9 text-right text-[0.7rem] text-dim">{a.load}%</span>
                            </div>
                            <div className="order-2 sm:order-none">
                              <Switch checked={a.status !== 'paused'} onChange={(on) => toggleAgent(a.id, on)} label={`${a.name}: ${a.status === 'paused' ? 'resume' : 'pause'} agent`} />
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {view === 'workflows' ? (
                    <ul className="space-y-3">
                      {WORKFLOWS.map((wf) => {
                        const at = runs[wf.id];
                        const running = at !== undefined && at <= wf.steps.length;
                        const done = at === wf.steps.length + 1;
                        return (
                          <li key={wf.id} className="panel-solid p-4 sm:p-5">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div>
                                <p className="text-[0.98rem] font-semibold text-snow">{wf.name}</p>
                                <p className="mono mt-1 text-[0.7rem] text-dim">
                                  {wf.id} · {Math.round(wf.runs * scale).toLocaleString('en-US')} runs/day · {wf.success}% success
                                </p>
                              </div>
                              <button type="button" className="btn btn-ghost btn-sm" disabled={running} onClick={() => runWorkflow(wf.id)}>
                                {running ? 'Running…' : done ? 'Run again' : 'Run now'}
                              </button>
                            </div>
                            <ol className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                              {wf.steps.map((s, i) => {
                                const passed = at !== undefined && at > i;
                                const current = running && at === i;
                                return (
                                  <li key={s} className={`relative overflow-hidden rounded-lg px-3 py-2.5 ring-1 transition-colors duration-300 ${passed ? 'bg-mint/10 ring-mint/40' : current ? 'bg-cyan/10 ring-cyan/50' : 'bg-void/40 ring-line'}`}>
                                    <span className="mono block text-[0.6rem] text-dim">0{i + 1}</span>
                                    <span className={`block text-[0.8rem] ${passed ? 'text-mint' : current ? 'text-cyan-hi' : 'text-mist'}`}>{s}</span>
                                    {current ? <span className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-cyan" style={{ animation: 'grow 650ms linear forwards' }} /> : null}
                                  </li>
                                );
                              })}
                            </ol>
                            <p className="mono mt-3 min-h-4 text-[0.7rem] text-mint" role="status">
                              {done ? `Completed in ${wf.seconds} s · simulated run` : ''}
                            </p>
                          </li>
                        );
                      })}
                    </ul>
                  ) : null}

                  {view === 'analytics' ? (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <Segmented
                          label="Metric"
                          value={metric}
                          options={[
                            { id: 'tasks', label: 'Tasks' },
                            { id: 'success', label: 'Success' },
                            { id: 'latency', label: 'Latency' },
                          ]}
                          onChange={setMetric}
                        />
                        <Segmented
                          label="Range"
                          value={range}
                          options={[
                            { id: '7D', label: '7D' },
                            { id: '30D', label: '30D' },
                            { id: '90D', label: '90D' },
                          ]}
                          onChange={setRange}
                        />
                      </div>
                      <div className="panel-solid p-4">
                        <div className="flex items-baseline justify-between">
                          <p className="eyebrow text-mist">
                            {METRICS[metric].label} · {range}
                          </p>
                          <p className="mono text-[1.2rem] font-semibold text-snow">{METRICS[metric].format(metric === 'tasks' ? series.tasks.reduce((a, b) => a + b, 0) * scale : series[metric][series[metric].length - 1])}</p>
                        </div>
                        <div className="mt-3">
                          <AreaChart title={`${METRICS[metric].label} over ${range}`} data={metric === 'tasks' ? series.tasks.map((v) => Math.round(v * scale)) : series[metric]} labels={series.labels} format={METRICS[metric].format} color={METRICS[metric].color} />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 gap-3 xl:grid-cols-3">
                        <div className="panel-solid flex items-center gap-5 p-4">
                          <div className="size-28 shrink-0">
                            <Donut label="Work by type" centre={`${series.mix[0]}%`} segments={MIX.map((m, i) => ({ ...m, value: series.mix[i] }))} />
                          </div>
                          <ul className="space-y-1.5">
                            {MIX.map((m, i) => (
                              <li key={m.name} className="flex items-center gap-2 text-[0.78rem] text-mist">
                                <span className="size-2 rounded-sm" style={{ backgroundColor: m.color }} />
                                {m.name} <span className="mono text-dim">{series.mix[i]}%</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="panel-solid p-4 xl:col-span-2">
                          <p className="eyebrow text-mist">Tasks by team · {range}</p>
                          <div className="mt-2">
                            <BarChart title={`Tasks by team over ${range}`} data={series.teams.map((v) => Math.round(v * scale))} labels={TEAMS} format={(v) => v.toLocaleString('en-US')} />
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {view === 'activity' ? (
                    <div>
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                        <Segmented
                          label="Filter activity"
                          value={filter}
                          options={[
                            { id: 'all', label: 'All' },
                            { id: 'agent', label: 'Agents' },
                            { id: 'workflow', label: 'Workflows' },
                            { id: 'alert', label: 'Alerts' },
                          ]}
                          onChange={setFilter}
                        />
                        <p className="eyebrow flex items-center gap-2 text-dim">
                          <span className={`size-1.5 rounded-full ${live ? 'bg-mint' : 'bg-dim'}`} />
                          {live ? 'Streaming' : 'Stream paused'}
                        </p>
                      </div>
                      <div className="panel-solid px-4">
                        {shown.length ? (
                          <ul>
                            <AnimatePresence initial={false}>
                              {shown.map((a) => (
                                <ActivityRow key={a.id} item={a} />
                              ))}
                            </AnimatePresence>
                          </ul>
                        ) : (
                          <p className="py-10 text-center text-[0.86rem] text-dim">Nothing of this kind yet.</p>
                        )}
                      </div>
                    </div>
                  ) : null}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
