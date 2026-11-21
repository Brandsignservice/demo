// Sections G and H: the (fictional) numbers, then the community: discussions, events, feats and the players on the rise.
import { AnimatePresence, motion } from 'framer-motion';
import { Avatar } from '../components/esports/Crest';
import { useOverlay } from '../components/esports/Overlays';
import { Icon, type IconName } from '../components/ui/Icon';
import { ConceptNote, CountUp, SNAP } from '../components/ui/kit';
import { Picture } from '../components/ui/Picture';
import { EVENTS, FEATS, RISING, STATS, THREADS, type Feat } from '../data/community';
import { ACCENT_TEXT, game } from '../data/games';
import { player } from '../data/players';
import { team } from '../data/teams';
import { compact, dayOfMonth, monthShort, number, time12 } from '../lib/format';
import { useDemo } from '../store/demo';
import { useToast } from '../store/toast';
import { Reveal, SectionHead } from './parts';

/* ------------------------------------------------------------ G · numbers */
export function Stats() {
  return (
    <section id="stats" className="relative isolate overflow-clip bg-void py-[clamp(4.5rem,9vw,8rem)]" aria-labelledby="stats-title">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <Picture src="/images/env-trails" alt="" sizes="100vw" className="h-full w-full object-cover opacity-25 [mask-image:linear-gradient(to_bottom,transparent,#000_35%,#000_65%,transparent)]" />
        <div className="absolute inset-0 bg-volt/20 mix-blend-color" />
      </div>
      <div className="wrap">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="stats-title" className="label flex items-center gap-3 text-mist">
            <span className="bg-acid px-1.5 py-0.5 text-void">LV.07</span>
            <span className="h-px w-10 bg-line-2" aria-hidden /> The universe in numbers
          </h2>
          <p className="tag tag-gold" data-testid="stats-note">
            Fictional demonstration statistics
          </p>
        </div>
        <dl className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
          {STATS.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08}>
              <div className="relative border-l-2 pl-4 sm:pl-6" style={{ borderColor: ['#8b47ff', '#ff2e4d', '#b4ff39', '#8b47ff'][i] }} data-testid="stat">
                <dd className="figure flex items-baseline text-[clamp(3.6rem,10vw,8.5rem)]">
                  <CountUp value={s.value} duration={2} />
                  <span className="text-[0.5em]" style={{ color: ['#b79aff', '#ff7088', '#b4ff39', '#b79aff'][i] }}>
                    {s.suffix}
                  </span>
                </dd>
                <dt className="title mt-2 text-[clamp(1.05rem,2vw,1.5rem)]">{s.label}</dt>
                <p className="mt-1 text-sm text-mist">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </dl>
        <p className="mt-8 text-[0.8125rem] text-mist">These figures are invented to show how the section would look. Oblivion has no members, teams, tournaments or matches.</p>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------- H · community */
const FEAT_ICON: Record<Feat['kind'], IconName> = { streak: 'flame', rank: 'trend', title: 'crown', record: 'bolt' };

export function Community() {
  const { state, dispatch } = useDemo();
  const { open } = useOverlay();
  const toast = useToast();

  return (
    <section id="community" className="relative isolate overflow-clip bg-abyss py-[clamp(5rem,10vw,9rem)]" aria-labelledby="community-title">
      <div className="glow-volt pointer-events-none absolute -right-[10%] top-0 -z-10 h-[45%] w-[50%] opacity-35" aria-hidden />
      <div className="wrap">
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <SectionHead className="lg:col-span-7" id="community-title" n="08" name="Community" lines={['This is more', 'than a game.']} accent={1}>
            <p>Strategy threads at three in the morning, watch parties, scrim nights and the small wins nobody outside the squad will ever understand.</p>
          </SectionHead>
          <Reveal className="relative lg:col-span-5" delay={0.2}>
            <div className="cut-clip relative aspect-[16/10] overflow-hidden [--c:24px]">
              <Picture src="/images/crowd" alt="Silhouettes of a crowd in front of a wall of magenta light" sizes="(min-width: 1024px) 520px, 100vw" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-void/90 via-transparent to-transparent" />
              <div className="scan absolute inset-0" />
              <p className="label absolute bottom-4 left-4 right-4 flex items-center justify-between text-bone">
                <span>Community stage</span>
                <span className="text-acid">Concept imagery</span>
              </p>
            </div>
          </Reveal>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* discussions */}
          <Reveal className="lg:col-span-5" y={32}>
            <div className="cut h-full bg-panel p-5 [--c:20px] sm:p-6">
              <h3 className="title flex items-center gap-2.5 text-2xl">
                <Icon name="message" className="h-5 w-5 text-volt-hi" /> Discussions
              </h3>
              <ul className="mt-4 grid grid-cols-1 gap-2" data-testid="threads">
                {THREADS.map((th) => {
                  const voted = state.votes.includes(th.id);
                  const votes = th.votes + (voted ? 1 : 0);
                  return (
                    <li key={th.id} className="flex items-stretch gap-3 bg-abyss p-2.5 shadow-[inset_0_0_0_1px_var(--color-line)]" data-thread={th.id}>
                      <button type="button" aria-pressed={voted} aria-label={`Upvote: ${th.title}`} onClick={() => dispatch({ type: 'thread/vote', id: th.id })} className={`grid w-14 flex-none place-items-center py-1.5 transition-colors ${voted ? 'bg-acid text-void' : 'bg-white/6 text-mist hover:text-bone'}`}>
                        <Icon name="arrowUp" className="h-4 w-4" strokeWidth={2.4} />
                        <span className="figure text-lg" data-testid="votes">
                          {number(votes)}
                        </span>
                      </button>
                      <div className="min-w-0 flex-1 py-0.5">
                        <p className="font-semibold leading-snug">{th.title}</p>
                        <p className="label mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-mist">
                          <span style={{ color: th.game === 'general' ? undefined : ACCENT_TEXT[game(th.game).accent] }}>{th.game === 'general' ? 'General' : game(th.game).title}</span>
                          <span>by {th.author}</span>
                          <span>{th.replies} replies</span>
                          {th.hot && <span className="text-rage-hi">Hot</span>}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </Reveal>

          {/* events */}
          <Reveal className="lg:col-span-4" delay={0.08} y={32}>
            <div className="cut h-full bg-panel p-5 [--c:20px] sm:p-6">
              <h3 className="title flex items-center gap-2.5 text-2xl">
                <Icon name="calendar" className="h-5 w-5 text-volt-hi" /> Gaming events
              </h3>
              <div className="relative mt-4 aspect-[16/7] overflow-hidden">
                <Picture src="/images/stage" alt="A performer on a dark stage under green spotlights" sizes="(min-width: 1024px) 420px, 100vw" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-panel to-transparent" />
              </div>
              <ul className="mt-3 grid grid-cols-1 gap-2" data-testid="events">
                {EVENTS.map((ev) => {
                  const going = state.rsvps.includes(ev.id);
                  return (
                    <li key={ev.id} className="flex items-center gap-3 bg-abyss p-2.5 shadow-[inset_0_0_0_1px_var(--color-line)]" data-event={ev.id}>
                      <p className="grid w-12 flex-none place-items-center text-center">
                        <span className="label text-mist">{monthShort(ev.date)}</span>
                        <span className="figure text-2xl">{dayOfMonth(ev.date)}</span>
                      </p>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold leading-snug">
                          {ev.name}
                        </p>
                        <p className="label mt-1 text-mist">
                          {ev.kind} · {time12(ev.time)} · <span data-testid="going">{compact(ev.going + (going ? 1 : 0))}</span> going
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-pressed={going}
                        aria-label={going ? `Cancel RSVP for ${ev.name}` : `RSVP to ${ev.name}`}
                        onClick={() => {
                          dispatch({ type: 'event/rsvp', id: ev.id });
                          toast(going ? 'RSVP removed' : 'You are on the list — simulated', going ? 'info' : 'ok');
                        }}
                        className={`label grid h-10 flex-none place-items-center px-3 transition-colors ${going ? 'bg-acid text-void' : 'bg-white/6 text-bone hover:bg-white/12'}`}
                      >
                        {going ? 'Going' : 'RSVP'}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </Reveal>

          {/* feats and rankings */}
          <Reveal className="lg:col-span-3" delay={0.16} y={32}>
            <div className="grid grid-cols-1 h-full content-start gap-5">
              <div className="cut bg-panel p-5 [--c:20px]">
                <h3 className="title flex items-center gap-2.5 text-xl">
                  <Icon name="medal" className="h-5 w-5 text-volt-hi" /> Player achievements
                </h3>
                <ul className="mt-3 grid grid-cols-1 gap-3" data-testid="feats">
                  <AnimatePresence initial={false}>
                    {FEATS.slice(0, 4).map((f) => {
                      const p = player(f.handle.toLowerCase());
                      return (
                        <motion.li key={f.id} layout transition={{ duration: 0.3, ease: SNAP }} className="flex items-start gap-3 text-[0.9375rem] leading-snug">
                          <span className="mt-0.5 grid h-7 w-7 flex-none place-items-center bg-white/6 text-acid">
                            <Icon name={FEAT_ICON[f.kind]} className="h-4 w-4" />
                          </span>
                          <span>
                            {p ? (
                              <button type="button" onClick={() => open({ kind: 'player', id: p.id })} className="inline-flex min-h-6 items-center font-bold text-bone underline-offset-4 hover:underline">
                                {f.handle}
                              </button>
                            ) : (
                              <span className="font-bold">{f.handle}</span>
                            )}{' '}
                            <span className="text-mist">{f.text}</span>
                            <span className="label mt-0.5 block text-dim">{f.ago} h ago</span>
                          </span>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
              </div>
              <div className="cut bg-panel p-5 [--c:20px]">
                <h3 className="title flex items-center gap-2.5 text-xl">
                  <Icon name="trend" className="h-5 w-5 text-volt-hi" /> Rising this week
                </h3>
                <ol className="mt-3 grid grid-cols-1 gap-1.5" data-testid="rising">
                  {RISING.map((p) => (
                    <li key={p.id}>
                      <button type="button" onClick={() => open({ kind: 'player', id: p.id })} className="flex w-full items-center gap-3 p-1.5 text-left transition-colors hover:bg-white/6">
                        <Avatar handle={p.handle} color={team(p.teamId).color} className="h-9 w-9" />
                        <span className="title min-w-0 flex-1 truncate text-lg">{p.handle}</span>
                        <span className="label flex items-center gap-1 text-acid">
                          <Icon name="arrowUp" className="h-3 w-3" strokeWidth={2.4} />
                          {p.delta}
                        </span>
                        <span className="figure w-9 text-right text-lg text-mist">#{p.rank}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </Reveal>
        </div>
        <ConceptNote className="mt-6">Discussions, events and achievements are written for the concept. Votes and RSVPs are kept only in this browser.</ConceptNote>
      </div>
    </section>
  );
}
