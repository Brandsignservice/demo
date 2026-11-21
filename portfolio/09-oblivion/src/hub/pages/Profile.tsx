// The profile page: the player card, headline numbers, what is coming up, and the profile editor.
import { useId, useState, type FormEvent } from 'react';
import { TIER_COLOR, achievement } from '../../data/achievements';
import { AVATAR_TINTS, Avatar, Crest } from '../../components/esports/Crest';
import { STATUS_TAG, useOverlay } from '../../components/esports/Overlays';
import { Icon } from '../../components/ui/Icon';
import { ConceptNote, Dialog, Field, Meter } from '../../components/ui/kit';
import { Picture } from '../../components/ui/Picture';
import { ACCENT_TEXT, GAMES, game, type GameId } from '../../data/games';
import { MY_MATCHES, MY_POINTS, streaks, summarise } from '../../data/me';
import { PLAYERS, ROLES, type Role } from '../../data/players';
import { team } from '../../data/teams';
import { STATUS_LABEL, statusOf, tournament } from '../../data/tournaments';
import { dateFriendly, fromNow, number, pct } from '../../lib/format';
import { Link, hubPath } from '../../lib/router';
import { MAX_PINS, levelOf, useDemo, xpOf } from '../../store/demo';
import { useToast } from '../../store/toast';
import { Panel, Tile } from '../parts';

