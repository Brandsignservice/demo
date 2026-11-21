// Upcoming and past visits, with rescheduling, cancelling and booking. All of it is simulated.
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { VISIT_ICON } from '../../components/care/Doctors';
import { Icon } from '../../components/ui/Icon';
import { Avatar, DemoNote, Dialog, EASE, Segmented } from '../../components/ui/kit';
import { HORIZON, VISIT_TYPES, doctor, face, slotsFor } from '../../data/doctors';
import type { Appointment } from '../../data/patient';
import { TODAY } from '../../lib/clock';
import { addDays, dateLong, dateShort, dayOfMonth, fromNow, monthName, monthShort, time12, weekdayIndex, weekdayShort } from '../../lib/format';
import { past, takenTimes, upcoming, useDemo } from '../../store/demo';
import { useToast } from '../../store/toast';
import { usePortal } from '../context';

const STATUS: Record<Appointment['status'], { label: string; tag: string }> = {
  confirmed: { label: 'Confirmed', tag: 'tag-mint' },
  requested: { label: 'Requested', tag: 'tag-amber' },
  completed: { label: 'Completed', tag: 'tag-plain' },
  cancelled: { label: 'Cancelled', tag: 'tag-coral' },
};

/* ------------------------------------------------------------ reschedule */
function Reschedule({ apt, onClose }: { apt: Appointment; onClose: () => void }) {
  const { state, dispatch } = useDemo();
  const toast = useToast();
  const d = doctor(apt.doctorId)!;
  const dates = useMemo(() => Array.from({ length: HORIZON + 1 }, (_, i) => addDays(TODAY, i)), []);
  // every open time except the one the visit already has
  const free = (date: string) => slotsFor(d, date, takenTimes(state, d.id, date, apt.id)).filter((t) => !(date === apt.date && t === apt.time));
  const [date, setDate] = useState(() => (dates.includes(apt.date) && free(apt.date).length ? apt.date : ''));
  const [time, setTime] = useState('');
  const [hint, setHint] = useState('');
  const slots = date ? free(date) : [];

  const confirm = () => {
    if (!date) return setHint('Choose a new date.');
    if (!time) return setHint('Choose a new time.');
    dispatch({ type: 'appointment/reschedule', id: apt.id, date, time });
    toast(`Moved to ${dateShort(date)} at ${time12(time)}`);
    onClose();
  };

  return (
    <div data-testid="reschedule">
      <div className="flex items-center gap-3 rounded-3xl bg-ice p-3">
        <Avatar src={face(d.id)} size="h-12 w-12" />
        <div className="min-w-0 text-sm">
          <p className="truncate font-semibold">{d.name}</p>
          <p className="truncate text-slate">
            Currently {dateLong(apt.date)} at {time12(apt.time)}
          </p>
        </div>
      </div>

      <p className="mb-2 mt-5 text-sm font-semibold">New date</p>
      <div role="radiogroup" aria-label="New date" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 no-scrollbar sm:-mx-8 sm:px-8">
        {dates.map((x) => {
          const n = free(x).length;
          const on = x === date;
          return (
            <button key={x} type="button" role="radio" aria-checked={on} disabled={n === 0} data-date={x} aria-label={`${dateLong(x)}, ${n === 0 ? 'no times' : `${n} times available`}`} onClick={() => { setDate(x); setTime(''); setHint(''); }} className={`flex w-[4.1rem] flex-none flex-col items-center rounded-3xl py-2.5 transition-all duration-300 disabled:opacity-40 ${on ? 'bg-deep text-white' : 'bg-ice enabled:hover:bg-frost'}`}>
              <span className={`text-xs font-semibold ${on ? 'text-white/75' : 'text-slate'}`}>{x === TODAY ? 'Today' : weekdayShort(x)}</span>
              <span className="figure text-[1.3rem] leading-tight">{dayOfMonth(x)}</span>
              <span className={`text-xs ${on ? 'text-white/75' : 'text-slate'}`}>{monthShort(x)}</span>
            </button>
          );
        })}
      </div>

      <p className="mb-2 mt-4 text-sm font-semibold">New time</p>
      <div className="min-h-[6.5rem]" aria-live="polite">
        {!date ? (
          <p className="rounded-3xl bg-ice px-5 py-6 text-center text-sm text-slate">Choose a date to see the open times.</p>
        ) : (
          <div role="radiogroup" aria-label="New time" className="flex flex-wrap gap-2">
            {slots.map((t) => (
              <button key={t} type="button" role="radio" aria-checked={time === t} data-time={t} onClick={() => { setTime(t); setHint(''); }} className="chip !min-h-11 !px-4">
                {time12(t)}
              </button>
            ))}
          </div>
        )}
      </div>

      <DemoNote className="mt-4">Demonstration availability. No clinic is contacted when you confirm.</DemoNote>
      <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
        {hint && (
          <p role="alert" className="mr-auto text-sm font-medium text-coral">
            {hint}
          </p>
        )}
        <button type="button" onClick={onClose} className="btn btn-ghost btn-sm">
          Keep current time
        </button>
        <button type="button" onClick={confirm} className="btn btn-deep">
          Confirm new time
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- calendar */
function MiniCalendar({ marked, selected, onSelect }: { marked: Record<string, number>; selected: string; onSelect: (date: string) => void }) {
  // five weeks, starting on the Monday of this week
  const start = addDays(TODAY, -((weekdayIndex(TODAY) + 6) % 7));
  const days = Array.from({ length: 35 }, (_, i) => addDays(start, i));
  const months = [...new Set(days.filter((x) => x >= TODAY).map(monthName))];
  return (
    <div>
      <p className="title text-[1.1rem]">{months.slice(0, 2).join(' – ')}</p>
      <p className="text-[0.8125rem] text-slate">The next five weeks. Choose a marked day to focus on it.</p>
      <div className="mt-4 grid grid-cols-7 gap-1 text-center" role="group" aria-label="Calendar of upcoming visits">
        {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((w) => (
          <span key={w} className="pb-1 text-xs font-semibold text-slate" aria-hidden>
            {w}
          </span>
        ))}
        {days.map((x) => {
          const n = marked[x] ?? 0;
          const on = x === selected;
          const base = 'nums relative mx-auto grid aspect-square w-full max-w-11 place-items-center rounded-full text-sm';
          if (!n) {
            return (
              <span key={x} className={`${base} ${x < TODAY ? 'text-slate' : x === TODAY ? 'font-bold text-deep ring-2 ring-mint' : 'font-medium text-ink'}`} aria-label={x === TODAY ? `${dateLong(x)}, today` : undefined}>
                {dayOfMonth(x)}
              </span>
            );
          }
          return (
            <button key={x} type="button" onClick={() => onSelect(on ? '' : x)} aria-pressed={on} data-day={x} aria-label={`${dateLong(x)}, ${n} ${n === 1 ? 'visit' : 'visits'}`} className={`${base} font-bold transition-colors duration-300 ${on ? 'bg-deep text-white' : 'bg-mint text-deep hover:bg-[#a6ecd5]'} ${x === TODAY ? 'ring-2 ring-teal ring-offset-2' : ''}`}>
              {dayOfMonth(x)}
            </button>
          );
        })}
      </div>
      <p className="mt-4 flex items-center gap-4 text-xs text-slate">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-mint" /> Visit
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full ring-2 ring-mint" /> Today
        </span>
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ page */
export function Appointments() {
  const { state, dispatch } = useDemo();
  const { book, open, take } = usePortal();
  const toast = useToast();
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const [day, setDay] = useState('');
  const [moving, setMoving] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState<string | null>(null);

  const coming = upcoming(state);
  const earlier = past(state);
  const marked = useMemo(() => coming.reduce<Record<string, number>>((m, a) => ({ ...m, [a.date]: (m[a.date] ?? 0) + 1 }), {}), [coming]);
  const list = tab === 'upcoming' ? coming.filter((a) => !day || a.date === day) : earlier;
  const movingApt = state.appointments.find((a) => a.id === moving);
  const cancelApt = state.appointments.find((a) => a.id === cancelling);

  // arriving from "Reschedule" on the overview opens the dialog straight away
  useEffect(() => {
    const id = take('reschedule');
    if (id) setMoving(id);
  }, [take]);
  // a newly requested visit brings the upcoming list back into view
  const known = useRef(coming.length);
  useEffect(() => {
    if (coming.length > known.current) {
      setTab('upcoming');
      setDay('');
    }
    known.current = coming.length;
  }, [coming.length]);
  // a focused day that no longer has a visit stops filtering
  useEffect(() => {
    if (day && !marked[day]) setDay('');
  }, [day, marked]);

  return (
    <div className="grid grid-cols-1 gap-4 md:gap-5 xl:grid-cols-12">
      <section aria-label="Appointments" className="xl:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Segmented
            label="Which visits"
            tone="white"
            value={tab}
            onChange={setTab}
            options={[
              { value: 'upcoming', label: `Upcoming · ${coming.length}` },
              { value: 'past', label: `Past · ${earlier.length}` },
            ]}
          />
          <button type="button" onClick={() => book()} className="btn btn-deep btn-sm">
            <Icon name="plus" className="h-4 w-4" strokeWidth={2.2} /> Book a new visit
          </button>
        </div>

        {tab === 'upcoming' && day && (
          <p className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="tag tag-deep">{dateLong(day)}</span>
            <button type="button" onClick={() => setDay('')} className="inline-flex min-h-9 items-center gap-1 rounded-full px-2 font-semibold text-teal hover:underline">
              Show all upcoming visits
            </button>
          </p>
        )}

        {list.length === 0 ? (
          <div className="card mt-4 px-6 py-12 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-mint-soft text-deep">
              <Icon name="calendar" className="h-6 w-6" />
            </span>
            <p className="title mt-4 text-[1.3rem]">{tab === 'upcoming' ? 'No upcoming visits.' : 'No past visits yet.'}</p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-slate">{tab === 'upcoming' ? 'Request a visit with any of the sample specialists and it will appear here.' : 'Completed and cancelled visits will be listed here.'}</p>
            {tab === 'upcoming' && (
              <button type="button" onClick={() => book()} className="btn btn-deep mt-5">
                Book a visit <Icon name="arrowRight" className="go h-4 w-4" />
              </button>
            )}
          </div>
        ) : (
          <ul className="mt-4 grid grid-cols-1 gap-3" data-testid="appointments" data-tab={tab}>
            <AnimatePresence initial={false} mode="popLayout">
              {list.map((a) => {
                const d = doctor(a.doctorId)!;
                const live = tab === 'upcoming';
                return (
                  <motion.li key={a.id} layout initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.35, ease: EASE }} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center md:p-5" data-testid="appointment" data-id={a.id} data-status={a.status} data-date={a.date} data-time={a.time}>
                    <div className="flex items-center gap-4 sm:contents">
                      <div className={`grid w-[4.5rem] flex-none place-items-center rounded-3xl py-2.5 text-center ${live ? 'bg-mint-soft text-deep' : 'bg-ice text-slate'}`}>
                        <span className="text-xs font-semibold">{weekdayShort(a.date)}</span>
                        <span className="figure text-[1.6rem] leading-none">{dayOfMonth(a.date)}</span>
                        <span className="text-xs">{monthShort(a.date)}</span>
                      </div>
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <Avatar src={face(d.id)} alt="" size="h-12 w-12" />
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{d.name}</p>
                          <p className="truncate text-sm text-slate">
                            {d.specialty} · {a.reason}
                          </p>
                          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem] text-slate">
                            <span className="flex items-center gap-1">
                              <Icon name="clock" className="h-3.5 w-3.5" /> {time12(a.time)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Icon name={VISIT_ICON[a.type]} className="h-3.5 w-3.5" /> {VISIT_TYPES[a.type].label}
                            </span>
                            <span>{fromNow(a.date)}</span>
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 sm:flex-none sm:flex-col sm:items-end">
                      <span className={`tag ${STATUS[a.status].tag}`}>{STATUS[a.status].label}</span>
                      <div className="ml-auto flex gap-2 sm:ml-0">
                        {live ? (
                          <>
                            <button type="button" onClick={() => setMoving(a.id)} className="btn btn-soft btn-sm">
                              Reschedule
                            </button>
                            <button type="button" onClick={() => setCancelling(a.id)} className="btn btn-ghost btn-sm text-slate" aria-label={`Cancel the visit with ${d.name}`}>
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            {a.recordId && (
                              <button type="button" onClick={() => open({ kind: 'record', id: a.recordId! })} className="btn btn-soft btn-sm">
                                View summary
                              </button>
                            )}
                            <button type="button" onClick={() => book({ doctorId: d.id })} className="btn btn-ghost btn-sm">
                              Book again
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </section>

      <aside className="grid grid-cols-1 content-start gap-4 md:gap-5 xl:col-span-4" aria-label="Calendar and tips">
        <div className="card p-5 md:p-6">
          <MiniCalendar
            marked={marked}
            selected={day}
            onSelect={(x) => {
              setDay(x);
              setTab('upcoming');
            }}
          />
        </div>
        <div className="leaf-r bg-sky-soft p-5 md:p-6">
          <p className="title text-[1.1rem] text-deep">Before a video visit</p>
          <ul className="mt-3 grid grid-cols-1 gap-2.5 text-sm text-deep/85">
            {['Find a quiet, well-lit spot', 'Keep your questions close by', 'Join a few minutes early'].map((t) => (
              <li key={t} className="flex items-start gap-2.5">
                <span className="mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full bg-white text-teal">
                  <Icon name="check" className="h-3 w-3" strokeWidth={2.8} />
                </span>
                {t}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-deep/80">General suggestions for the demo. Video calls are not part of this concept.</p>
        </div>
      </aside>

      <Dialog open={!!movingApt} onClose={() => setMoving(null)} title="Reschedule visit" width="sm:max-w-xl">
        {movingApt && <Reschedule key={movingApt.id} apt={movingApt} onClose={() => setMoving(null)} />}
      </Dialog>

      <Dialog open={!!cancelApt} onClose={() => setCancelling(null)} title="Cancel this visit?" width="sm:max-w-md">
        {cancelApt && (
          <div data-testid="cancel-confirm">
            <p className="leading-relaxed text-slate">
              Your visit with <span className="font-semibold text-ink">{doctor(cancelApt.doctorId)?.name}</span> on {dateLong(cancelApt.date)} at {time12(cancelApt.time)} will move to your past visits as cancelled. This is a simulation, so nobody is notified.
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button type="button" onClick={() => setCancelling(null)} className="btn btn-ghost btn-sm">
                Keep the visit
              </button>
              <button
                type="button"
                onClick={() => {
                  dispatch({ type: 'appointment/cancel', id: cancelApt.id });
                  toast('Visit cancelled', 'info');
                  setCancelling(null);
                }}
                className="btn btn-danger"
              >
                Cancel visit
              </button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
