// Statistics: the points curve, a skill profile and performance by title and by mode.
import { useMemo, useState } from 'react';
import { ConceptNote, Meter, Segmented } from '../../components/ui/kit';
import { ACCENT, ACCENT_TEXT } from '../../data/games';
import { MODES, MY_MATCHES, SKILLS, START_POINTS, byGame, pointsCurve, summarise } from '../../data/me';
import { duration, number, pct } from '../../lib/format';
import { Panel, PointsChart, Radar, Tile } from '../parts';

type Span = 10 | 25 | 0;

export function Stats() {
  const [span, setSpan] = useState<Span>(0);
  const curve = useMemo(() => pointsCurve(), []);
  const shown = span ? curve.slice(-span) : curve;
  const recent = span ? MY_MATCHES.slice(0, span) : MY_MATCHES;
  const s = summarise(recent);
  // where the visitor stood just before the first match shown
  const baseline = span && curve.length > span ? curve[curve.length - span - 1].points : START_POINTS;
  const change = (curve[curve.length - 1]?.points ?? START_POINTS) - baseline;
  const titles = byGame();
  const modes = MODES.map((mode) => ({ mode, ...summarise(MY_MATCHES.filter((m) => m.mode === mode)) }));

  return (
    <div className="grid grid-cols-1 gap-5" data-testid="stats" data-span={span}>
      <Panel
        title="Ranking points"
        action={
          <Segmented
            label="Matches shown"
            size="sm"
            value={span}
            onChange={setSpan}
            options={[
              { value: 10, label: 'Last 10' },
              { value: 25, label: 'Last 25' },
              { value: 0, label: 'Season' },
            ]}
          />
        }
        testid="points-panel"
      >
        <div className="mb-3 flex flex-wrap items-baseline gap-x-6 gap-y-1">
          <p className="figure text-[clamp(2.4rem,5vw,3.6rem)]" data-testid="points-now">
            {number(curve[curve.length - 1]?.points ?? 0)}
          </p>
          <p className={`label ${change >= 0 ? 'text-acid' : 'text-rage-hi'}`} data-testid="points-change">
            {change >= 0 ? '+' : '−'}
            {Math.abs(change)} over {span ? `the last ${span} matches` : 'the season'}
          </p>
        </div>
        <PointsChart data={shown} />
      </Panel>

      <dl className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        <Tile k="Record" v={`${s.wins}–${s.losses}`} sub={span ? `Last ${span} matches` : 'This season'} accent="var(--color-volt)" />
        <Tile k="Win rate" v={<span data-testid="span-winrate">{pct(s.winRate)}</span>} accent="var(--color-acid)" />
        <Tile k="K/D/A" v={`${s.kills}/${s.deaths}/${s.assists}`} sub={`K/D ${s.kd.toFixed(2)}`} />
        <Tile k="Time in matches" v={duration(s.minutes)} sub={`${s.mvps} MVP awards`} accent="var(--color-rage)" />
      </dl>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <Panel title="Skill profile">
          <Radar skills={SKILLS} />
          <p className="mt-2 text-center text-[0.8125rem] text-mist">A demonstration profile on a 0–100 scale.</p>
        </Panel>
        <Panel title="By title" testid="by-title">
          <div role="table" aria-label="Performance by title">
            <div role="row" className="label grid grid-cols-[minmax(0,1.4fr)_3.5rem_minmax(0,1fr)_3.5rem] gap-3 border-b border-line-2 pb-2 text-mist sm:grid-cols-[minmax(0,1.4fr)_4rem_minmax(0,1.2fr)_4rem_4rem]">
              <span role="columnheader">Title</span>
              <span role="columnheader" className="text-right">
                Played
              </span>
              <span role="columnheader">Win rate</span>
              <span role="columnheader" className="text-right">
                K/D
              </span>
              <span role="columnheader" className="text-right max-sm:hidden">
                Rating
              </span>
            </div>
            {titles.map((t) => (
              <div key={t.game.id} role="row" className="grid grid-cols-[minmax(0,1.4fr)_3.5rem_minmax(0,1fr)_3.5rem] items-center gap-3 border-b border-line py-3 sm:grid-cols-[minmax(0,1.4fr)_4rem_minmax(0,1.2fr)_4rem_4rem]" data-title={t.game.id}>
                <span role="cell" className="title text-base leading-[1.05] sm:text-lg" style={{ color: ACCENT_TEXT[t.game.accent] }}>
                  {t.game.title}
                </span>
                <span role="cell" className="nums text-right font-semibold">
                  {t.matches}
                </span>
                <span role="cell">
                  <span className="nums block text-sm font-semibold">
                    {pct(t.winRate, 0)} <span className="font-normal text-mist">· {t.wins}–{t.losses}</span>
                  </span>
                  <span className="mt-1 block">
                    <Meter value={t.winRate} color={ACCENT[t.game.accent]} className="h-1" label={`${t.game.title} win rate`} />
                  </span>
                </span>
                <span role="cell" className="nums text-right font-semibold">
                  {t.kd.toFixed(2)}
                </span>
                <span role="cell" className="nums text-right text-mist max-sm:hidden">
                  {t.rating.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <Panel title="By mode">
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {modes.map((m) => (
            <li key={m.mode} className="bg-abyss p-4 shadow-[inset_0_0_0_1px_var(--color-line)]">
              <p className="label text-mist">{m.mode}</p>
              <p className="figure mt-1 text-3xl">
                {m.wins}
                <span className="px-1 text-dim">–</span>
                {m.losses}
              </p>
              <div className="mt-2 flex h-2 gap-0.5" role="img" aria-label={`${m.mode}: ${m.wins} wins, ${m.losses} losses`}>
                <span className="bg-acid" style={{ flex: m.wins || 0.01 }} />
                <span className="bg-white/15" style={{ flex: m.losses || 0.01 }} />
              </div>
              <p className="mt-2 text-sm text-mist">
                {m.matches} matches · rating {m.rating.toFixed(2)}
              </p>
            </li>
          ))}
        </ul>
      </Panel>
      <ConceptNote>Generated statistics for a made-up season. They are not measurements of real play.</ConceptNote>
    </div>
  );
}
