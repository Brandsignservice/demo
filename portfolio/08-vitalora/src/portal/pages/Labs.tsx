// Lab reports: a list on one side, the chosen report on the other, each value shown on its range.
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Icon } from '../../components/ui/Icon';
import { Avatar, DemoNote, Dialog, EASE } from '../../components/ui/kit';
import { doctor, face } from '../../data/doctors';
import { LABS, inRange, markerPosition, type LabReport } from '../../data/patient';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { downloadText, slug } from '../../lib/download';
import { dateFull, dateInSentence, dateLong, fromNow } from '../../lib/format';
import { useDemo } from '../../store/demo';
import { useToast } from '../../store/toast';
import { usePortal } from '../context';

function sampleReport(l: LabReport) {
  const d = doctor(l.doctorId);
  return [
    'VITALORA — SAMPLE LAB REPORT',
    'Demonstration content from a fictional healthcare concept. These are not real results.',
    '',
    `Report:      ${l.title}`,
    `Collected:   ${dateLong(l.date)} ${l.date.slice(0, 4)}`,
    `Ordered by:  ${d?.name ?? 'Sample professional'} (fictional)`,
    '',
    ...l.markers.map((m) => `${m.name.padEnd(26)} ${String(m.value).padStart(6)} ${m.unit.padEnd(8)} sample range ${m.low}–${m.high}`),
    '',
    'Sample values against sample ranges. Not an interpretation, and not medical advice.',
  ].join('\n');
}

function Detail({ lab, onBook }: { lab: LabReport; onBook: () => void }) {
  const { state, dispatch } = useDemo();
  const { hidden } = usePortal();
  const toast = useToast();
  const d = doctor(lab.doctorId);
  const reviewed = state.reviewedLabs.includes(lab.id);

  if (lab.pending) {
    const steps = ['Sample collected', 'Being processed', 'Report ready'];
    return (
      <div data-testid="lab-detail" data-lab={lab.id}>
        <span className="tag tag-amber">Pending</span>
        <h2 className="title mt-3 text-[1.7rem]">{lab.title}</h2>
        <p className="mt-1 text-sm text-slate">
          Expected {dateInSentence(lab.date)} · ordered by {d?.name}
        </p>
        <ol className="mt-7 grid grid-cols-1 gap-0">
          {steps.map((s, i) => (
            <li key={s} className="relative flex gap-4 pb-7 last:pb-0">
              {i < steps.length - 1 && <span className={`absolute left-[1.05rem] top-9 h-[calc(100%-2.25rem)] w-0.5 rounded-full ${i === 0 ? 'bg-mint' : 'bg-frost'}`} aria-hidden />}
              <span className={`relative grid h-9 w-9 flex-none place-items-center rounded-full text-sm font-bold ${i === 0 ? 'bg-mint text-deep' : i === 1 ? 'bg-deep text-white' : 'bg-frost text-slate'}`}>
                {i === 0 ? <Icon name="check" className="h-4 w-4" strokeWidth={2.6} /> : i + 1}
                {i === 1 && <span className="absolute inset-0 rounded-full bg-mint" style={{ animation: 'pulse-ring 2.6s ease-out infinite' }} aria-hidden />}
              </span>
              <span className="pt-1.5">
                <span className={`block font-semibold ${i === 2 ? 'text-slate' : ''}`}>{s}</span>
                <span className="block text-sm text-slate">{i === 0 ? 'Done' : i === 1 ? 'In progress' : `Expected ${dateInSentence(lab.date)}`}</span>
              </span>
            </li>
          ))}
        </ol>
        <DemoNote className="mt-7">A simulated pending report. In this demonstration it stays pending; no laboratory is involved.</DemoNote>
      </div>
    );
  }

  const within = lab.markers.filter(inRange).length;
  return (
    <div data-testid="lab-detail" data-lab={lab.id}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <span className={`tag ${reviewed ? 'tag-plain' : 'tag-sky'}`}>{reviewed ? 'Reviewed' : 'New report'}</span>
          <h2 className="title mt-3 text-[1.7rem]">{lab.title}</h2>
          <p className="mt-1 text-sm text-slate">
            Collected {dateFull(lab.date)} · {fromNow(lab.date)}
          </p>
        </div>
        {d && (
          <div className="flex items-center gap-2.5 rounded-full bg-ice py-1.5 pl-1.5 pr-4">
            <Avatar src={face(d.id)} size="h-9 w-9" />
            <span className="text-sm leading-tight">
              <span className="block text-xs text-slate">Ordered by</span>
              <span className="font-semibold">{d.name}</span>
            </span>
          </div>
        )}
      </div>

      <p className="mt-5 flex items-center gap-2 rounded-2xl bg-mint-soft px-4 py-3 text-sm font-semibold text-deep">
        <Icon name="target" className="h-4 w-4 flex-none" />
        <span data-testid="lab-summary">
          {within} of {lab.markers.length} sample values sit within their sample range
        </span>
      </p>

      <ul className="mt-5 grid grid-cols-1 gap-5" data-testid="markers">
        {lab.markers.map((m, i) => {
          const ok = inRange(m);
          return (
            <li key={m.name} data-in-range={ok}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="font-semibold">{m.name}</span>
                <span className="nums text-sm">
                  <span className="figure text-[1.15rem]">{hidden ? '•••' : m.value}</span> <span className="text-slate">{m.unit}</span>
                </span>
              </div>
              <div className="relative mt-2.5 h-3 rounded-full bg-frost" role="img" aria-label={hidden ? `${m.name}: value hidden` : `${m.name}: ${m.value} ${m.unit}, ${ok ? 'within' : 'outside'} the sample range of ${m.low} to ${m.high}`}>
                <span className="absolute inset-y-0 left-[20%] w-[60%] rounded-full bg-mint/70" />
                {!hidden && <motion.span className={`absolute top-1/2 -ml-2.5 -mt-2.5 h-5 w-5 rounded-full ring-[3px] ring-white ${ok ? 'bg-deep' : 'bg-amber'}`} initial={{ left: '20%', opacity: 0 }} animate={{ left: `${markerPosition(m) * 100}%`, opacity: 1 }} transition={{ duration: 0.8, ease: EASE, delay: 0.1 + i * 0.07 }} />}
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate">
                <span>
                  Sample range {m.low}–{m.high} {m.unit}
                </span>
                {!hidden && <span className={`tag ${ok ? 'tag-mint' : 'tag-amber'}`}>{ok ? 'Within sample range' : 'Outside sample range'}</span>}
              </div>
            </li>
          );
        })}
      </ul>

      <DemoNote className="mt-6">Sample values shown against sample ranges. This is not an interpretation or a diagnosis; real results should always be discussed with a qualified professional.</DemoNote>

      <div className="mt-6 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => {
            dispatch({ type: 'lab/reviewed', id: lab.id, value: !reviewed });
            toast(reviewed ? 'Marked as not reviewed' : 'Marked as reviewed', reviewed ? 'info' : 'ok');
          }}
          aria-pressed={reviewed}
          className={`btn btn-sm ${reviewed ? 'btn-soft' : 'btn-deep'}`}
          data-testid="lab-review"
        >
          <Icon name="check" className="h-4 w-4" strokeWidth={2.4} /> {reviewed ? 'Reviewed' : 'Mark as reviewed'}
        </button>
        <button
          type="button"
          onClick={() => {
            downloadText(`vitalora-sample-${slug(lab.title)}.txt`, sampleReport(lab));
            toast('Sample report saved');
          }}
          className="btn btn-soft btn-sm"
        >
          <Icon name="download" className="h-4 w-4" /> Download sample
        </button>
        {d && (
          <button type="button" onClick={onBook} className="btn btn-ghost btn-sm">
            Discuss with {d.name}
          </button>
        )}
      </div>
    </div>
  );
}