function Editor({ onClose }: { onClose: () => void }) {
  const { state, dispatch } = useDemo();
  const toast = useToast();
  const uid = useId();
  const [v, setV] = useState({ handle: state.profile.handle, game: state.profile.game, role: state.profile.role, tint: state.profile.tint });
  const [error, setError] = useState('');
  const check = (name: string) => {
    const n = name.trim();
    if (n.length < 3 || n.length > 16) return 'Use between 3 and 16 characters.';
    if (!/^[a-zA-Z0-9_-]+$/.test(n)) return 'Letters, numbers, hyphens and underscores only.';
    if (PLAYERS.some((p) => p.handle === n.toUpperCase())) return `${n.toUpperCase()} is already on the ladder. Try another.`;
    return '';
  };
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = check(v.handle);
    setError(found);
    if (found) {
      e.currentTarget.querySelector<HTMLElement>('[name="handle"]')?.focus();
      return;
    }
    dispatch({ type: 'profile', patch: v });
    toast('Profile updated');
    onClose();
  };
  return (
    <form noValidate onSubmit={submit} className="grid grid-cols-1 gap-5" data-testid="editor">
      <div className="flex items-center gap-4">
        <Avatar handle={v.handle || '?'} color={AVATAR_TINTS[v.tint]} className="h-20 w-20" label="Avatar preview" />
        <div>
          <p className="label text-mist">Avatar colour</p>
          <div role="radiogroup" aria-label="Avatar colour" className="mt-2 flex gap-1.5">
            {AVATAR_TINTS.map((c, i) => (
              <button key={c} type="button" role="radio" aria-checked={v.tint === i} aria-label={`Colour ${i + 1}`} onClick={() => setV({ ...v, tint: i })} className={`h-9 w-9 transition-transform ${v.tint === i ? 'scale-110 shadow-[0_0_0_2px_var(--color-void),0_0_0_4px_var(--color-bone)]' : ''}`} style={{ background: c }} data-tint={i} />
            ))}
          </div>
        </div>
      </div>
      <Field label="Callsign" htmlFor={`${uid}-handle`} error={error} hint="The avatar is generated from your callsign.">
        <input
          id={`${uid}-handle`}
          name="handle"
          className="field uppercase"
          autoComplete="off"
          maxLength={24}
          value={v.handle}
          onChange={(e) => {
            setV({ ...v, handle: e.target.value });
            if (error) setError(check(e.target.value));
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${uid}-handle-error` : undefined}
        />
      </Field>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Main title" htmlFor={`${uid}-game`}>
          <select id={`${uid}-game`} name="game" className="field" value={v.game} onChange={(e) => setV({ ...v, game: e.target.value as GameId })}>
            {GAMES.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Role" htmlFor={`${uid}-role`}>
          <select id={`${uid}-role`} name="role" className="field" value={v.role} onChange={(e) => setV({ ...v, role: e.target.value as Role })}>
            {ROLES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.id}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <div className="flex flex-wrap justify-end gap-4 pr-1">
        <button type="button" onClick={onClose} className="btn btn-ghost btn-sm">
          Cancel
        </button>
        <button type="submit" className="btn btn-volt">
          Save profile
        </button>
      </div>
    </form>
  );
}

export function Profile() {
  const { state, dispatch } = useDemo();
  const { open } = useOverlay();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [resetting, setResetting] = useState(false);
  const p = state.profile;
  const g = game(p.game);
  const me = summarise(MY_MATCHES);
  const run = streaks();
  const xp = xpOf(state);
  const lv = levelOf(xp);
  const tint = AVATAR_TINTS[p.tint];
  const entries = state.entries.map((id) => tournament(id)).filter((t) => !!t);
  const invite = state.notices.find((n) => n.invite?.state === 'open');

  return (
    <div className="grid grid-cols-1 gap-5">
      {/* the card */}
      <section aria-label="Player card" className="cut relative isolate overflow-hidden bg-panel [--c:24px] [--edge:var(--color-line-2)]" data-testid="profile-card">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
          <Picture src={g.wide} alt="" sizes="(min-width: 1280px) 1100px, 100vw" className="h-full w-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-r from-panel via-panel/85 to-panel/30" />
          <div className="scan absolute inset-0" />
        </div>
        <div className="grid grid-cols-1 gap-6 p-5 sm:p-8 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-center">
          <div className="relative w-max">
            <Avatar handle={p.handle} color={tint} className="h-28 w-28 sm:h-36 sm:w-36" label="Your avatar" />
            <span className="figure absolute -bottom-2 -right-2 bg-acid px-2 py-0.5 text-xl text-void" data-testid="level">
              LV {lv.level}
            </span>
          </div>
          <div className="min-w-0">
            <p className="label flex flex-wrap items-center gap-x-3 gap-y-1 text-mist">
              <span>{p.role}</span>
              <span style={{ color: ACCENT_TEXT[g.accent] }}>{g.title}</span>
              {p.registered ? <span className="text-acid">Registered</span> : <span>Sample profile</span>}
            </p>
            <h2 className="display break-all text-[clamp(3rem,9vw,6rem)]" data-testid="handle">
              {p.handle}
            </h2>
            {state.teamId ? (
              <button type="button" onClick={() => open({ kind: 'team', id: state.teamId! })} className="mt-1 inline-flex min-h-9 items-center gap-2 font-semibold hover:underline" style={{ color: team(state.teamId).ink }} data-testid="my-team">
                <Crest id={state.teamId} className="h-7 w-7" /> {team(state.teamId).name} · on trial
              </button>
            ) : (
              <p className="mt-1 text-mist" data-testid="my-team">
                Free agent · ladder position #1,482
              </p>
            )}
            <div className="mt-4 max-w-md">
              <p className="label flex items-center justify-between text-mist">
                <span data-testid="xp">{number(xp)} XP</span>
                <span>{number(lv.toNext)} to level {lv.level + 1}</span>
              </p>
              <div className="mt-1.5">
                <Meter value={lv.share} className="h-2" label="Progress to the next level" />
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-4 pl-1 lg:flex-col lg:items-stretch">
            <button type="button" onClick={() => setEditing(true)} className="btn btn-volt btn-sm" data-testid="edit">
              <Icon name="edit" className="h-4 w-4" /> Edit profile
            </button>
            <Link to={hubPath('stats')} className="btn btn-line btn-sm">
              Full statistics
            </Link>
          </div>
        </div>

        {/* pinned badges */}
        <div className="flex flex-wrap items-center gap-3 border-t border-line px-5 py-4 sm:px-8" data-testid="pins">
          <p className="label text-mist">Showcase</p>
          {Array.from({ length: MAX_PINS }, (_, i) => {
            const a = achievement(state.pinned[i] ?? '');
            return a ? (
              <Link key={i} to={hubPath('achievements')} className="flex items-center gap-2 bg-void/70 py-1.5 pl-1.5 pr-3 shadow-[inset_0_0_0_1px_var(--color-line)]" data-pin={a.id}>
                <span className="grid h-8 w-8 place-items-center" style={{ background: TIER_COLOR[a.tier], color: '#07060b' }}>
                  <Icon name={a.icon} className="h-4 w-4" />
                </span>
                <span className="title text-base">{a.name}</span>
              </Link>
            ) : (
              <Link key={i} to={hubPath('achievements')} className="label flex h-11 items-center gap-2 border border-dashed border-line-2 px-3 text-mist hover:text-bone">
                <Icon name="plus" className="h-3.5 w-3.5" /> Pin a badge
              </Link>
            );
          })}
        </div>
      </section>

      <dl className="grid grid-cols-2 gap-2 md:grid-cols-3 2xl:grid-cols-6">
        <Tile k="Season points" v={number(MY_POINTS)} accent="var(--color-volt)" />
        <Tile k="Matches" v={me.matches} sub={`${me.wins} W · ${me.losses} L`} />
        <Tile k="Win rate" v={pct(me.winRate)} accent="var(--color-acid)" />
        <Tile k="K/D ratio" v={me.kd.toFixed(2)} />
        <Tile k="Avg rating" v={me.rating.toFixed(2)} />
        <Tile k="Best streak" v={run.best} sub={run.current ? `${run.current} running` : 'No streak right now'} accent="var(--color-rage)" />
      </dl>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Panel title="Next up" action={<Link to={hubPath('tournaments')} className="label inline-flex min-h-9 items-center gap-1.5 text-acid">All tournaments <Icon name="arrowRight" className="h-3.5 w-3.5" /></Link>} testid="next-up">
          {invite?.invite && (
            <div className="mb-3 bg-volt-deep/60 p-4 shadow-[inset_0_0_0_1px_var(--color-volt)]" data-testid="invite">
              <p className="flex items-center gap-3">
                <Crest id={invite.invite.teamId} className="h-10 w-10" />
                <span>
                  <span className="title block text-lg">{invite.title}</span>
                  <span className="block text-sm text-mist">{invite.body}</span>
                </span>
              </p>
              <div className="mt-3 flex flex-wrap gap-4 pl-1">
                <button
                  type="button"
                  onClick={() => {
                    dispatch({ type: 'invite', id: invite.id, accept: true });
                    toast(`You joined ${team(invite.invite!.teamId).name} on trial`);
                  }}
                  className="btn btn-acid btn-sm"
                  data-testid="invite-accept"
                >
                  Accept
                </button>
                <button
                  type="button"
                  onClick={() => {
                    dispatch({ type: 'invite', id: invite.id, accept: false });
                    toast('Invite declined', 'info');
                  }}
                  className="btn btn-line btn-sm"
                  data-testid="invite-decline"
                >
                  Decline
                </button>
              </div>
            </div>
          )}
          {entries.length === 0 ? (
            <p className="bg-abyss px-4 py-8 text-center text-sm text-mist shadow-[inset_0_0_0_1px_var(--color-line)]">You are not entered in any tournament. Open registrations are waiting on the tournaments page.</p>
          ) : (
            <ul className="grid grid-cols-1 gap-2" data-testid="my-entries">
              {entries.map((t) => {
                const status = statusOf(t, 1);
                return (
                  <li key={t.id}>
                    <button type="button" onClick={() => open({ kind: 'tournament', id: t.id })} className="flex w-full items-center justify-between gap-3 bg-abyss p-3 text-left shadow-[inset_0_0_0_1px_var(--color-line)] transition-colors hover:bg-panel-2">
                      <span className="min-w-0">
                        <span className="title block truncate text-lg">{t.name}</span>
                        <span className="label text-mist">
                          {game(t.game).title} · starts {fromNow(t.start)}
                        </span>
                      </span>
                      <span className={`tag flex-none ${STATUS_TAG[status]}`}>{STATUS_LABEL[status].split(' · ')[0]}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <Panel title="Recent matches" action={<Link to={hubPath('matches')} className="label inline-flex min-h-9 items-center gap-1.5 text-acid">Match history <Icon name="arrowRight" className="h-3.5 w-3.5" /></Link>} testid="recent">
          <ul className="grid grid-cols-1 gap-1.5">
            {MY_MATCHES.slice(0, 5).map((m) => (
              <li key={m.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-3 bg-abyss px-3 py-2 shadow-[inset_0_0_0_1px_var(--color-line)]">
                <span className={`label grid h-8 w-8 place-items-center ${m.win ? 'bg-acid text-void' : 'bg-white/8 text-mist'}`}>{m.win ? 'W' : 'L'}</span>
                <span className="min-w-0">
                  <span className="title block truncate text-base">{m.map}</span>
                  <span className="label block truncate text-mist">
                    {game(m.game).tag} · {m.mode} · {dateFriendly(m.date)}
                  </span>
                </span>
                <span className="figure text-xl">
                  {m.us}
                  <span className="px-0.5 text-dim">:</span>
                  {m.them}
                </span>
                <span className="nums w-12 text-right text-sm text-mist">{m.rating.toFixed(2)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Panel title="Teams you follow" testid="following">
          {state.following.length === 0 ? (
            <p className="text-sm text-mist">You are not following a team yet. Open any team to follow it.</p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {state.following.map((id) => (
                <li key={id}>
                  <button type="button" onClick={() => open({ kind: 'team', id })} className="flex items-center gap-2.5 bg-abyss py-1.5 pl-1.5 pr-4 shadow-[inset_0_0_0_1px_var(--color-line)] transition-colors hover:bg-panel-2">
                    <Crest id={id} className="h-9 w-9" />
                    <span className="title text-lg">{team(id).name}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Demo data" testid="settings">
          <p className="text-sm leading-relaxed text-mist">Your callsign, entries, follows, votes and badge progress are saved in this browser so the concept feels continuous. Start again whenever you like.</p>
          <button type="button" onClick={() => setResetting(true)} className="btn btn-line btn-sm ml-1 mt-4" data-testid="reset">
            <Icon name="restart" className="h-4 w-4" /> Reset demo data
          </button>
        </Panel>
      </div>
      <ConceptNote>A made-up player profile. Statistics, matches and rankings are generated for the demonstration.</ConceptNote>

      <Dialog open={editing} onClose={() => setEditing(false)} title="Edit profile" width="sm:max-w-xl">
        <Editor onClose={() => setEditing(false)} />
      </Dialog>
      <Dialog open={resetting} onClose={() => setResetting(false)} title="Reset the demo?" width="sm:max-w-md">
        <p className="leading-relaxed text-mist">Your callsign, tournament entries, follows, votes, claimed badges and notifications return to the original sample player.</p>
        <div className="mt-6 flex flex-wrap justify-end gap-4 pr-1">
          <button type="button" onClick={() => setResetting(false)} className="btn btn-ghost btn-sm">
            Keep my progress
          </button>
          <button
            type="button"
            onClick={() => {
              dispatch({ type: 'reset' });
              setResetting(false);
              toast('Demo data reset', 'info');
            }}
            className="btn btn-rage"
            data-testid="reset-confirm"
          >
            Reset everything
          </button>
        </div>
      </Dialog>
    </div>
  );
}
