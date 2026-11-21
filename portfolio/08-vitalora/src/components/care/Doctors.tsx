// The specialist card and the profile dialog, shared by the website and the portal.
import { useMemo } from 'react';
import { VISIT_TYPES, availabilityLabel, doctor, face, nextAvailable, slotsFor, tall, type Doctor, type VisitType } from '../../data/doctors';
import { TODAY } from '../../lib/clock';
import { addDays, dateFriendly, time12 } from '../../lib/format';
import { takenTimes, useDemo } from '../../store/demo';
import { Icon, type IconName } from '../ui/Icon';
import { DemoNote, Dialog } from '../ui/kit';
import { Picture } from '../ui/Picture';

export const VISIT_ICON: Record<VisitType, IconName> = { video: 'video', clinic: 'clinic', phone: 'phone' };

/** When a doctor can next be seen, taking this browser's own requests into account. */
export function useNext(d: Doctor) {
  const { state } = useDemo();
  return useMemo(() => nextAvailable(d, (date) => takenTimes(state, d.id, date)), [d, state]);
}

export function AvailabilityTag({ d }: { d: Doctor }) {
  const next = useNext(d);
  const soon = next && next.ahead <= 1;
  return (
    <span className={`tag ${!next ? 'tag-plain' : soon ? 'tag-mint' : 'tag-sky'}`}>
      {soon && <span className="h-1.5 w-1.5 rounded-full bg-lagoon" />}
      {availabilityLabel(next)}
    </span>
  );
}

export function DoctorCard({ d, onProfile, onBook }: { d: Doctor; onProfile: (id: string) => void; onBook: (id: string) => void }) {
  return (
    <article className="group card relative flex h-full flex-col overflow-hidden p-2.5 transition-shadow duration-500 hover:shadow-[var(--shadow-lift)]" data-testid="doctor-card" data-doctor={d.id}>
      <div className="relative aspect-[5/4] overflow-hidden rounded-[1.35rem] bg-frost">
        <Picture src={face(d.id)} alt={`Portrait of ${d.name} (AI-generated, fictional)`} sizes="(min-width: 1024px) 300px, (min-width: 640px) 45vw, 92vw" className="h-full w-full object-cover object-[50%_30%] transition-transform duration-[1.2s] ease-[var(--ease-calm)] group-hover:scale-[1.05]" />
        <span className="absolute left-2.5 top-2.5">
          <AvailabilityTag d={d} />
        </span>
      </div>
      <div className="flex flex-1 flex-col px-2.5 pb-2.5 pt-4">
        <p className="eyebrow text-teal">{d.specialty}</p>
        <h3 className="title mt-1 text-[1.3rem]">{d.name}</h3>
        <p className="mt-1 text-sm text-slate">{d.years} years of experience</p>
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Ways to meet">
          {d.visitTypes.map((v) => (
            <li key={v} className="tag tag-plain">
              <Icon name={VISIT_ICON[v]} className="h-3.5 w-3.5" /> {VISIT_TYPES[v].short}
            </li>
          ))}
        </ul>
        <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
          <button type="button" onClick={() => onProfile(d.id)} className="btn btn-soft btn-sm" aria-label={`View the profile of ${d.name}`}>
            View profile
          </button>
          <button type="button" onClick={() => onBook(d.id)} className="btn btn-deep btn-sm" aria-label={`Book a visit with ${d.name}`}>
            Book
          </button>
        </div>
      </div>
    </article>
  );
}

function ProfileBody({ d, onBook }: { d: Doctor; onBook: (id: string, date?: string, time?: string) => void }) {
  const { state } = useDemo();
  // the next three days that have room, with their first few times
  const days = useMemo(() => {
    const out: { date: string; slots: string[] }[] = [];
    for (let i = 0; i <= 14 && out.length < 3; i++) {
      const date = addDays(TODAY, i);
      const slots = slotsFor(d, date, takenTimes(state, d.id, date));
      if (slots.length) out.push({ date, slots: slots.slice(0, 4) });
    }
    return out;
  }, [d, state]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-[minmax(0,0.82fr)_minmax(0,1fr)]">
      <div className="relative min-h-[17rem] overflow-hidden bg-frost md:min-h-full md:rounded-l-[2rem]">
        <Picture src={tall(d.id)} alt={`Portrait of ${d.name} (AI-generated, fictional)`} sizes="(min-width: 768px) 400px, 100vw" className="absolute inset-0 h-full w-full object-cover object-[50%_18%]" priority />
        <span className="absolute bottom-3 left-3 tag bg-white/90 text-slate">Fictional profile · AI-generated portrait</span>
      </div>
      <div className="p-6 sm:p-8">
        <p className="eyebrow text-teal">{d.specialty}</p>
        <h2 className="display mt-1.5 text-[clamp(1.9rem,4vw,2.5rem)]">{d.name}</h2>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="tag tag-plain">{d.years} years of experience</span>
          <AvailabilityTag d={d} />
        </div>
        <p className="mt-5 leading-relaxed text-slate">{d.bio}</p>

        <dl className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <dt className="text-sm font-semibold">Focus areas</dt>
            <dd className="mt-2 flex flex-wrap gap-1.5">
              {d.focus.map((f) => (
                <span key={f} className="tag tag-mint">
                  {f}
                </span>
              ))}
            </dd>
          </div>
          <div>
            <dt className="text-sm font-semibold">Ways to meet</dt>
            <dd className="mt-2 flex flex-wrap gap-1.5">
              {d.visitTypes.map((v) => (
                <span key={v} className="tag tag-plain">
                  <Icon name={VISIT_ICON[v]} className="h-3.5 w-3.5" /> {VISIT_TYPES[v].label}
                </span>
              ))}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-sm font-semibold">Languages</dt>
            <dd className="mt-1 text-slate">{d.languages.join(' · ')}</dd>
          </div>
        </dl>

        <div className="mt-6 rounded-3xl bg-ice p-4 sm:p-5">
          <h3 className="text-sm font-semibold">Next demonstration times</h3>
          {days.length === 0 ? (
            <p className="mt-2 text-sm text-slate">No times in the next two weeks.</p>
          ) : (
            <ul className="mt-3 grid grid-cols-1 gap-3">
              {days.map((day) => (
                <li key={day.date} className="flex flex-wrap items-center gap-2">
                  <span className="w-[5.5rem] flex-none text-sm font-semibold">{dateFriendly(day.date)}</span>
                  {day.slots.map((t) => (
                    <button key={t} type="button" onClick={() => onBook(d.id, day.date, t)} className="chip !min-h-9 !px-3 !text-[0.8125rem]" aria-label={`Book ${dateFriendly(day.date)} at ${time12(t)} with ${d.name}`}>
                      {time12(t)}
                    </button>
                  ))}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <button type="button" onClick={() => onBook(d.id)} className="btn btn-deep">
            Book a visit <Icon name="arrowRight" className="go h-4 w-4" />
          </button>
        </div>
        <DemoNote className="mt-5">A fictional professional created for this concept. No real clinician or clinic is represented.</DemoNote>
      </div>
    </div>
  );
}

export function DoctorProfile({ id, onClose, onBook }: { id: string | null; onClose: () => void; onBook: (id: string, date?: string, time?: string) => void }) {
  const d = id ? doctor(id) : undefined;
  return (
    <Dialog open={!!d} onClose={onClose} title={d ? `${d.name} — profile` : 'Profile'} width="sm:max-w-[58rem]" bare>
      {d && <ProfileBody d={d} onBook={onBook} />}
    </Dialog>
  );
}