export function Labs() {
  const { state } = useDemo();
  const { take, book, hidden } = usePortal();
  const wide = useMediaQuery('(min-width: 1280px)');
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    const id = take('lab');
    if (id) setSelected(id);
  }, [take]);

  // on a wide screen a report is always open beside the list
  const shownId = selected ?? (wide ? (LABS.find((l) => !l.pending)?.id ?? null) : null);
  const current = LABS.find((l) => l.id === shownId);
  const ready = LABS.filter((l) => !l.pending);
  const fresh = ready.filter((l) => !state.reviewedLabs.includes(l.id)).length;
  const discuss = (l: LabReport) => {
    if (!wide) setSelected(null);
    book({ doctorId: l.doctorId });
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:gap-5 xl:grid-cols-12">
      <section aria-label="Lab reports" className="xl:col-span-5">
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { k: 'Reports', v: ready.length },
            { k: 'To review', v: fresh },
            { k: 'Pending', v: LABS.length - ready.length },
          ].map((x) => (
            <div key={x.k} className="card px-3 py-3.5 text-center">
              <p className="figure text-[1.6rem] leading-none" data-testid={`labs-${x.k.toLowerCase().replace(' ', '-')}`}>
                {x.v}
              </p>
              <p className="mt-1 text-xs text-slate">{x.k}</p>
            </div>
          ))}
        </div>
        <ul className="mt-3 grid grid-cols-1 gap-2.5" data-testid="labs">
          {LABS.map((l) => {
            const on = l.id === shownId;
            const newish = !l.pending && !state.reviewedLabs.includes(l.id);
            return (
              <li key={l.id}>
                <button type="button" onClick={() => setSelected(l.id)} aria-pressed={on} data-lab={l.id} className={`card flex w-full items-center gap-3.5 p-3.5 text-left transition-all duration-300 md:p-4 ${on ? 'ring-2 ring-teal' : 'hover:shadow-[var(--shadow-lift)]'}`}>
                  <span className={`grid h-12 w-12 flex-none place-items-center rounded-2xl ${l.pending ? 'bg-amber-soft text-amber' : 'bg-sky-soft text-[#134b6b]'}`}>
                    <Icon name={l.pending ? 'clock' : 'flask'} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{l.title}</span>
                    <span className="block truncate text-[0.8125rem] text-slate">{l.pending ? `Expected ${dateInSentence(l.date)}` : `Collected ${dateFull(l.date)}`}</span>
                    {!l.pending && !hidden && (
                      <span className="mt-1.5 flex gap-1" aria-hidden>
                        {l.markers.map((m) => (
                          <span key={m.name} className={`h-1.5 w-5 rounded-full ${inRange(m) ? 'bg-lagoon' : 'bg-amber'}`} />
                        ))}
                      </span>
                    )}
                  </span>
                  <span className={`tag flex-none ${l.pending ? 'tag-amber' : newish ? 'tag-sky' : 'tag-plain'}`}>{l.pending ? 'Pending' : newish ? 'New' : 'Reviewed'}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <DemoNote className="mt-4">Five invented reports. The names of the tests are real-world examples; the values and ranges are sample numbers.</DemoNote>
      </section>

      {wide && (
        <section aria-label="Selected report" className="card self-start p-6 xl:col-span-7 xl:p-7">
          {current && (
            <motion.div key={current.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE }}>
              <Detail lab={current} onBook={() => discuss(current)} />
            </motion.div>
          )}
        </section>
      )}

      <Dialog open={!wide && !!current} onClose={() => setSelected(null)} title="Lab report" width="sm:max-w-xl">
        {current && <Detail lab={current} onBook={() => discuss(current)} />}
      </Dialog>
    </div>
  );
}
