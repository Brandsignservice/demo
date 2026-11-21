// Section I: registration. A validated form with a live player card beside it. Nothing is sent: the callsign,
// title and role are kept in the browser for the hub, and the email address is checked and then discarded.
import { useId, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AVATAR_TINTS, Avatar } from '../components/esports/Crest';
import { Glitch } from '../components/fx/Glitch';
import { Icon } from '../components/ui/Icon';
import { Brackets, ConceptNote, Field, SNAP } from '../components/ui/kit';
import { Picture } from '../components/ui/Picture';
import { ACCENT_TEXT, GAMES, game, type GameId } from '../data/games';
import { PLAYERS, ROLES, type Role } from '../data/players';
import { hash01 } from '../lib/format';
import { Link } from '../lib/router';
import { useDemo } from '../store/demo';
import { useToast } from '../store/toast';
import { Reveal, SectionHead } from './parts';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
type Errors = Partial<Record<'username' | 'email' | 'game' | 'role', string>>;
interface Values {
  username: string;
  email: string;
  game: GameId | '';
  role: Role | '';
}

export function validateJoin(v: Values): Errors {
  const e: Errors = {};
  const name = v.username.trim();
  if (!name) e.username = 'Choose a callsign.';
  else if (name.length < 3 || name.length > 16) e.username = 'Use between 3 and 16 characters.';
  else if (!/^[a-zA-Z0-9_-]+$/.test(name)) e.username = 'Letters, numbers, hyphens and underscores only.';
  else if (PLAYERS.some((p) => p.handle === name.toUpperCase())) e.username = `${name.toUpperCase()} is already on the ladder. Try another.`;
  if (!v.email.trim()) e.email = 'Enter an email address.';
  else if (!EMAIL.test(v.email.trim())) e.email = 'That address is missing an @ or a domain, for example you@example.com.';
  if (!v.game) e.game = 'Pick the title you play most.';
  if (!v.role) e.role = 'Pick the role you prefer.';
  return e;
}

function PlayerCard({ handle, gameId, role, tint, live }: { handle: string; gameId: GameId | ''; role: Role | ''; tint: number; live: boolean }) {
  const g = gameId ? game(gameId) : null;
  const name = handle.trim().toUpperCase() || 'YOUR CALLSIGN';
  const serial = String(Math.floor(hash01(name) * 900000) + 100000);
  return (
    <div className="relative mx-auto w-full max-w-[24rem]" data-testid="player-card" data-live={live}>
      <div className="cut relative isolate overflow-hidden bg-panel [--c:26px]" style={{ ['--edge' as string]: live ? 'var(--color-acid)' : 'var(--color-line-2)' }}>
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
          {g && <Picture src={g.cover} alt="" sizes="380px" className="h-full w-full object-cover opacity-30" />}
          <div className="absolute inset-0 bg-gradient-to-b from-panel/40 via-panel/80 to-panel" />
          <div className="scan absolute inset-0" />
        </div>
        <div className="flex items-center justify-between px-5 pt-5">
          <p className="label text-mist">Oblivion · player card</p>
          <p className={`tag ${live ? 'tag-solid' : 'tag-plain'}`}>{live ? 'Registered' : 'Preview'}</p>
        </div>
        <div className="px-5 pb-6 pt-8">
          <Avatar handle={name} color={AVATAR_TINTS[tint]} className="h-28 w-28" label="Your generated avatar" />
          <p className="label mt-6 text-mist">Callsign</p>
          <p className="display break-all text-[clamp(2.4rem,9vw,3.4rem)]" data-testid="card-handle">
            {live ? <Glitch text={name} /> : name}
          </p>
          <dl className="mt-5 grid grid-cols-2 gap-3">
            <div>
              <dt className="label text-mist">Main title</dt>
              <dd className="title mt-1 text-lg" style={{ color: g ? ACCENT_TEXT[g.accent] : undefined }} data-testid="card-game">
                {g ? g.title : '—'}
              </dd>
            </div>
            <div>
              <dt className="label text-mist">Role</dt>
              <dd className="title mt-1 text-lg" data-testid="card-role">
                {role || '—'}
              </dd>
            </div>
            <div>
              <dt className="label text-mist">Level</dt>
              <dd className="figure mt-1 text-2xl">01</dd>
            </div>
            <div>
              <dt className="label text-mist">Serial</dt>
              <dd className="nums mt-1 font-mono text-sm tracking-widest text-mist">OBL-{serial}</dd>
            </div>
          </dl>
        </div>
        <div className="hazard h-2 text-volt/60" aria-hidden />
      </div>
      <div className="absolute -inset-3 -z-10">
        <Brackets className={live ? 'text-acid' : 'text-line-2'} size={16} />
      </div>
    </div>
  );
}

