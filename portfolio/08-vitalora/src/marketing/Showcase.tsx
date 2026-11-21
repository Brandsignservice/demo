// Section E: a live preview of the patient portal, and section F: the health analytics.
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AnalyticsBoard } from '../components/charts/AnalyticsBoard';
import { Sparkline, StageBar } from '../components/charts/charts';
import { GoalRing } from '../components/care/Goals';
import { DoseRing, MedChecklist } from '../components/care/Meds';
import { Icon, type IconName } from '../components/ui/Icon';
import { Avatar, EASE } from '../components/ui/kit';
import { Mark } from '../components/ui/Logo';
import { VISIT_TYPES, doctor, face } from '../data/doctors';
import { dayMetrics, series, sleepTotal } from '../data/health';
import { LABS, RECORDS } from '../data/patient';
import { TODAY, greeting } from '../lib/clock';
import { dateFriendly, dateFull, duration, number, time12 } from '../lib/format';
import { Link } from '../lib/router';
import { newLabs, todayProgress, upcoming, useDemo } from '../store/demo';
import { Reveal, SectionHead } from './parts';

type View = 'overview' | 'visits' | 'meds' | 'records';
const VIEWS: { id: View; label: string; icon: IconName; text: string }[] = [
  { id: 'overview', label: 'Health overview', icon: 'grid', text: 'A personal welcome with the day’s essentials at a glance.' },
  { id: 'visits', label: 'Upcoming appointments', icon: 'calendar', text: 'Every visit in one list. Request one above and it appears here.' },
  { id: 'meds', label: 'Medication reminders', icon: 'pill', text: 'A simple checklist for the day. Tick a dose and watch the ring close.' },
  { id: 'records', label: 'Records and reports', icon: 'folder', text: 'Summaries, documents and lab reports, kept in order.' },
];

function Overview() {
  const { state } = useDemo();
  const today = dayMetrics(TODAY);
  const week = series(7);
  const steps = todayProgress(state).steps.value;
  const next = upcoming(state)[0];
  const d = next ? doctor(next.doctorId) : undefined;
  const lab = newLabs(state)[0] ?? LABS.find((l) => !l.pending);
  return (
    <div className="grid grid-cols-1 gap-3">
      <div>
        <p className="title text-[1.35rem]">
          {greeting()}, {state.profile.preferred}.
        </p>
        <p className="text-[0.8125rem] text-slate">Here is your day so far. Sample data.</p>
      </div>
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl bg-ice p-3">
          <p className="text-xs text-slate">Resting heart</p>
          <p className="figure text-xl">
            {today.restingHr} <span className="text-xs font-semibold text-slate">bpm</span>
          </p>
          <Sparkline values={week.map((x) => x.restingHr)} className="mt-1 h-7 w-full" color="#cf5244" />
        </div>
        <div className="rounded-2xl bg-ice p-3">
          <p className="text-xs text-slate">Sleep</p>
          <p className="figure text-xl">{duration(sleepTotal(today.sleep))}</p>
          <div className="mt-3">
            <StageBar sleep={today.sleep} className="h-2" />
          </div>
        </div>
        <div className="rounded-2xl bg-ice p-3">
          <p className="text-xs text-slate">Steps</p>
          <p className="figure text-xl">{number(steps)}</p>
          <Sparkline values={week.map((x) => x.steps)} className="mt-1 h-7 w-full" color="#17958f" />
        </div>
      </div>
      {d && next && (
        <div className="on-deep flex items-center gap-3 rounded-2xl bg-deep p-3 text-white">
          <Avatar src={face(d.id)} size="h-11 w-11" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{d.name}</p>
            <p className="truncate text-xs text-white/70">
              {VISIT_TYPES[next.type].short} · {dateFriendly(next.date)}, {time12(next.time)}
            </p>
          </div>
          <span className="tag bg-mint text-deep">Next visit</span>
        </div>
      )}
      <div className="grid grid-cols-1 gap-2.5 xs:grid-cols-2">
        <div className="flex items-center gap-3 rounded-2xl bg-ice p-3">
          <GoalRing size={54} />
          <p className="min-w-0 text-sm leading-snug">
            <span className="font-semibold">Today’s goals</span>
            <span className="block text-xs text-slate">Everyday habits</span>
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-ice p-3">
          <DoseRing size={54} />
          <p className="min-w-0 text-sm leading-snug">
            <span className="font-semibold">Reminders</span>
            <span className="block text-xs text-slate">Taken today</span>
          </p>
        </div>
      </div>
      {lab && (
        <div className="flex items-center gap-3 rounded-2xl bg-ice p-3">
          <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-white text-teal">
            <Icon name="flask" className="h-[1.125rem] w-[1.125rem]" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{lab.title}</p>
            <p className="truncate text-xs text-slate">Sample lab report · {dateFull(lab.date)}</p>
          </div>
          <span className="tag tag-sky">Ready</span>
        </div>
      )}
    </div>
  );
}

