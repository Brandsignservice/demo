// Section J: the closing tagline and the footer. Links that would lead to pages a real company has open
// dialogs that say plainly what Oblivion is.
import { useId, useState, type FormEvent } from 'react';
import { useOverlay } from '../components/esports/Overlays';
import { Glitch } from '../components/fx/Glitch';
import { Icon } from '../components/ui/Icon';
import { ConceptNote, Dialog, Field } from '../components/ui/kit';
import { Logo } from '../components/ui/Logo';
import { Picture } from '../components/ui/Picture';
import { PHOTO_CREDITS } from '../data/credits';
import { GAMES } from '../data/games';
import { PLAYERS } from '../data/players';
import { FEATURED_TEAMS } from '../data/teams';
import { TOURNAMENTS } from '../data/tournaments';
import { Link, scrollToId, useRouter } from '../lib/router';
import { useToast } from '../store/toast';
import { Reveal } from './parts';

type Info = null | { kind: 'about' | 'contact' | 'credits' | 'privacy' | 'terms' } | { kind: 'social'; name: string };

const COPY: Record<'about' | 'privacy' | 'terms', { title: string; body: string[] }> = {
  about: {
    title: 'About Oblivion',
    body: [
      'Oblivion is a fictional gaming and esports brand, designed and built as a portfolio concept.',
      'It imagines a single home for competitive players: original games, a tournament circuit, team and player rankings, and a personal hub.',
      'Nothing here is real. The six games, eight teams, thirty-two players, every tournament, statistic, prize pool and match result were invented for the demonstration.',
      'The match center replays scripted simulations. It is not a broadcast and it does not show live competition.',
    ],
  },
  privacy: {
    title: 'Privacy',
    body: [
      'This website does not collect, send or sell personal information. There are no accounts, no analytics and no tracking.',
      'The registration and contact forms check what you type in the page. Email addresses and messages are discarded immediately and never leave your browser.',
      'To make the demonstration feel continuous, your callsign, chosen title and role, tournament entries, votes and achievement progress are kept in your browser’s local storage. You can clear them from Settings in the player hub.',
    ],
  },
  terms: {
    title: 'Terms',
    body: [
      'Oblivion is a demonstration. No game can be downloaded, no tournament can be entered and no prize exists.',
      'Team, player and tournament names are invented. Any resemblance to real organisations or people is coincidental.',
      'Artwork of the hero character and two of the game covers is AI-generated; the remaining photography is credited under Image credits.',
    ],
  },
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function ContactForm({ onClose }: { onClose: () => void }) {
  const uid = useId();
  const toast = useToast();
  const [v, setV] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState<Partial<Record<'name' | 'email' | 'message', string>>>({});
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const check = (x = v) => {
    const e: typeof errors = {};
    if (x.name.trim().length < 2) e.name = 'Enter your name.';
    if (!x.email.trim()) e.email = 'Enter an email address.';
    else if (!EMAIL.test(x.email.trim())) e.email = 'That address is missing an @ or a domain.';
    if (x.message.trim().length < 10) e.message = 'Write at least ten characters.';
    return e;
  };
  const set = (k: keyof typeof v, value: string) => {
    const next = { ...v, [k]: value };
    setV(next);
    if (tried) setErrors(check(next));
  };
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTried(true);
    const found = check();
    setErrors(found);
    const first = (['name', 'email', 'message'] as const).find((k) => found[k]);
    if (first) return e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    setSent(true);
    toast('Message checked — nothing was sent', 'info');
  };
  if (sent)
    return (
      <div role="status">
        <span className="grid h-14 w-14 place-items-center bg-acid text-void">
          <Icon name="check" className="h-7 w-7" strokeWidth={2.6} />
        </span>
        <p className="title mt-5 text-2xl">Received, {v.name.trim().split(' ')[0]}.</p>
        <p className="mt-2 text-mist">Your message passed every check. Because Oblivion is a concept, it was not sent or stored and nobody will reply.</p>
        <button type="button" onClick={onClose} className="btn btn-volt btn-sm ml-1 mt-6">
          Close
        </button>
      </div>
    );
  return (
    <form noValidate onSubmit={submit} className="grid grid-cols-1 gap-4">
      <p className="text-mist">A fictional contact point: Oblivion HQ, Arena District (not a real address) · hello@oblivion.example</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Name" htmlFor={`${uid}-n`} error={errors.name}>
          <input id={`${uid}-n`} name="name" autoComplete="off" className="field" value={v.name} onChange={(e) => set('name', e.target.value)} aria-invalid={errors.name ? true : undefined} aria-describedby={errors.name ? `${uid}-n-error` : undefined} />
        </Field>
        <Field label="Email" htmlFor={`${uid}-e`} error={errors.email}>
          <input id={`${uid}-e`} name="email" type="email" autoComplete="off" className="field" value={v.email} onChange={(e) => set('email', e.target.value)} aria-invalid={errors.email ? true : undefined} aria-describedby={errors.email ? `${uid}-e-error` : undefined} />
        </Field>
      </div>
      <Field label="Message" htmlFor={`${uid}-m`} error={errors.message}>
        <textarea id={`${uid}-m`} name="message" rows={4} maxLength={600} className="field resize-y" value={v.message} onChange={(e) => set('message', e.target.value)} aria-invalid={errors.message ? true : undefined} aria-describedby={errors.message ? `${uid}-m-error` : undefined} />
      </Field>
      <div className="flex flex-wrap items-center justify-between gap-3 pl-1">
        <button type="submit" className="btn btn-volt btn-sm">
          Send message
        </button>
        <p className="label text-mist">Nothing is sent or stored</p>
      </div>
    </form>
  );
}

