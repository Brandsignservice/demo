// Sections C and D: find a specialist, then request a visit.
import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookingFlow } from '../components/care/BookingFlow';
import { DoctorCard } from '../components/care/Doctors';
import { Icon } from '../components/ui/Icon';
import { DemoNote, EASE } from '../components/ui/kit';
import { DOCTORS, SPECIALTIES, nextAvailable } from '../data/doctors';
import { takenTimes, useDemo } from '../store/demo';
import { Reveal, SectionHead, useCare } from './parts';

type Sort = 'soonest' | 'experience' | 'name';

export function Specialists() {
  const { state } = useDemo();
  const { openProfile, book, specialty, setSpecialty } = useCare();
  const [query, setQuery] = useState('');
  const [video, setVideo] = useState(false);
  const [soon, setSoon] = useState(false);
  const [sort, setSort] = useState<Sort>('soonest');

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = DOCTORS.map((d) => ({ d, next: nextAvailable(d, (date) => takenTimes(state, d.id, date)) })).filter(({ d, next }) => {
      if (specialty !== 'all' && d.specialty !== specialty) return false;
      if (video && !d.visitTypes.includes('video')) return false;
      if (soon && !(next && next.ahead <= 1)) return false;
      if (q && !`${d.name} ${d.specialty} ${d.focus.join(' ')} ${d.languages.join(' ')}`.toLowerCase().includes(q)) return false;
      return true;
    });
    rows.sort((a, b) => (sort === 'experience' ? b.d.years - a.d.years : sort === 'name' ? a.d.name.localeCompare(b.d.name) : (a.next?.ahead ?? 99) - (b.next?.ahead ?? 99) || (a.next?.time ?? '').localeCompare(b.next?.time ?? '')));
    return rows.map((r) => r.d);
  }, [query, specialty, video, soon, sort, state]);

  const filtered = query !== '' || specialty !== 'all' || video || soon;
  const reset = () => {
    setQuery('');
    setSpecialty('all');
    setVideo(false);
    setSoon(false);
  };

  return (
    <section id="specialists" className="relative bg-white py-[clamp(4.5rem,9vw,8rem)]" aria-labelledby="specialists-title">
      <div className="wrap">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <SectionHead id="specialists-title" eyebrow="Find a specialist" lines={['The right person,', 'when you need them.']} accent={1} />
          </div>
          <Reveal className="lg:col-span-4" delay={0.1}>
            <DemoNote>All eight professionals are fictional and their portraits are AI-generated. Availability is a demonstration.</DemoNote>
          </Reveal>
        </div>

        <Reveal className="mt-8" delay={0.05}>
          <div className="rounded-[2rem] bg-ice p-3 sm:p-4">
            <div className="flex flex-col gap-3 lg:flex-row">
              <div className="relative min-w-0 flex-1">
                <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate" />
                <input id="doctor-search" type="search" aria-label="Search by name, specialty, focus or language" placeholder="Search by name, specialty, focus or language" className="field !min-h-[3.25rem] !rounded-full !border-transparent !pl-12 shadow-[var(--shadow-soft)]" value={query} onChange={(e) => setQuery(e.target.value)} />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" aria-pressed={soon} onClick={() => setSoon((v) => !v)} className="chip !min-h-[3.25rem] !px-4">
                  <Icon name="clock" className="h-4 w-4" /> Today or tomorrow
                </button>
                <button type="button" aria-pressed={video} onClick={() => setVideo((v) => !v)} className="chip !min-h-[3.25rem] !px-4">
                  <Icon name="video" className="h-4 w-4" /> Video visits
                </button>
                <select aria-label="Sort specialists" className="field !min-h-[3.25rem] !w-auto !rounded-full !border-transparent shadow-[var(--shadow-soft)]" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                  <option value="soonest">Soonest available</option>
                  <option value="experience">Most experienced</option>
                  <option value="name">Name A–Z</option>
                </select>
              </div>
            </div>
            <div className="-mx-3 mt-3 flex gap-2 overflow-x-auto px-3 pb-1 no-scrollbar sm:-mx-4 sm:px-4 xl:mx-0 xl:flex-wrap xl:overflow-visible xl:px-0" role="radiogroup" aria-label="Filter by specialty">
              {(['all', ...SPECIALTIES] as const).map((s) => (
                <button key={s} type="button" role="radio" aria-checked={specialty === s} onClick={() => setSpecialty(s)} className="chip flex-none">
                  {s === 'all' ? 'All specialties' : s}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate" aria-live="polite" data-testid="doctor-count">
            <span className="nums font-semibold text-ink">{list.length}</span> of {DOCTORS.length} specialists
          </p>
          {filtered && (
            <button type="button" onClick={reset} className="inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-teal underline-offset-4 hover:underline">
              <Icon name="x" className="h-4 w-4" /> Clear filters
            </button>
          )}
        </div>

        {list.length === 0 ? (
          <div className="mt-6 grid place-items-center gap-3 rounded-[2rem] bg-ice px-6 py-16 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-white text-teal shadow-[var(--shadow-soft)]">
              <Icon name="search" className="h-6 w-6" />
            </span>
            <p className="title text-xl">No specialist matches those filters</p>
            <p className="max-w-sm text-sm text-slate">Try a different field of care, or clear the filters to see everyone.</p>
            <button type="button" onClick={reset} className="btn btn-deep btn-sm mt-1">
              Show all specialists
            </button>
          </div>
        ) : (
          <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-4">
            <AnimatePresence mode="popLayout" initial={false}>
              {list.map((d) => (
                <motion.li key={d.id} layout initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.94 }} transition={{ duration: 0.4, ease: EASE }}>
                  <DoctorCard d={d} onProfile={openProfile} onBook={(id) => book(id)} />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </section>
  );
}

export function Booking() {
  const { preset } = useCare();
  return (
    <section id="booking" className="relative isolate overflow-clip bg-ice py-[clamp(4.5rem,9vw,8rem)]" aria-labelledby="booking-title">
      <div className="wash-sky pointer-events-none absolute -right-[12%] top-[4%] -z-10 h-[60%] w-[46%]" aria-hidden />
      <div className="wash-mint pointer-events-none absolute -left-[14%] bottom-0 -z-10 h-[55%] w-[44%]" aria-hidden />
      <div className="wrap">
        <SectionHead id="booking-title" eyebrow="Appointment booking" lines={['Request a visit', 'in four calm steps.']} accent={1}>
          <p>Choose a specialist, decide how to meet and pick a time. This is a working demonstration: the request is simulated and no clinic is contacted.</p>
        </SectionHead>
        <Reveal className="mt-[clamp(2rem,4vw,3rem)]" delay={0.1}>
          <BookingFlow key={preset.nonce} preset={preset} />
        </Reveal>
      </div>
    </section>
  );
}