export function Join() {
  const { state, dispatch } = useDemo();
  const toast = useToast();
  const uid = useId();
  const [v, setV] = useState<Values>({ username: '', email: '', game: '', role: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [tried, setTried] = useState(false);
  const [editing, setEditing] = useState(false);
  const done = state.profile.registered && !editing;

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    const next = { ...v, [key]: value };
    setV(next);
    if (tried) setErrors(validateJoin(next));
  };
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTried(true);
    const found = validateJoin(v);
    setErrors(found);
    const first = (['username', 'email', 'game', 'role'] as const).find((k) => found[k]);
    if (first) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    dispatch({ type: 'join', handle: v.username, game: v.game as GameId, role: v.role as Role });
    toast('Callsign registered — a demo, nothing was sent');
    setEditing(false);
    setTried(false);
    setV({ username: '', email: '', game: '', role: '' });
  };

  return (
    <section id="join" className="relative isolate overflow-clip bg-void py-[clamp(5rem,10vw,9rem)]" aria-labelledby="join-title">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <Picture src="/images/env-ring" alt="" sizes="100vw" className="h-full w-full object-cover opacity-25 [mask-image:radial-gradient(ellipse_at_70%_40%,#000,transparent_70%)]" />
        <div className="glow-volt absolute -left-[10%] bottom-0 h-[60%] w-[55%] opacity-40" />
      </div>
      <div className="wrap grid grid-cols-1 gap-x-12 gap-y-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SectionHead id="join-title" n="09" name="Join the universe" lines={['Claim your', 'callsign.']} accent={1}>
            <p>Register a player card and step into the hub: your profile, your matches, your tournaments. It takes four fields.</p>
          </SectionHead>

          <AnimatePresence mode="wait" initial={false}>
            {done ? (
              <motion.div key="done" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: SNAP }} className="cut mt-9 bg-panel p-6 [--c:22px] [--edge:var(--color-acid)] sm:p-8" role="status" data-testid="join-done">
                <span className="grid h-14 w-14 place-items-center bg-acid text-void">
                  <Icon name="check" className="h-7 w-7" strokeWidth={2.6} />
                </span>
                <h3 className="display mt-5 text-[clamp(2.6rem,7vw,4.4rem)]">
                  Welcome, <span className="text-acid">{state.profile.handle}</span>.
                </h3>
                <p className="mt-3 max-w-xl leading-relaxed text-mist">Your player card is live in this browser. This is a demonstration: no account was created, no email was sent, and the address you typed was not kept.</p>
                <div className="mt-7 flex flex-wrap gap-x-5 gap-y-3 pl-1">
                  <Link to="/hub" className="btn btn-volt btn-lg">
                    Open your hub <Icon name="arrowRight" className="go h-5 w-5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setV({ username: state.profile.handle, email: '', game: state.profile.game, role: state.profile.role });
                      setEditing(true);
                    }}
                    className="btn btn-line btn-lg"
                    data-testid="join-edit"
                  >
                    Change details
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.form key="form" noValidate onSubmit={submit} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: SNAP }} className="cut mt-9 grid grid-cols-1 gap-5 bg-panel p-5 [--c:22px] sm:p-8" data-testid="join-form">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Field label="Username" htmlFor={`${uid}-username`} error={errors.username} hint="3–16 characters. This becomes your callsign.">
                    <input id={`${uid}-username`} name="username" className="field uppercase placeholder:normal-case" placeholder="e.g. Nightjar" autoComplete="off" maxLength={24} value={v.username} onChange={(e) => set('username', e.target.value)} aria-invalid={errors.username ? true : undefined} aria-describedby={errors.username ? `${uid}-username-error` : undefined} />
                  </Field>
                  <Field label="Email" htmlFor={`${uid}-email`} error={errors.email} hint="Checked for format only. Never stored or sent.">
                    <input id={`${uid}-email`} name="email" type="email" inputMode="email" className="field" placeholder="you@example.com" autoComplete="off" value={v.email} onChange={(e) => set('email', e.target.value)} aria-invalid={errors.email ? true : undefined} aria-describedby={errors.email ? `${uid}-email-error` : undefined} />
                  </Field>
                </div>

                <Field label="Preferred game" htmlFor={`${uid}-game`} error={errors.game}>
                  <select id={`${uid}-game`} name="game" className="field" value={v.game} onChange={(e) => set('game', e.target.value as GameId | '')} aria-invalid={errors.game ? true : undefined} aria-describedby={errors.game ? `${uid}-game-error` : undefined}>
                    <option value="">Choose a title</option>
                    {GAMES.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.title} — {g.genre}
                      </option>
                    ))}
                  </select>
                </Field>

                <fieldset>
                  <legend className="label mb-2 text-mist">Gaming role</legend>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Gaming role" aria-invalid={errors.role ? true : undefined} aria-describedby={errors.role ? `${uid}-role-error` : undefined}>
                    {ROLES.map((r, i) => {
                      const on = v.role === r.id;
                      return (
                        <button key={r.id} type="button" role="radio" name={i === 0 ? 'role' : undefined} aria-checked={on} onClick={() => set('role', r.id)} className={`p-3 text-left transition-colors ${on ? 'bg-acid text-void' : 'bg-abyss text-bone shadow-[inset_0_0_0_1px_var(--color-line-2)] hover:bg-panel-2'}`} data-role={r.id}>
                          <span className="title block text-lg">{r.id}</span>
                          <span className={`block text-[0.8125rem] leading-snug ${on ? 'text-void/80' : 'text-mist'}`}>{r.text}</span>
                        </button>
                      );
                    })}
                  </div>
                  {errors.role && (
                    <p id={`${uid}-role-error`} role="alert" className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-rage-hi">
                      <Icon name="info" className="mt-0.5 h-4 w-4 flex-none" /> {errors.role}
                    </p>
                  )}
                </fieldset>

                <div className="flex flex-wrap items-center justify-between gap-4 pl-1">
                  <div className="flex flex-wrap gap-4">
                    <button type="submit" className="btn btn-volt btn-lg">
                      <span className="max-[360px]:hidden">Create my player card</span>
                      <span className="hidden max-[360px]:inline">Create my card</span> <Icon name="arrowRight" className="go h-5 w-5" />
                    </button>
                    {editing && (
                      <button type="button" onClick={() => setEditing(false)} className="btn btn-ghost">
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
                <ConceptNote>A demo registration. Your callsign, title and role are saved in this browser only; the email address is validated and then discarded.</ConceptNote>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        <Reveal className="lg:col-span-5 lg:pt-24" delay={0.15} y={36}>
          <div className="lg:sticky lg:top-28">
            <PlayerCard handle={done ? state.profile.handle : v.username} gameId={done ? state.profile.game : v.game} role={done ? state.profile.role : v.role} tint={state.profile.tint} live={done} />
            <p className="label mt-8 text-center text-mist">{done ? 'Your card is saved in this browser' : 'Your card updates as you type'}</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
