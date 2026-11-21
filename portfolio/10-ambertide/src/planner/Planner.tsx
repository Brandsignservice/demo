// My weekend: the sets you saved, in order, with the clashes and the walks worked out.
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Icon } from '../components/ui/Icon';
import { Dialog, Logo, Note, OUT, POP, Sleeve, Wave } from '../components/ui/kit';
import { CLOSE, OPEN, artist, clock, issues, minutesOf, plan, span, stage, suggestions, toCalendar, toText, walk, type Issue, type Slot } from '../data/festival';
import { dateLong, duration } from '../lib/format';
import { Link } from '../lib/router';
import { useArtist, useSave } from '../site/Artist';
import { Stub } from '../site/Tickets';
import { useDemo, useToast } from '../store/demo';

const pct = (m: number) => `${((m - OPEN) / (CLOSE - OPEN)) * 100}%`;

/** What happens between one saved set and the next. */
function Between({ a, b, issue, onDrop }: { a: Slot; b: Slot; issue?: Issue; onDrop: (s: Slot) => void }) {
  const w = walk(a.stage, b.stage);
  const gap = b.start - a.end;
  if (issue?.kind === 'clash')
    return (
      <div className="my-1 rounded-2xl border-2 border-ink bg-tomato p-3" data-testid="issue" data-kind="clash">
        <p className="flex items-start gap-2 font-semibold">
          <Icon name="alert" className="mt-0.5" /> These two overlap by {issue.minutes} minutes. Choose one, or split your time.
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {[a, b].map((keep) => (
            <button key={keep.id} type="button" onClick={() => onDrop(keep === a ? b : a)} className="btn btn-sm">
              Keep {artist(keep.artistId)!.name}
            </button>
          ))}
        </div>
      </div>
    );
  if (issue?.kind === 'tight')
    return (
      <div className="my-1 flex items-start gap-2 rounded-2xl border-2 border-ink bg-sun p-3 font-semibold" data-testid="issue" data-kind="tight">
        <Icon name="walk" className="mt-0.5" />
        <span>
          {w} minute walk to {stage(b.stage).name} and only {gap} to do it. You will miss the first {issue.minutes} minutes.
        </span>
      </div>
    );
  return (
    <div className="flex items-center gap-2 py-1 pl-4 text-sm text-ink-soft" data-testid="between">
      <span className="h-5 w-0.5 flex-none bg-ink/30" aria-hidden />
      {a.stage === b.stage ? `Stay put · ${duration(gap)} break` : `${w} min walk to ${stage(b.stage).name} · ${duration(gap - w)} spare`}
    </div>
  );
}

