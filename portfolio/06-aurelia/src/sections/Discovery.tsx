import { useId, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Arrow, Check } from '../components/Icons';
import { Picture } from '../components/Picture';
import { useSite } from '../context/Site';
import { DESTINATIONS, MONTHS, MOODS, destination, discover, euro, moodLabel, seasonLabel, type Match, type Mood } from '../data/content';
import { useReveals } from '../hooks/useReveals';
import { gsap } from '../lib/gsap';

const EASE = [0.22, 1, 0.36, 1] as const;

interface Result {
  key: number;
  matches: Match[];
  exact: boolean;
  summary: string;
  month: number;
  mood: Mood | '';
}

export function Discovery() {
  const { openModal } = useSite();
  const uid = useId();
  const root = useRef<HTMLElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const [dest, setDest] = useState('');
  const [mood, setMood] = useState<Mood | ''>('');
  const [month, setMonth] = useState(0);
  const [result, setResult] = useState<Result | null>(null);

  useReveals(root, [], () => {
    gsap.to('[data-compass]', { rotate: 140, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  const explore = (e: FormEvent) => {
    e.preventDefault();
    const found = discover(dest, mood, month);
    const parts = [dest ? destination(dest)?.name : 'anywhere', mood ? moodLabel(mood).toLowerCase() : 'any kind of journey', month ? MONTHS[month - 1] : 'any month'];
    setResult({ key: Date.now(), ...found, summary: `${parts[0]} · ${parts[1]} · ${parts[2]}`, month, mood });
    // bring the answers into view once they exist
    requestAnimationFrame(() => {
      const el = results.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.7 || r.top < 0) el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
    });
  };

  const reset = () => {
    setDest('');
    setMood('');
    setMonth(0);
    setResult(null);
  };

  const select = 'h-[3.25rem] w-full appearance-none rounded-full border border-white/30 bg-white/10 bg-[length:0.7rem] bg-[right_1.2rem_center] bg-no-repeat pl-5 pr-11 text-[1.0625rem] text-shell transition-colors hover:border-white/60 focus:border-sunset focus:outline-none focus:ring-2 focus:ring-sunset/40 [&>option]:text-ink';
  const caret = { backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5l5 5 5-5' fill='none' stroke='%23fcf8f1' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")` };

  return (
    <section id="discover" ref={root} className="px-2 sm:px-3" aria-labelledby="discover-title">
      <div className="grain relative isolate overflow-hidden rounded-[2rem] bg-ocean text-shell md:rounded-[3rem]">
        {/* compass rose */}
        <svg data-compass viewBox="0 0 400 400" className="pointer-events-none absolute -right-28 -top-28 -z-10 h-[26rem] w-[26rem] text-white/10 md:-right-20 md:-top-20 md:h-[34rem] md:w-[34rem]" fill="none" stroke="currentColor" aria-hidden>
          <circle cx="200" cy="200" r="190" />
          <circle cx="200" cy="200" r="150" strokeDasharray="2 10" />
          <circle cx="200" cy="200" r="96" />
          <path d="M200 10 218 182 390 200 218 218 200 390 182 218 10 200 182 182z" />
          <path d="m66 66 110 110M334 66 224 176M66 334l110-110M334 334 224 224" />
        </svg>

        <div className="wrap py-[clamp(4rem,9vw,8rem)]">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-5">
              <p data-fade className="label eyebrow text-shell/70">
                Travel discovery
              </p>
              <h2 id="discover-title" data-lines className="display mt-4 text-[clamp(2.5rem,5.8vw,5.4rem)]">
                <span className="mask">
                  <span>Where will</span>
                </span>
                <span className="mask">
                  <span>
                    you go <span className="serif-i text-apricot">next?</span>
                  </span>
                </span>
              </h2>
              <p data-fade className="mt-6 max-w-sm text-[1.0625rem] leading-relaxed text-shell/75">
                Choose a place, a mood and a month — or leave any of them open. We will suggest up to three journeys from our fictional collection.
              </p>
            </div>

            <form data-fade onSubmit={explore} className="lg:col-span-7 lg:pt-3" aria-label="Travel discovery">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor={`${uid}-dest`} className="label text-shell/70">
                    Destination
                  </label>
                  <select id={`${uid}-dest`} name="destination" value={dest} onChange={(e) => setDest(e.target.value)} className={`mt-2 ${select}`} style={caret}>
                    <option value="">Anywhere</option>
                    {DESTINATIONS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor={`${uid}-mood`} className="label text-shell/70">
                    Travel category
                  </label>
                  <select id={`${uid}-mood`} name="category" value={mood} onChange={(e) => setMood(e.target.value as Mood | '')} className={`mt-2 ${select}`} style={caret}>
                    <option value="">Any kind of journey</option>
                    {MOODS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor={`${uid}-month`} className="label text-shell/70">
                    Preferred month
                  </label>
                  <select id={`${uid}-month`} name="month" value={month} onChange={(e) => setMonth(Number(e.target.value))} className={`mt-2 ${select}`} style={caret}>
                    <option value={0}>Any month</option>
                    {MONTHS.map((m, i) => (
                      <option key={m} value={i + 1}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                <button type="submit" className="btn btn-sun">
                  Explore <Arrow />
                </button>
                {(result || dest || mood || month > 0) && (
                  <button type="button" onClick={reset} className="link text-sm text-shell/80">
                    Start again
                  </button>
                )}
              </div>
            </form>
          </div>

          <div ref={results} className="mt-[clamp(2.5rem,5vw,4rem)] scroll-mt-28" aria-live="polite">
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div key={result.key} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
                  <div className="flex flex-wrap items-baseline justify-between gap-3 border-t border-white/20 pt-6">
                    <h3 className="serif text-[clamp(1.5rem,2.6vw,2.1rem)] leading-tight">
                      {result.exact ? `${result.matches.length} ${result.matches.length === 1 ? 'journey matches' : 'journeys match'}` : 'No journey ticks every box — these come closest'}
                    </h3>
                    <p className="text-sm text-shell/65">You chose: {result.summary}</p>
                  </div>
                  <ul className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-3">
                    {result.matches.map((m, i) => {
                      const d = destination(m.journey.destination)!;
                      return (
                        <motion.li
                          key={m.journey.id}
                          initial={{ opacity: 0, y: 44 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.9, ease: EASE, delay: 0.08 + i * 0.12 }}
                          className="flex flex-col overflow-hidden rounded-[1.75rem] bg-shell text-ink"
                        >
                          <div className="relative aspect-[16/10] overflow-hidden">
                            <motion.div className="h-full w-full" initial={{ scale: 1.2 }} animate={{ scale: 1 }} transition={{ duration: 1.6, ease: EASE, delay: 0.08 + i * 0.12 }}>
                              <Picture src={d.wide} alt={d.wideAlt} sizes="(min-width: 1024px) 30vw, 100vw" className="h-full w-full object-cover" />
                            </motion.div>
                            <span className="absolute left-3 top-3 rounded-full bg-shell/90 px-3 py-1 text-xs font-semibold backdrop-blur">{d.name}</span>
                          </div>
                          <div className="flex flex-1 flex-col p-5 sm:p-6">
                            <p className="label text-ink/55">
                              {moodLabel(m.journey.mood)} · {m.journey.nights} nights
                            </p>
                            <h4 className="serif mt-2.5 text-[1.6rem] leading-tight">{m.journey.title}</h4>
                            <p className="mt-2.5 text-[0.9688rem] leading-relaxed text-ink/70">{m.journey.summary}</p>
                            <ul className="mt-4 flex flex-wrap gap-1.5">
                              {m.reasons.map((r) => (
                                <li key={r.text} className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${r.ok ? 'bg-ocean/8 text-ocean' : 'bg-sunset/14 text-ember'}`}>
                                  {r.ok ? <Check className="h-3 w-3" /> : <span className="h-1 w-1 rounded-full bg-current" />}
                                  {r.text}
                                </li>
                              ))}
                              {!m.reasons.length && <li className="rounded-full bg-ocean/8 px-2.5 py-1 text-xs font-medium text-ocean">Best {seasonLabel(m.journey.months)}</li>}
                            </ul>
                            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
                              <p className="text-sm text-ink/65">
                                from <span className="serif text-xl text-ink">{euro(m.journey.from)}</span> pp*
                              </p>
                              <div className="flex gap-4 text-sm font-semibold">
                                <button type="button" onClick={() => openModal({ kind: 'destination', id: d.id })} className="link text-ink/75">
                                  The place
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openModal({ kind: 'inquiry', prefill: { destination: d.id, style: m.journey.mood, month: result.month || undefined, subject: `${m.journey.title} · ${d.name}` } })}
                                  className="link text-ember"
                                >
                                  Enquire
                                </button>
                              </div>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </ul>
                  <p className="mt-5 text-xs text-shell/60">* Fictional recommendations with illustrative prices per person. Nothing here can be booked.</p>
                </motion.div>
              ) : (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-white/20 pt-6 text-shell/65">
                  <p className="serif-i text-xl text-shell/85">Your suggestions will appear here.</p>
                  <p className="text-sm">Try “Kyoto · Culture &amp; tradition · November”, or leave everything open and simply press Explore.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
