// The welcome screen: the day's essentials, the next visit, today's reminders and what is new.
import { motion } from 'framer-motion';
import { VISIT_ICON } from '../../components/care/Doctors';
import { GoalList, GoalRing } from '../../components/care/Goals';
import { DoseRing, MedChecklist } from '../../components/care/Meds';
import { ActivityChart, Sparkline, StageBar } from '../../components/charts/charts';
import { Icon, type IconName } from '../../components/ui/Icon';
import { Avatar, EASE } from '../../components/ui/kit';
import { VISIT_TYPES, doctor, face } from '../../data/doctors';
import { GOALS, average, dayMetrics, series, sleepTotal } from '../../data/health';
import { LABS, RECORDS, inRange, type RecordCategory } from '../../data/patient';
import { TODAY } from '../../lib/clock';
import { dateFriendly, dateFull, dateInSentence, dateLong, duration, fromNow, number, time12, timeAgo, weekday } from '../../lib/format';
import { todayProgress, todayWellness, upcoming, useDemo } from '../../store/demo';
import { usePortal } from '../context';
import { NOTICE_ICON } from '../Notifications';

export const RECORD_ICON: Record<RecordCategory, IconName> = { 'Visit summary': 'file', Prescription: 'pill', Immunisation: 'syringe', Imaging: 'image', Document: 'file' };

function Vital({ icon, tint, label, value, unit, foot, children, onClick, delay }: { icon: IconName; tint: string; label: string; value: string; unit?: string; foot: string; children: React.ReactNode; onClick: () => void; delay: number }) {
  return (
    <motion.button type="button" onClick={onClick} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE, delay }} className="card group flex flex-col p-4 text-left transition-shadow duration-300 hover:shadow-[var(--shadow-lift)] md:p-5" data-testid="vital">
      <span className="flex w-full flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-2.5">
        <span className={`grid h-10 w-10 flex-none place-items-center rounded-2xl ${tint}`}>
          <Icon name={icon} className="h-5 w-5" />
        </span>
        <span className="min-w-0 flex-1 text-sm font-semibold leading-snug text-slate">{label}</span>
        <Icon name="arrowUpRight" className="h-4 w-4 flex-none text-slate opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 max-sm:hidden" />
      </span>
      <span className="figure mt-3 block text-[clamp(1.6rem,3vw,2.1rem)] leading-none">
        {value}
        {unit && <span className="text-sm font-semibold text-slate"> {unit}</span>}
      </span>
      <span className="mt-3 block min-h-9">{children}</span>
      <span className="mt-2 block text-xs text-slate">{foot}</span>
    </motion.button>
  );
}