export function Footer() {
  const { navigate } = useRouter();
  const { open } = useOverlay();
  const [info, setInfo] = useState<Info>(null);
  const [last, setLast] = useState<Exclude<Info, null>>({ kind: 'about' });
  const show = (x: Exclude<Info, null>) => {
    setLast(x);
    setInfo(x);
  };
  const shown = info ?? last;
  const title = shown.kind === 'social' ? shown.name : shown.kind === 'contact' ? 'Contact' : shown.kind === 'credits' ? 'Image credits' : COPY[shown.kind].title;
  const link = 'inline-flex min-h-9 items-center text-left text-[0.9375rem] text-mist transition-colors hover:text-acid';
  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToId(id);
  };

  return (
    <footer className="relative isolate overflow-clip bg-void">
      {/* the last word */}
      <div className="relative isolate overflow-hidden border-y border-line py-[clamp(4.5rem,10vw,9rem)]">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
          <Picture src="/images/moon" alt="" sizes="100vw" className="absolute left-[34%] top-1/2 h-[150%] w-auto max-w-none -translate-y-1/2 opacity-70 mix-blend-screen max-lg:left-[5%]" />
          <div className="glow-rage absolute -right-[5%] top-0 h-full w-[55%] opacity-40" />
          <div className="gridlines absolute inset-0 opacity-40 [mask-image:linear-gradient(to_right,#000,transparent_70%)]" />
        </div>
        <div className="wrap">
          <Reveal>
            <p className="label text-acid">Oblivion · Season 04</p>
            <p className="display mt-4 text-[clamp(3.6rem,13vw,12rem)]">
              <span className="block">Enter the</span>
              <span className="block">
                <Glitch text="next level." hover className="text-volt" />
              </span>
            </p>
            <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3 pl-1.5">
              <Link to="/hub" className="btn btn-volt btn-lg">
                Open the player hub <Icon name="arrowRight" className="go h-5 w-5" />
              </Link>
              <a href="#join" onClick={go('join')} className="btn btn-line btn-lg">
                Claim a callsign
              </a>
            </div>
          </Reveal>
        </div>
      </div>

      <div className="wrap pb-8 pt-[clamp(3rem,6vw,5rem)]">
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-7">
          <div>
            <h2 className="label text-bone">Games</h2>
            <ul className="mt-3">
              {GAMES.map((g) => (
                <li key={g.id}>
                  <button type="button" onClick={() => open({ kind: 'game', id: g.id })} className={link}>
                    {g.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="label text-bone">Tournaments</h2>
            <ul className="mt-3">
              {TOURNAMENTS.slice(0, 4).map((t) => (
                <li key={t.id}>
                  <button type="button" onClick={() => open({ kind: 'tournament', id: t.id })} className={link}>
                    {t.name}
                  </button>
                </li>
              ))}
              <li>
                <a href="#tournaments" onClick={go('tournaments')} className={`${link} !text-acid`}>
                  All tournaments
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="label text-bone">Players</h2>
            <ul className="mt-3">
              <li>
                <a href="#players" onClick={go('players')} className={link}>
                  Rankings
                </a>
              </li>
              {PLAYERS.slice(0, 3).map((p) => (
                <li key={p.id}>
                  <button type="button" onClick={() => open({ kind: 'player', id: p.id })} className={link}>
                    #{p.rank} {p.handle}
                  </button>
                </li>
              ))}
              <li>
                <a href="#matches" onClick={go('matches')} className={link}>
                  Match center
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="label text-bone">Teams</h2>
            <ul className="mt-3">
              {FEATURED_TEAMS.map((t) => (
                <li key={t.id}>
                  <button type="button" onClick={() => open({ kind: 'team', id: t.id })} className={link}>
                    {t.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="label text-bone">Community</h2>
            <ul className="mt-3">
              <li>
                <a href="#community" onClick={go('community')} className={link}>
                  Discussions and events
                </a>
              </li>
              <li>
                <a href="#join" onClick={go('join')} className={link}>
                  Join the universe
                </a>
              </li>
              <li>
                <Link to="/hub" className={link}>
                  Player hub
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="label text-bone">About</h2>
            <ul className="mt-3">
              <li>
                <button type="button" onClick={() => show({ kind: 'about' })} className={link}>
                  About Oblivion
                </button>
              </li>
              <li>
                <a href="#universe" onClick={go('universe')} className={link}>
                  The universe
                </a>
              </li>
              <li>
                <button type="button" onClick={() => show({ kind: 'credits' })} className={link}>
                  Image credits
                </button>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="label text-bone">Contact</h2>
            <ul className="mt-3">
              <li>
                <button type="button" onClick={() => show({ kind: 'contact' })} className={link}>
                  Contact us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => show({ kind: 'privacy' })} className={link}>
                  Privacy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => show({ kind: 'terms' })} className={link}>
                  Terms
                </button>
              </li>
            </ul>
          </div>
        </nav>

        <div className="mt-12 flex flex-col gap-6 border-t border-line pt-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Logo />
            <ul className="flex flex-wrap gap-1.5" aria-label="Social links">
              {['Discord', 'Twitch', 'YouTube', 'X'].map((s) => (
                <li key={s}>
                  <button type="button" onClick={() => show({ kind: 'social', name: s })} className="chip">
                    {s} <Icon name="arrowUpRight" className="h-3 w-3" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <button type="button" onClick={() => navigate('/')} className={`${link} self-start lg:self-auto`}>
            Back to the top <Icon name="arrowUp" className="ml-1.5 h-4 w-4" />
          </button>
        </div>

        <ConceptNote className="mt-8 max-w-4xl">Oblivion is a fictional brand created for a design portfolio. Games, tournaments, player rankings, statistics and match results are demonstration content, and the match center shows scripted simulations rather than live play.</ConceptNote>
        <p className="mt-4 text-[0.8125rem] text-mist">© 2026 Oblivion — a concept, not a company.</p>
      </div>

      {/* the name, as large as the page allows */}
      <p className="display hollow pointer-events-none -mb-[0.13em] select-none whitespace-nowrap text-center text-[25.5vw] leading-[0.8] opacity-40 [-webkit-text-stroke-width:1px]" aria-hidden>
        Oblivion
      </p>

      <Dialog open={info !== null} onClose={() => setInfo(null)} title={title} width={shown.kind === 'social' ? 'sm:max-w-md' : 'sm:max-w-xl'}>
        {(shown.kind === 'about' || shown.kind === 'privacy' || shown.kind === 'terms') && (
          <div className="grid grid-cols-1 gap-3.5 leading-relaxed text-mist">
            {COPY[shown.kind].body.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>
        )}
        {shown.kind === 'contact' && <ContactForm key={String(info !== null)} onClose={() => setInfo(null)} />}
        {shown.kind === 'social' && (
          <div>
            <p className="leading-relaxed text-mist">Oblivion is a concept brand, so there is no {shown.name} channel to visit. Everything there is to explore lives on this site.</p>
            <div className="mt-6 flex flex-wrap justify-end gap-4 pr-1">
              <button type="button" onClick={() => setInfo(null)} className="btn btn-line btn-sm">
                Close
              </button>
              <Link to="/hub" className="btn btn-volt btn-sm">
                Open the player hub
              </Link>
            </div>
          </div>
        )}
        {shown.kind === 'credits' && (
          <div className="leading-relaxed text-mist">
            <p>The hero character and the cover art for Titanfront Zero and Void Racing are AI-generated. Team crests, player avatars, icons and interface graphics are drawn in code.</p>
            <p className="mt-3">The other photographs are by these photographers, shared on Unsplash under the Unsplash License:</p>
            <ul className="mt-4 divide-y divide-line">
              {PHOTO_CREDITS.map((c) => (
                <li key={c.page}>
                  <a href={c.page} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center justify-between gap-4 py-2 text-bone hover:text-acid">
                    <span>
                      {c.name} <span className="text-mist">· {c.what}</span>
                    </span>
                    <span className="label flex flex-none items-center gap-1 text-mist">
                      Unsplash <Icon name="arrowUpRight" className="h-3 w-3" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Dialog>
    </footer>
  );
}
