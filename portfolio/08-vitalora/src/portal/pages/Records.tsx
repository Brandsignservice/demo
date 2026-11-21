// Medical records: search, filter by kind, open a document and save a sample copy.
import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Icon } from '../../components/ui/Icon';
import { Avatar, DemoNote, Drawer, EASE } from '../../components/ui/kit';
import { doctor, face } from '../../data/doctors';
import { RECORDS, RECORD_CATEGORIES, type HealthRecord, type RecordCategory } from '../../data/patient';
import { downloadText, slug } from '../../lib/download';
import { dateFull, dateLong, fromNow } from '../../lib/format';
import { useDemo } from '../../store/demo';
import { useToast } from '../../store/toast';
import { usePortal } from '../context';
import { RECORD_ICON } from './Overview';

function sampleDocument(r: HealthRecord) {
  const d = doctor(r.doctorId);
  return [
    'VITALORA — SAMPLE DOCUMENT',
    'Demonstration content from a fictional healthcare concept. This is not a medical record.',
    '',
    `Title:        ${r.title}`,
    `Category:     ${r.category}`,
    `Date:         ${dateLong(r.date)} ${r.date.slice(0, 4)}`,
    `Prepared by:  ${d?.name ?? 'Sample professional'} (fictional), ${d?.specialty ?? ''}`,
    `Length:       ${r.pages} ${r.pages === 1 ? 'page' : 'pages'}`,
    '',
    'Summary',
    ...r.summary.map((line) => `- ${line}`),
    '',
    'The patient, the professional and every detail above are invented for the demonstration.',
  ].join('\n');
}