function Visits() {
  const { state } = useDemo();
  const list = upcoming(state);
  return (
    <div>
      <p className="title text-[1.35rem]">Upcoming appointments</p>
      <p className="text-[0.8125rem] text-slate">{list.length === 0 ? 'Nothing booked yet.' : `${list.length} on the calendar. Sample data.`}</p>
      {list.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-ice px-4 py-8 text-center text-sm text-slate">Request a visit in the booking section above and it will show up here.</p>
      ) : (
        <ul className="mt-4 grid grid-cols-1 gap-2.5" data-testid="preview-visits">
          {list.slice(0, 4).map((a) => {
            const d = doctor(a.doctorId)!;
            return (
              <li key={a.id} className="flex items-center gap-3 rounded-2xl bg-ice p-3">
                <Avatar src={face(d.id)} size="h-11 w-11" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{d.name}</p>
                  <p className="truncate text-xs text-slate">
                    {dateFriendly(a.date)}, {time12(a.time)} · {VISIT_TYPES[a.type].short}
                  </p>
                </div>
                <span className={`tag ${a.status === 'requested' ? 'tag-amber' : 'tag-mint'}`}>{a.status === 'requested' ? 'Requested' : 'Confirmed'}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Meds() {
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="title text-[1.35rem]">Today’s reminders</p>
          <p className="text-[0.8125rem] text-slate">Tick each one as you go.</p>
        </div>
        <DoseRing size={62} />
      </div>
      <div className="mt-4">
        <MedChecklist compact />
      </div>
    </div>
  );
}

function Records() {
  const { state } = useDemo();
  const icon: Record<string, IconName> = { 'Visit summary': 'file', Prescription: 'pill', Immunisation: 'syringe', Imaging: 'image', Document: 'file' };
  return (
    <div>
      <p className="title text-[1.35rem]">Medical records</p>
      <p className="text-[0.8125rem] text-slate">{RECORDS.length} sample documents, newest first.</p>
      <ul className="mt-4 grid grid-cols-1 gap-2">
        {RECORDS.slice(0, 5).map((r) => (
          <li key={r.id} className="flex items-center gap-3 rounded-2xl bg-ice p-3">
            <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-white text-teal">
              <Icon name={icon[r.category]} className="h-[1.125rem] w-[1.125rem]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{r.title}</p>
              <p className="truncate text-xs text-slate">
                {r.category} · {dateFull(r.date)}
              </p>
            </div>
            {!state.viewedRecords.includes(r.id) && <span className="tag tag-mint">New</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PortalShowcase() {
  const [view, setView] = useState<View>('overview');
  return (
    <section id="portal" className="relative isolate overflow-clip bg-white py-[clamp(4.5rem,9vw,8rem)]" aria-labelledby="portal-title">
      <div className="wrap grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <SectionHead id="portal-title" eyebrow="Patient dashboard" lines={['Your whole health story,', 'in one calm place.']} accent={1}>
            <p>The patient portal gathers visits, records, lab reports, reminders and progress. The preview beside this text is live: it runs on the same sample patient as the full portal.</p>
          </SectionHead>
          <Reveal className="mt-7" delay={0.1}>
            <div role="tablist" aria-label="Portal preview" aria-orientation="vertical" className="grid grid-cols-1 gap-2">
              {VIEWS.map((v) => {
                const on = v.id === view;
                return (
                  <button key={v.id} type="button" role="tab" id={`pv-tab-${v.id}`} aria-selected={on} aria-controls="pv-panel" tabIndex={on ? 0 : -1} onClick={() => setView(v.id)} onKeyDown={(e) => { const i = VIEWS.findIndex((x) => x.id === view); if (e.key === 'ArrowDown') { e.preventDefault(); const n = VIEWS[(i + 1) % VIEWS.length]; setView(n.id); document.getElementById(`pv-tab-${n.id}`)?.focus(); } if (e.key === 'ArrowUp') { e.preventDefault(); const n = VIEWS[(i + VIEWS.length - 1) % VIEWS.length]; setView(n.id); document.getElementById(`pv-tab-${n.id}`)?.focus(); } }} className={`flex items-start gap-3.5 rounded-3xl p-3.5 text-left transition-colors duration-300 ${on ? 'bg-ice' : 'hover:bg-ice/60'}`}>
                    <span className={`grid h-11 w-11 flex-none place-items-center rounded-2xl transition-colors duration-300 ${on ? 'bg-deep text-mint' : 'bg-mint-soft text-teal'}`}>
                      <Icon name={v.icon} />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold">{v.label}</span>
                      <span className={`block overflow-hidden text-sm leading-relaxed text-slate transition-all duration-400 ${on ? 'max-h-20 opacity-100' : 'max-h-0 opacity-0'}`}>{v.text}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <Link to="/portal" className="btn btn-deep mt-7">
              Open the patient portal <Icon name="arrowRight" className="go h-4 w-4" />
            </Link>
          </Reveal>
        </div>

        <Reveal className="lg:col-span-7" delay={0.15} y={36}>
          <div className="relative mx-auto max-w-[36rem] lg:ml-auto lg:mr-0">
            <div className="wash-mint pointer-events-none absolute -inset-10 -z-10" aria-hidden />
            <div className="overflow-hidden rounded-[2.25rem] bg-white shadow-[var(--shadow-lift)] ring-1 ring-line">
              <div className="flex items-center gap-3 border-b border-line bg-ice px-4 py-3">
                <Mark className="h-8 w-8" />
                <span className="whitespace-nowrap text-sm font-semibold">Patient portal</span>
                <span className="tag tag-mint ml-auto">
                  Live<span className="max-xs:hidden"> preview</span> · sample data
                </span>
              </div>
              <div id="pv-panel" role="tabpanel" aria-labelledby={`pv-tab-${view}`} className="min-h-[27.5rem] p-4 sm:p-5">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={view} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease: EASE }}>
                    {view === 'overview' && <Overview />}
                    {view === 'visits' && <Visits />}
                    {view === 'meds' && <Meds />}
                    {view === 'records' && <Records />}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Analytics() {
  return (
    <section id="analytics" className="relative isolate overflow-clip bg-ice py-[clamp(4.5rem,9vw,8rem)]" aria-labelledby="analytics-title">
      <div className="wash-mint pointer-events-none absolute -right-[10%] -top-[6%] -z-10 h-[40%] w-[46%]" aria-hidden />
      <div className="wrap">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <SectionHead id="analytics-title" eyebrow="Health analytics" lines={['See the patterns', 'behind your days.']} accent={1} />
          </div>
          <Reveal className="lg:col-span-4" delay={0.1}>
            <p className="text-[1.0625rem] leading-relaxed text-slate">Activity, sleep, heart rate and everyday goals, drawn clearly enough to read at a glance. Switch the time period, hover a chart, or log a goal and watch it all respond.</p>
          </Reveal>
        </div>
        <Reveal className="mt-[clamp(2rem,4vw,3rem)]" delay={0.1} y={30}>
          <AnalyticsBoard />
        </Reveal>
      </div>
    </section>
  );
}