export default function Planner() {
  const { state, dispatch } = useDemo();
  const toast = useToast();
  const open = useArtist();
  const save = useSave();
  const [clearing, setClearing] = useState(false);
  const days = plan(state.saved);
  const problems = issues(state.saved);
  const clashes = problems.filter((p) => p.kind === 'clash');
  const tight = problems.filter((p) => p.kind === 'tight');
  const count = state.saved.length;
  const music = minutesOf(state.saved);

  useEffect(() => {
    document.title = 'My weekend · Ambertide (concept)';
    return () => {
      document.title = 'AMBERTIDE — Three days. Four stages. One coast.';
    };
  }, []);

  const download = () => {
    const url = URL.createObjectURL(new Blob([toCalendar(state.saved)], { type: 'text/calendar;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ambertide-weekend.ics';
    document.body.append(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('Calendar file saved');
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(toText(state.saved));
      toast('Plan copied as text');
    } catch {
      toast('Copying is blocked in this browser', 'warn');
    }
  };
  const drop = (s: Slot) => save(s.id, artist(s.artistId)!.name);

  return (
    <div className="min-h-dvh bg-paper" data-testid="planner">
      <a href="#plan" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[210] focus:rounded-full focus:border-2 focus:border-ink focus:bg-sun focus:px-5 focus:py-3 focus:font-semibold">
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b-2 border-ink bg-paper">
        <div className="flex h-[4.5rem] items-center justify-between gap-4 px-[clamp(1.1rem,4vw,3rem)]">
          <Link to="/" aria-label="Ambertide, back to the festival">
            <Logo />
          </Link>
          <div className="flex items-center gap-2.5">
            <span className="tag tag-sun max-sm:hidden">Planner · demonstration</span>
            <Link to="/" className="btn btn-sm">
              <Icon name="arrowLeft" className="h-4 w-4" /> <span className="max-xs:hidden">Back to the</span> festival
            </Link>
          </div>
        </div>
      </header>

      <main id="plan" className="relative isolate overflow-clip">
        <div className="grain pointer-events-none absolute inset-0 -z-10 opacity-60" aria-hidden />
        <section className="bg-cobalt text-paper" aria-labelledby="plan-title">
          <div className="wrap pb-[clamp(3.5rem,7vw,5.5rem)] pt-[clamp(2.5rem,6vw,4.5rem)]">
            <p className="label">Weekend planner</p>
            <h1 id="plan-title" className="display mt-3 text-[clamp(3.6rem,13vw,10rem)]">
              My <span className="text-sun">weekend.</span>
            </h1>
            <dl className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4" aria-live="polite">
              {[
                ['Sets saved', String(count), 'p-count'],
                ['Music', duration(music), 'p-music'],
                ['Clashes', String(clashes.length), 'p-clashes'],
                ['Tight changes', String(tight.length), 'p-tight'],
              ].map(([k, v, id], i) => (
                <div key={k} className={`rounded-2xl border-2 border-ink p-4 text-ink ${i === 2 && clashes.length ? 'bg-tomato' : i === 3 && tight.length ? 'bg-sun' : 'bg-card'}`}>
                  <dt className="label">{k}</dt>
                  <dd className="display mt-1 text-[clamp(2.2rem,5vw,3.2rem)]" data-testid={id}>
                    {v}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="on-dark mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={download} disabled={count === 0} className="btn btn-sun" data-testid="p-download">
                <Icon name="download" /> Add to calendar
              </button>
              <button type="button" onClick={copy} disabled={count === 0} className="btn" data-testid="p-copy">
                <Icon name="copy" /> Copy as text
              </button>
              <button
                type="button"
                onClick={() => {
                  dispatch({ type: 'plan/sample' });
                  toast('Sample weekend added');
                }}
                className="btn"
                data-testid="p-sample"
              >
                <Icon name="star" /> Try a sample weekend
              </button>
              <button type="button" onClick={() => setClearing(true)} disabled={count === 0} className="btn" data-testid="p-clear">
                <Icon name="trash" /> Clear
              </button>
            </div>
          </div>
          <Wave fill="var(--color-paper)" />
        </section>

        <div className="wrap pb-[clamp(4rem,8vw,7rem)] pt-6">
          {count === 0 && (
            <div className="block-print mx-auto mb-10 max-w-2xl bg-card p-7 text-center sm:p-10" data-testid="p-empty">
              <motion.div initial={{ rotate: -8, scale: 0.8 }} animate={{ rotate: 0, scale: 1 }} transition={{ duration: 0.6, ease: POP }} className="mx-auto w-24">
                <Sleeve name="Your weekend" className="aspect-square w-full rounded-2xl border-2 border-ink" />
              </motion.div>
              <h2 className="display mt-5 text-[clamp(2.4rem,6vw,3.6rem)]">Nothing saved yet.</h2>
              <p className="mx-auto mt-2 max-w-md text-lg text-ink-soft">Tap the heart on any set in the timetable and it lands here, in order, with the walks and the clashes worked out.</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link to="/#timetable" className="btn btn-tomato">
                  Browse the timetable
                </Link>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {days.map(({ day: d, sets }) => {
              const ideas = suggestions(state.saved, d.id);
              return (
                <section key={d.id} className="block-print flex flex-col overflow-hidden bg-card" aria-labelledby={`p-${d.id}`} data-testid="p-day" data-day={d.id} data-sets={sets.length}>
                  <div className="border-b-2 border-ink bg-paper-2 px-5 py-4">
                    <h2 id={`p-${d.id}`} className="display text-[2.6rem]">
                      {d.name}
                    </h2>
                    <p className="label mt-1 text-ink-soft">{dateLong(d.date)}</p>
                    {/* the day at a glance */}
                    <div className="relative mt-3 h-3.5 rounded-full border-2 border-ink bg-card" role="img" aria-label={sets.length ? `${sets.length} saved between ${clock(sets[0].start)} and ${clock(Math.max(...sets.map((s) => s.end)))}` : 'Nothing saved'}>
                      {sets.map((s) => (
                        <motion.span key={s.id} layout className="absolute inset-y-0 rounded-full opacity-90" style={{ left: pct(s.start), width: `calc(${pct(s.end)} - ${pct(s.start)})`, background: stage(s.stage).color }} />
                      ))}
                    </div>
                    <p className="label nums mt-1 flex justify-between text-ink-soft" aria-hidden>
                      <span>{clock(OPEN)}</span>
                      <span>{clock(CLOSE)}</span>
                    </p>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    {sets.length === 0 ? (
                      <p className="py-3 text-ink-soft">Nothing saved for {d.name} yet.</p>
                    ) : (
                      <ol className="grid grid-cols-1">
                        <AnimatePresence initial={false}>
                          {sets.map((s, i) => {
                            const a = artist(s.artistId)!;
                            const st = stage(s.stage);
                            const next = sets[i + 1];
                            return (
                              <motion.li key={s.id} layout initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 30 }} transition={{ duration: 0.3, ease: OUT }}>
                                <div className="flex items-center gap-3 rounded-2xl border-2 border-ink bg-paper p-2" data-testid="p-set" data-set={s.id}>
                                  <Sleeve name={a.name} className="h-14 w-14 flex-none rounded-xl border-2 border-ink" />
                                  <div className="min-w-0 flex-1">
                                    <button type="button" onClick={() => open(a.id)} className="title block max-w-full truncate text-left text-xl hover:underline">
                                      {a.name}
                                    </button>
                                    <p className="nums flex flex-wrap items-center gap-x-2 text-sm font-semibold">
                                      {span(s)}
                                      <span className="inline-flex items-center gap-1.5" style={{ color: st.ink }}>
                                        <span className="h-2.5 w-2.5 flex-none rounded-full ring-2 ring-ink" style={{ background: st.color }} aria-hidden />
                                        {st.name}
                                      </span>
                                    </p>
                                  </div>
                                  <button type="button" onClick={() => drop(s)} aria-label={`Remove ${a.name} from my weekend`} className="grid h-10 w-10 flex-none place-items-center rounded-full border-2 border-ink bg-card transition-transform hover:rotate-90" data-testid="p-remove">
                                    <Icon name="x" className="h-4 w-4" strokeWidth={2.8} />
                                  </button>
                                </div>
                                {next && <Between a={s} b={next} issue={problems.find((p) => p.a.id === s.id && p.b.id === next.id)} onDrop={drop} />}
                              </motion.li>
                            );
                          })}
                        </AnimatePresence>
                      </ol>
                    )}

                    {ideas.length > 0 && (
                      <div className="mt-auto pt-5">
                        <p className="label text-ink-soft">{sets.length ? 'Would also fit' : 'Start with'}</p>
                        <ul className="mt-2 grid grid-cols-1 gap-2">
                          {ideas.map((s) => (
                            <li key={s.id} className="flex items-center justify-between gap-3 rounded-xl border-2 border-dashed border-ink/60 px-3 py-2" data-testid="p-idea" data-set={s.id}>
                              <span className="min-w-0">
                                <span className="title block truncate text-lg">{artist(s.artistId)!.name}</span>
                                <span className="nums block text-sm text-ink-soft">
                                  {span(s)} · {stage(s.stage).name}
                                </span>
                              </span>
                              <button type="button" onClick={() => save(s.id, artist(s.artistId)!.name)} className="btn btn-sm btn-mint flex-none" aria-label={`Add ${artist(s.artistId)!.name} to my weekend`}>
                                <Icon name="plus" className="h-4 w-4" /> Add
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </section>
              );
            })}
          </div>

          <section className="mt-10" aria-labelledby="p-ticket">
            <h2 id="p-ticket" className="title text-3xl">
              Your ticket
            </h2>
            {state.booking ? (
              <div className="mt-4">
                <Stub booking={state.booking} />
              </div>
            ) : (
              <div className="block-flat mt-4 flex flex-wrap items-center justify-between gap-4 bg-card p-5" data-testid="p-noticket">
                <p className="text-lg">No demo booking yet. The plan works without one.</p>
                <Link to="/#tickets" className="btn btn-tomato">
                  See tickets <Icon name="arrowRight" className="go h-5 w-5" />
                </Link>
              </div>
            )}
          </section>
          <Note className="mt-8">A planner for an invented festival. Your plan is saved in this browser only, and the calendar file contains demonstration events.</Note>
        </div>
      </main>

      <Dialog open={clearing} onClose={() => setClearing(false)} title="Clear my weekend" width="sm:max-w-md">
        <div className="p-6 sm:p-8">
          <h2 className="display text-[2.6rem]">Start again?</h2>
          <p className="mt-3 text-lg">
            This removes all {count} saved {count === 1 ? 'set' : 'sets'} from your weekend. Your demo booking stays.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                dispatch({ type: 'plan/clear' });
                setClearing(false);
                toast('Weekend cleared', 'info');
              }}
              className="btn btn-tomato"
              data-testid="p-clear-confirm"
            >
              Clear my weekend
            </button>
            <button type="button" onClick={() => setClearing(false)} className="btn">
              Keep it
            </button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