export function Records() {
  const { state, dispatch } = useDemo();
  const { take, book } = usePortal();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<RecordCategory | 'all'>('all');
  const [oldest, setOldest] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const found = RECORDS.filter((r) => (category === 'all' || r.category === category) && (!q || `${r.title} ${r.category} ${doctor(r.doctorId)?.name} ${r.summary.join(' ')}`.toLowerCase().includes(q)));
    return found.sort((a, b) => (oldest ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)));
  }, [query, category, oldest]);
  const current = RECORDS.find((r) => r.id === openId);
  const author = current ? doctor(current.doctorId) : undefined;
  const visit = current ? state.appointments.find((a) => a.recordId === current.id) : undefined;
  const fresh = RECORDS.filter((r) => !state.viewedRecords.includes(r.id)).length;

  const show = (id: string) => {
    setOpenId(id);
    dispatch({ type: 'record/viewed', id });
  };
  useEffect(() => {
    const id = take('record');
    if (id) show(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [take]);

  return (
    <div>
      <div className="card p-4 md:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <label className="relative block flex-1">
            <span className="sr-only">Search records</span>
            <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 h-[1.125rem] w-[1.125rem] -translate-y-1/2 text-slate" />
            <input type="search" id="record-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by title, professional or keyword" className="field !rounded-full !pl-11" autoComplete="off" />
          </label>
          <button type="button" onClick={() => setOldest((v) => !v)} aria-pressed={oldest} className="chip !min-h-12 self-start md:self-auto">
            <Icon name="refresh" className="h-4 w-4" /> {oldest ? 'Oldest first' : 'Newest first'}
          </button>
        </div>
        <div role="radiogroup" aria-label="Kind of record" className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 no-scrollbar md:mx-0 md:flex-wrap md:px-0">
          {(['all', ...RECORD_CATEGORIES] as const).map((c) => {
            const n = c === 'all' ? RECORDS.length : RECORDS.filter((r) => r.category === c).length;
            return (
              <button key={c} type="button" role="radio" aria-checked={category === c} onClick={() => setCategory(c)} className="chip flex-none">
                {c === 'all' ? 'All records' : c} <span className="opacity-75">{n}</span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-5 text-sm text-slate" aria-live="polite">
        <span className="font-semibold text-ink" data-testid="record-count">
          {list.length}
        </span>{' '}
        of {RECORDS.length} sample documents{fresh > 0 ? ` · ${fresh} not opened yet` : ''}
      </p>

      {list.length === 0 ? (
        <div className="card mt-3 px-6 py-12 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-mint-soft text-deep">
            <Icon name="search" className="h-6 w-6" />
          </span>
          <p className="title mt-4 text-[1.3rem]">No records match.</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-slate">Try a different word, or clear the search and filters to see every document.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
            className="btn btn-soft mt-5"
          >
            Clear search and filters
          </button>
        </div>
      ) : (
        <ul className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2" data-testid="records">
          <AnimatePresence initial={false} mode="popLayout">
            {list.map((r) => {
              const d = doctor(r.doctorId);
              const unseen = !state.viewedRecords.includes(r.id);
              return (
                <motion.li key={r.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.3, ease: EASE }}>
                  <button type="button" onClick={() => show(r.id)} className="card group flex w-full items-center gap-3.5 p-3.5 text-left transition-shadow duration-300 hover:shadow-[var(--shadow-lift)] md:p-4" data-record={r.id}>
                    <span className="grid h-12 w-12 flex-none place-items-center rounded-2xl bg-mint-soft text-deep">
                      <Icon name={RECORD_ICON[r.category]} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate font-semibold">{r.title}</span>
                        {unseen && <span className="tag tag-mint flex-none">New</span>}
                      </span>
                      <span className="mt-0.5 block truncate text-[0.8125rem] text-slate">
                        {r.category} · {d?.name} · {dateFull(r.date)}
                      </span>
                    </span>
                    <Icon name="chevronRight" className="h-4 w-4 flex-none text-slate transition-transform duration-300 group-hover:translate-x-1" />
                  </button>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}

      <Drawer
        open={!!current}
        onClose={() => setOpenId(null)}
        title={current?.category ?? 'Record'}
        footer={
          current && (
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  downloadText(`vitalora-sample-${slug(current.title)}.txt`, sampleDocument(current));
                  toast('Sample document saved');
                }}
                className="btn btn-deep btn-sm"
              >
                <Icon name="download" className="h-4 w-4" /> Download sample
              </button>
              {author && (
                <button
                  type="button"
                  onClick={() => {
                    setOpenId(null);
                    book({ doctorId: author.id });
                  }}
                  className="btn btn-soft btn-sm"
                >
                  Book a follow-up
                </button>
              )}
            </div>
          )
        }
      >
        {current && (
          <div data-testid="record-detail">
            <h3 className="title text-[1.6rem]">{current.title}</h3>
            <p className="mt-1 text-sm text-slate">
              {dateLong(current.date)} {current.date.slice(0, 4)} · {fromNow(current.date)}
            </p>

            {author && (
              <div className="mt-5 flex items-center gap-3 rounded-3xl bg-ice p-3">
                <Avatar src={face(author.id)} size="h-12 w-12" />
                <div className="min-w-0 text-sm">
                  <p className="truncate font-semibold">{author.name}</p>
                  <p className="truncate text-slate">{author.specialty} · fictional</p>
                </div>
              </div>
            )}

            {/* a stylised page, so the panel reads as a document */}
            <div className="mt-5 rounded-3xl bg-ice p-4">
              <div className="rounded-2xl bg-white p-5 shadow-[var(--shadow-soft)]">
                <p className="flex items-center justify-between text-xs font-semibold text-slate">
                  <span>Summary</span>
                  <span>
                    {current.pages} {current.pages === 1 ? 'page' : 'pages'}
                  </span>
                </p>
                <div className="mt-3 grid grid-cols-1 gap-3 text-[0.9375rem] leading-relaxed">
                  {current.summary.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
                <div className="mt-5 grid grid-cols-1 gap-2" aria-hidden>
                  {[92, 78, 85, 40].map((w, i) => (
                    <span key={i} className="block h-1.5 rounded-full bg-frost" style={{ width: `${w}%` }} />
                  ))}
                </div>
              </div>
            </div>

            {visit && (
              <p className="mt-4 flex items-center gap-2 text-sm text-slate">
                <Icon name="calendar" className="h-4 w-4 flex-none text-teal" />
                From your visit on {dateLong(visit.date)}.
              </p>
            )}
            <DemoNote className="mt-4">A sample document written for this demonstration. It does not describe a real person or a real visit.</DemoNote>
          </div>
        )}
      </Drawer>
    </div>
  );
}
