// One dialog for any artist on the bill, opened from the line-up, the timetable, the map or the planner.
import { createContext, use, useCallback, useMemo, useState, type ReactNode } from 'react';
import { Icon } from '../components/ui/Icon';
import { Dialog, Note, Sleeve } from '../components/ui/kit';
import { SETS, artist, day, slotOf, span, stage } from '../data/festival';
import { dateShort } from '../lib/format';
import { useDemo, useToast } from '../store/demo';

const ArtistContext = createContext<(id: string) => void>(() => {});
export const useArtist = () => use(ArtistContext);

/** Adds a set to the plan or takes it out, with a word about what happened. */
export function useSave() {
  const { state, dispatch } = useDemo();
  const toast = useToast();
  return useCallback(
    (slotId: string, name: string) => {
      const on = state.saved.includes(slotId);
      dispatch({ type: 'set/toggle', id: slotId });
      toast(on ? `${name} removed from your weekend` : `${name} added to your weekend`, on ? 'info' : 'ok');
    },
    [state.saved, dispatch, toast],
  );
}

function View({ id, onPick }: { id: string; onPick: (id: string) => void }) {
  const { state } = useDemo();
  const save = useSave();
  const a = artist(id)!;
  const s = slotOf(id);
  const st = stage(s.stage);
  const d = day(s.day);
  const saved = state.saved.includes(s.id);
  const neighbours = SETS.filter((x) => x.day === s.day && x.stage === s.stage && x.id !== s.id).sort((x, y) => x.start - y.start);
  return (
    <div data-testid="artist-view" data-artist={a.id}>
      <div className="relative border-b-2 border-ink">
        <Sleeve name={a.name} className="h-56 w-full sm:h-64" label />
        <span className="tag absolute bottom-3 left-4" style={{ background: st.color }}>
          {a.tier === 1 ? 'Headliner' : a.genre}
        </span>
      </div>
      <div className="p-5 sm:p-8">
        <p className="label text-ink-soft">
          {a.genre} · {a.from}
        </p>
        <h2 className="display mt-2 text-[clamp(2.6rem,8vw,4.6rem)]">{a.name}</h2>
        <p className="mt-4 text-lg leading-relaxed">{a.blurb}</p>

        <dl className="mt-6 grid grid-cols-3 overflow-hidden rounded-2xl border-2 border-ink bg-card text-center">
          {[
            ['Day', `${d.short} ${dateShort(d.date).split(' ').slice(1).join(' ')}`],
            ['Time', span(s)],
            ['Stage', st.name],
          ].map(([k, v], i) => (
            <div key={k} className={`px-2 py-3 ${i ? 'border-l-2 border-ink' : ''}`}>
              <dt className="label text-ink-soft">{k}</dt>
              <dd className="title mt-1 text-[1.05rem] sm:text-xl" data-testid={`artist-${k.toLowerCase()}`}>
                {v}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="button" aria-pressed={saved} onClick={() => save(s.id, a.name)} className={`btn ${saved ? 'btn-ink' : 'btn-tomato'}`} data-testid="artist-save">
            <Icon name={saved ? 'check' : 'plus'} /> {saved ? 'In my weekend' : 'Add to my weekend'}
          </button>
        </div>

        {neighbours.length > 0 && (
          <div className="mt-7">
            <p className="label text-ink-soft">
              Also on {st.name} on {d.name}
            </p>
            <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {neighbours.map((n) => (
                <li key={n.id}>
                  <button type="button" onClick={() => onPick(n.artistId)} className="flex w-full items-center gap-3 rounded-xl border-2 border-ink bg-card p-2 text-left transition-transform hover:-translate-y-0.5">
                    <Sleeve name={artist(n.artistId)!.name} className="h-11 w-11 flex-none rounded-lg border-2 border-ink" />
                    <span className="min-w-0">
                      <span className="title block truncate">{artist(n.artistId)!.name}</span>
                      <span className="nums block text-sm text-ink-soft">{span(n)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <Note className="mt-7">{a.name} is an invented act. The artwork is generated from the name, and the set time is part of the demonstration.</Note>
      </div>
    </div>
  );
}

export function ArtistProvider({ children }: { children: ReactNode }) {
  const [id, setId] = useState<string | null>(null);
  const [last, setLast] = useState<string>('the-paper-gulls');
  const open = useCallback((next: string) => {
    if (!artist(next)) return;
    setLast(next);
    setId(next);
  }, []);
  const value = useMemo(() => open, [open]);
  return (
    <ArtistContext value={value}>
      {children}
      <Dialog open={id !== null} onClose={() => setId(null)} title={artist(id ?? last)?.name ?? 'Artist'} tone="bg-paper">
        <View id={id ?? last} onPick={open} />
      </Dialog>
    </ArtistContext>
  );
}
