// The practical end of the page: pledges, questions, a newsletter that sends nothing, and the footer.
import { useId, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Icon } from '../components/ui/Icon';
import { Dialog, Field, Heading, Logo, Note, OUT, Reveal, Sticker, Tape, Wave } from '../components/ui/kit';
import { FAQ, PHOTO_CREDITS, PLEDGES } from '../data/content';
import { DAYS, PLACE, YEAR } from '../data/festival';
import { dayOfMonth, monthName } from '../lib/format';
import { Link, scrollToId } from '../lib/router';
import { useDemo, useToast } from '../store/demo';
import { SECTIONS } from './Nav';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function Info() {
  const { state, dispatch } = useDemo();
  const toast = useToast();
  const uid = useId();
  const [openQ, setOpenQ] = useState<number | null>(0);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const subscribe = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim()) return setError('Enter an email address.');
    if (!EMAIL.test(email.trim())) return setError('That address is missing an @ or a domain, for example you@example.com.');
    setError('');
    setEmail('');
    dispatch({ type: 'subscribe' });
    toast('You are on the pretend list. Nothing was sent.');
  };

  return (
    <section id="info" className="relative bg-pink pb-[clamp(4.5rem,9vw,8rem)] pt-[clamp(4.5rem,9vw,8rem)]" aria-labelledby="info-title">
      <div className="wrap">
        <Reveal>
          <Heading id="info-title" kicker="Good to know">
            The small <span className="text-paper [-webkit-text-stroke:2px_var(--color-ink)]">print.</span>
          </Heading>
        </Reveal>

        <ul className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {PLEDGES.map((p, i) => (
            <Reveal as="li" key={p.label} delay={i * 0.08}>
              <div className="block-print h-full bg-card p-5" data-testid="pledge">
                <p className="display text-[clamp(3.2rem,6vw,4.6rem)] text-cobalt">{p.figure}</p>
                <p className="title mt-1 text-xl">{p.label}</p>
                <p className="mt-2 text-ink-soft">{p.text}</p>
              </div>
            </Reveal>
          ))}
        </ul>
        <Note className="mt-5 !text-ink">These pledges belong to the story of an invented festival. They are not measurements.</Note>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <h3 className="title text-3xl">Questions</h3>
            <ul className="mt-4 grid grid-cols-1 gap-3" data-testid="faq">
              {FAQ.map((f, i) => {
                const on = openQ === i;
                return (
                  <li key={f.q} className="block-flat overflow-hidden bg-card">
                    <h4>
                      <button type="button" id={`${uid}-q${i}`} aria-expanded={on} aria-controls={`${uid}-a${i}`} onClick={() => setOpenQ(on ? null : i)} className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left">
                        <span className="title text-xl">{f.q}</span>
                        <span className={`grid h-8 w-8 flex-none place-items-center rounded-full border-2 border-ink transition-[transform,background-color] duration-300 ${on ? 'rotate-45 bg-sun' : 'bg-paper'}`}>
                          <Icon name="plus" className="h-4 w-4" strokeWidth={2.8} />
                        </span>
                      </button>
                    </h4>
                    <AnimatePresence initial={false}>
                      {on && (
                        <motion.div id={`${uid}-a${i}`} role="region" aria-labelledby={`${uid}-q${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: OUT }} className="overflow-hidden">
                          <p className="px-4 pb-4 leading-relaxed text-ink-soft">{f.a}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>
          </Reveal>

          <Reveal className="lg:col-span-5" delay={0.1}>
            <div className="block-print relative bg-sun p-6 sm:p-7">
              <Sticker text="No spam · no list · no emails · " color="#fbf5e6" size={104} className="absolute -right-3 -top-8 sm:-right-6">
                <Icon name="heart" filled className="h-7 w-7 text-tomato" />
              </Sticker>
              <h3 className="display pr-20 text-[clamp(2.4rem,5vw,3.4rem)]">First to know.</h3>
              {state.subscribed ? (
                <div role="status" className="mt-4" data-testid="subscribed">
                  <p className="title text-2xl">You are on the pretend list.</p>
                  <p className="mt-2">If Ambertide existed, this is where line-up news would start arriving. It does not, so your inbox is safe.</p>
                </div>
              ) : (
                <form noValidate onSubmit={subscribe} className="mt-4 grid grid-cols-1 gap-3 [&_[role=alert]]:text-ink [&_p]:text-ink" data-testid="newsletter">
                  <p>Line-up announcements and ticket releases, in the world where this festival is real.</p>
                  <Field label="Email" htmlFor={`${uid}-news`} error={error} hint="Checked for format, then discarded.">
                    <input
                      id={`${uid}-news`}
                      name="email"
                      type="email"
                      autoComplete="off"
                      className="field"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError('');
                      }}
                      aria-invalid={error ? true : undefined}
                      aria-describedby={error ? `${uid}-news-error` : undefined}
                    />
                  </Field>
                  <button type="submit" className="btn btn-ink justify-self-start">
                    Keep me posted
                  </button>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

type Sheet = null | 'about' | 'credits' | 'privacy';

export function Footer() {
  const [sheet, setSheet] = useState<Sheet>(null);
  const [last, setLast] = useState<Exclude<Sheet, null>>('about');
  const show = (s: Exclude<Sheet, null>) => {
    setLast(s);
    setSheet(s);
  };
  const shown = sheet ?? last;
  const title = { about: 'About this concept', credits: 'Image credits', privacy: 'Privacy' }[shown];
  const link = 'inline-flex min-h-9 items-center text-left text-paper/85 underline-offset-4 transition-colors hover:text-sun hover:underline';
  return (
    <footer className="on-dark relative bg-night text-paper">
      <Wave fill="var(--color-night)" className="absolute inset-x-0 top-0 -translate-y-[98%]" />
      <Tape className="display border-b-2 border-paper/20 py-4 text-[clamp(2rem,5vw,3.6rem)] text-sun" items={['Lose the clock', 'Three days', 'Four stages', 'One coast']} speed={40} reverse />
      <div className="wrap py-[clamp(3.5rem,7vw,6rem)]">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Logo className="[&_circle]:stroke-paper [&_path:first-of-type]:stroke-paper" />
            <p className="display mt-6 text-[clamp(2.6rem,6vw,4.6rem)]">
              See you on <span className="text-sun">the sand.</span>
            </p>
            <p className="label mt-4 text-paper/85">
              {dayOfMonth(DAYS[0].date)}–{dayOfMonth(DAYS[2].date)} {monthName(DAYS[0].date)} {YEAR} · {PLACE}
            </p>
            <div className="mt-7 flex flex-wrap gap-4">
              <button type="button" onClick={() => scrollToId('tickets')} className="btn btn-tomato">
                Get tickets
              </button>
              <Link to="/weekend" className="btn btn-sun">
                My weekend
              </Link>
            </div>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h2 className="label text-sun">Festival</h2>
              <ul className="mt-3">
                {SECTIONS.map((s) => (
                  <li key={s.id}>
                    <button type="button" onClick={() => scrollToId(s.id)} className={link}>
                      {s.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="label text-sun">Your weekend</h2>
              <ul className="mt-3">
                <li>
                  <Link to="/weekend" className={link}>
                    Weekend planner
                  </Link>
                </li>
                <li>
                  <button type="button" onClick={() => scrollToId('timetable')} className={link}>
                    Build from the timetable
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => scrollToId('map')} className={link}>
                    Site map
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="label text-sun">About</h2>
              <ul className="mt-3">
                {(['about', 'credits', 'privacy'] as const).map((s) => (
                  <li key={s}>
                    <button type="button" onClick={() => show(s)} className={link}>
                      {{ about: 'About this concept', credits: 'Image credits', privacy: 'Privacy' }[s]}
                    </button>
                  </li>
                ))}
                <li>
                  <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })} className={link}>
                    Back to the top <Icon name="arrowUp" className="ml-1.5 h-4 w-4" />
                  </button>
                </li>
              </ul>
            </div>
          </nav>
        </div>
        <div className="mt-12 border-t-2 border-paper/20 pt-6">
          <Note dark>Ambertide is a fictional festival created for a design portfolio. The artists, dates, prices, places and pledges are invented, nothing can be booked, and no event will take place.</Note>
          <p className="mt-3 text-sm text-paper/85">© {YEAR} Ambertide — a concept, not a company.</p>
        </div>
      </div>

      <Dialog open={sheet !== null} onClose={() => setSheet(null)} title={title}>
        <div className="p-5 sm:p-8">
          <p className="label text-ink-soft">Ambertide</p>
          <h2 className="display mt-2 text-[clamp(2.4rem,7vw,3.6rem)]">{title}</h2>
          <div className="mt-4 grid grid-cols-1 gap-3 leading-relaxed">
            {shown === 'about' && (
              <>
                <p>Ambertide is a design and engineering concept: a festival website with a working line-up, timetable, ticket flow and weekend planner.</p>
                <p>There is no festival, no Saltmarsh Bay and no artists by these names. Prices are invented and nothing can be bought.</p>
              </>
            )}
            {shown === 'privacy' && (
              <>
                <p>Your weekend plan and demo order are saved in this browser only, so they are still here when you come back. Nothing is sent to a server.</p>
                <p>Names and email addresses typed into the checkout and the newsletter are checked on the page and then discarded.</p>
              </>
            )}
            {shown === 'credits' && (
              <>
                <p>Photographs are from Unsplash, used under the Unsplash License and printed here in two inks. Artist sleeves, the map, the logo and every illustration are drawn in code.</p>
                <ul className="grid grid-cols-1 gap-1.5" data-testid="credits">
                  {PHOTO_CREDITS.map((c) => (
                    <li key={c.page}>
                      <a href={c.page} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-8 items-center gap-1.5 font-semibold underline decoration-2 underline-offset-4">
                        {c.name} <Icon name="external" className="h-3.5 w-3.5" />
                      </a>
                      <span className="text-ink-soft"> · {c.what}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
          <button type="button" onClick={() => setSheet(null)} className="btn btn-sun mt-7">
            Close
          </button>
        </div>
      </Dialog>
    </footer>
  );
}