function CardHead({ title, text, action, onAction, children }: { title: string; text?: string; action?: string; onAction?: () => void; children?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="title text-[1.25rem]">{title}</h2>
        {text && <p className="text-[0.8125rem] text-slate">{text}</p>}
      </div>
      {children}
      {action && (
        <button type="button" onClick={onAction} className="-mr-2 inline-flex min-h-10 flex-none items-center gap-1 rounded-full px-3 text-sm font-semibold text-teal transition-colors hover:bg-ice">
          {action} <Icon name="chevronRight" className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export function Overview() {
  const { state, dispatch } = useDemo();
  const { go, book, open, mask, hidden } = usePortal();
  const today = dayMetrics(TODAY);
  const week = series(7);
  const progress = todayProgress(state);
  const index = todayWellness(state);
  const visits = upcoming(state);
  const next = visits[0];
  const d = next ? doctor(next.doctorId) : undefined;
  const unreadNotices = state.notices.slice(0, 3);
  const best = week.reduce((a, b) => (b.steps > a.steps ? b : a));

  return (
    <div className="grid grid-cols-1 gap-4 md:gap-5">
      {/* health overview */}
      <section aria-label="Health overview" className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        <Vital icon="spark" tint="bg-mint-soft text-deep" label="Wellness index" value={mask(index)} unit="of 100" foot="A demo index, not a clinical score" onClick={() => go('health')} delay={0}>
          <span className="block h-2 overflow-hidden rounded-full bg-frost">
            <motion.span className="block h-full rounded-full bg-lagoon" initial={false} animate={{ width: hidden ? '0%' : `${index}%` }} transition={{ duration: 0.7, ease: EASE }} />
          </span>
        </Vital>
        <Vital icon="heart" tint="bg-coral-soft text-[#a23b30]" label="Resting heart rate" value={mask(today.restingHr)} unit="bpm" foot="Sample, last 7 days" onClick={() => go('health')} delay={0.06}>
          <Sparkline values={week.map((x) => x.restingHr)} className={`h-9 w-full ${hidden ? 'veil' : ''}`} color="#cf5244" />
        </Vital>
        <Vital icon="moon" tint="bg-sky-soft text-[#134b6b]" label="Sleep last night" value={hidden ? '•••' : duration(sleepTotal(today.sleep))} foot={`Goal ${duration(GOALS.sleep.target)}`} onClick={() => go('health')} delay={0.12}>
          <span className={`block pt-2.5 ${hidden ? 'veil' : ''}`}>
            <StageBar sleep={today.sleep} />
          </span>
        </Vital>
        <Vital icon="steps" tint="bg-mint-soft text-deep" label="Steps today" value={hidden ? '•••' : number(progress.steps.value)} foot={`Goal ${number(GOALS.steps.target)}`} onClick={() => go('health')} delay={0.18}>
          <span className="block h-2 overflow-hidden rounded-full bg-frost">
            <motion.span className="block h-full rounded-full bg-teal" initial={false} animate={{ width: hidden ? '0%' : `${progress.steps.share * 100}%` }} transition={{ duration: 0.7, ease: EASE }} />
          </span>
        </Vital>
      </section>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 xl:grid-cols-12">
        {/* upcoming appointments */}
        <section aria-label="Upcoming appointments" className="on-deep leaf relative isolate flex flex-col overflow-clip bg-deep p-5 text-white md:p-7 xl:col-span-7" data-testid="next-visit">
          <span className="wash-mint pointer-events-none absolute -right-24 -top-24 -z-10 h-72 w-72 opacity-40" aria-hidden />
          <span className="wash-sky pointer-events-none absolute -bottom-32 left-1/4 -z-10 h-72 w-72 opacity-25" aria-hidden />
          <div className="flex items-center justify-between gap-3">
            <h2 className="eyebrow text-mint">Next appointment</h2>
            <button type="button" onClick={() => go('appointments')} className="-mr-2 inline-flex min-h-10 items-center gap-1 rounded-full px-3 text-sm font-semibold text-white/85 transition-colors hover:bg-white/10">
              All visits <Icon name="chevronRight" className="h-4 w-4" />
            </button>
          </div>
          {d && next ? (
            <>
              <div className="mt-4 flex items-center gap-4">
                <Avatar src={face(d.id)} alt={`${d.name} (fictional)`} size="h-16 w-16 md:h-20 md:w-20" ring />
                <div className="min-w-0">
                  <p className="title truncate text-[clamp(1.4rem,2.6vw,1.8rem)]">{d.name}</p>
                  <p className="truncate text-sm text-white/75">
                    {d.specialty} · {next.reason}
                  </p>
                </div>
              </div>
              <dl className="mt-5 grid grid-cols-3 gap-2 text-sm">
                {(
                  [
                    ['calendar', 'Date', dateFriendly(next.date)],
                    ['clock', 'Time', time12(next.time)],
                    [VISIT_ICON[next.type], 'Type', VISIT_TYPES[next.type].short],
                  ] as const
                ).map(([icon, k, v]) => (
                  <div key={k} className="rounded-2xl bg-white/10 p-3">
                    <dt className="flex items-center gap-1.5 text-xs text-white/70">
                      <Icon name={icon} className="h-3.5 w-3.5" /> {k}
                    </dt>
                    <dd className="mt-1 truncate font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mb-6 mt-5 flex flex-wrap items-center gap-2.5">
                <button type="button" onClick={() => open({ kind: 'reschedule', id: next.id })} className="btn btn-mint btn-sm">
                  Reschedule
                </button>
                <button type="button" onClick={() => book()} className="btn btn-glass btn-sm">
                  Book another visit
                </button>
                <span className="ml-auto text-sm text-white/75">
                  {next.status === 'requested' ? 'Requested' : 'Confirmed'} · {fromNow(next.date)}
                </span>
              </div>
              {visits[1] && (
                <p className="mt-auto flex items-center gap-2 border-t border-white/15 pt-4 text-sm text-white/80">
                  <Icon name="calendar" className="h-4 w-4 flex-none text-mint" />
                  <span className="truncate">
                    Then: {doctor(visits[1].doctorId)?.name}, {dateLong(visits[1].date)} at {time12(visits[1].time)}
                  </span>
                </p>
              )}
            </>
          ) : (
            <div className="mt-6">
              <p className="title text-[1.5rem]">Nothing on the calendar.</p>
              <p className="mt-1 max-w-sm text-sm text-white/75">Request a visit and it will appear here. It is a simulation, so no clinic is contacted.</p>
              <button type="button" onClick={() => book()} className="btn btn-mint mt-5">
                Book a visit <Icon name="arrowRight" className="go h-4 w-4" />
              </button>
            </div>
          )}
        </section>

        {/* medication reminders */}
        <section aria-label="Medication reminders" className="card p-5 md:p-6 xl:col-span-5">
          <CardHead title="Today’s reminders" text="Tick each one as you take it">
            <DoseRing size={60} />
          </CardHead>
          <div className="mt-4">
            <MedChecklist compact />
          </div>
          <button type="button" onClick={() => go('medications')} className="btn btn-ghost btn-sm mt-3 -ml-2">
            Manage reminders <Icon name="arrowRight" className="go h-4 w-4" />
          </button>
        </section>

        {/* activity */}
        <section aria-label="Health activity" className="card flex flex-col p-5 md:p-6 xl:col-span-7">
          <CardHead title="This week’s activity" text="Steps each day, sample data" action="Health activity" onAction={() => go('health')} />
          <div className={`mt-3 ${hidden ? 'veil' : ''}`} aria-hidden={hidden || undefined}>
            <ActivityChart period={7} height={230} />
          </div>
          <dl className="mt-auto grid grid-cols-3 gap-2.5 pt-5 text-center">
            {[
              { k: 'steps a day', v: mask(number(average(week.map((x) => x.steps)))) },
              { k: `best day, ${weekday(best.date)}`, v: mask(number(best.steps)) },
              { k: 'active minutes', v: mask(week.reduce((n, x) => n + x.activeMin, 0)) },
            ].map((x) => (
              <div key={x.k} className="rounded-2xl bg-ice px-2 py-3">
                <dd className="figure text-xl leading-none">{x.v}</dd>
                <dt className="mt-1 text-xs text-slate">{x.k}</dt>
              </div>
            ))}
          </dl>
        </section>

        {/* goals */}
        <section aria-label="Today’s goals" className="card p-5 md:p-6 xl:col-span-5">
          <CardHead title="Today’s goals" text="Press + to log progress">
            <GoalRing size={60} />
          </CardHead>
          <div className="mt-4">
            <GoalList compact />
          </div>
        </section>

        {/* lab reports */}
        <section aria-label="Recent lab reports" className="card p-5 md:p-6 xl:col-span-4">
          <CardHead title="Lab reports" action="All" onAction={() => go('labs')} />
          <ul className="mt-3 grid grid-cols-1 gap-2">
            {LABS.slice(0, 3).map((l) => {
              const fresh = !l.pending && !state.reviewedLabs.includes(l.id);
              const within = l.markers.filter(inRange).length;
              return (
                <li key={l.id}>
                  <button type="button" onClick={() => open({ kind: 'lab', id: l.id })} className="flex w-full items-center gap-3 rounded-2xl bg-ice p-3 text-left transition-colors hover:bg-frost">
                    <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-white text-teal">
                      <Icon name="flask" className="h-[1.125rem] w-[1.125rem]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{l.title}</span>
                      <span className="block truncate text-xs text-slate">{l.pending ? `Expected ${dateInSentence(l.date)}` : hidden ? dateFull(l.date) : `${within} of ${l.markers.length} within sample range`}</span>
                    </span>
                    <span className={`tag ${l.pending ? 'tag-amber' : fresh ? 'tag-sky' : 'tag-plain'}`}>{l.pending ? 'Pending' : fresh ? 'New' : 'Reviewed'}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {/* records */}
        <section aria-label="Recent medical records" className="card p-5 md:p-6 xl:col-span-4">
          <CardHead title="Medical records" action="All" onAction={() => go('records')} />
          <ul className="mt-3 grid grid-cols-1 gap-2">
            {RECORDS.slice(0, 3).map((r) => (
              <li key={r.id}>
                <button type="button" onClick={() => open({ kind: 'record', id: r.id })} className="flex w-full items-center gap-3 rounded-2xl bg-ice p-3 text-left transition-colors hover:bg-frost">
                  <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-white text-teal">
                    <Icon name={RECORD_ICON[r.category]} className="h-[1.125rem] w-[1.125rem]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{r.title}</span>
                    <span className="block truncate text-xs text-slate">
                      {r.category} · {dateFull(r.date)}
                    </span>
                  </span>
                  {!state.viewedRecords.includes(r.id) && <span className="tag tag-mint">New</span>}
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* latest updates */}
        <section aria-label="Latest updates" className="card p-5 md:col-span-2 md:p-6 xl:col-span-4">
          <CardHead title="Latest updates" text={unreadNotices.length ? undefined : 'Nothing new right now'} />
          <ul className="mt-3 grid grid-cols-1 gap-2">
            {unreadNotices.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => {
                    dispatch({ type: 'notice/read', id: n.id });
                    if (n.to && n.to !== 'overview') go(n.to);
                  }}
                  className="flex w-full items-center gap-3 rounded-2xl bg-ice p-3 text-left transition-colors hover:bg-frost"
                >
                  <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-white text-teal">
                    <Icon name={NOTICE_ICON[n.kind]} className="h-[1.125rem] w-[1.125rem]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 text-sm font-semibold">
                      {!n.read && <span className="h-2 w-2 flex-none rounded-full bg-coral" aria-label="Unread" />}
                      <span className="truncate">{n.title}</span>
                    </span>
                    <span className="block truncate text-xs text-slate">{timeAgo(n.at)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
