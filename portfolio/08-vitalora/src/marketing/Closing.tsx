// Sections G to K: the professionals, why Vitalora, testimonials, the closing call and the footer.
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AvailabilityTag } from '../components/care/Doctors';
import { Icon, type IconName } from '../components/ui/Icon';
import { EASE } from '../components/ui/kit';
import { Logo } from '../components/ui/Logo';
import { Picture } from '../components/ui/Picture';
import { DOCTORS, SPECIALTIES, doctor, tall } from '../data/doctors';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { Link, scrollToId, useRouter } from '../lib/router';
import { LINKS } from './Nav';
import { Eyebrow, Headline, Reveal, SectionHead, useCare } from './parts';

/* ------------------------------------------------------ G · professionals */
const FEATURED = ['dr-marlowe', 'dr-asante', 'dr-okonkwo', 'dr-solberg', 'dr-alvarez'];

export function Professionals() {
  const { openProfile, book } = useCare();
  const [id, setId] = useState(FEATURED[0]);
  const d = doctor(id)!;
  const index = FEATURED.indexOf(id);

  return (
    <section id="professionals" className="relative overflow-clip bg-white py-[clamp(4.5rem,9vw,8rem)]" aria-labelledby="professionals-title">
      <div className="wrap">
        <SectionHead id="professionals-title" eyebrow="Health professionals" lines={['The people behind', 'better care.']} accent={1}>
          <p>A selection of the specialists you can meet on Vitalora. They are fictional, but the way they talk about care is the standard this concept is designed around.</p>
        </SectionHead>

        <div className="mt-[clamp(2.5rem,5vw,4rem)] grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* portrait */}
          <Reveal className="lg:col-span-5" y={30}>
            <div className="relative mx-auto max-w-[26rem]">
              <div className="wash-sky pointer-events-none absolute -inset-8" aria-hidden />
              <div className="leaf relative aspect-[4/5] overflow-hidden bg-frost shadow-[var(--shadow-lift)]">
                <AnimatePresence initial={false}>
                  <motion.div key={id} className="absolute inset-0" initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9, ease: EASE }}>
                    <Picture src={tall(id)} alt={`Portrait of ${d.name} (AI-generated, fictional)`} sizes="(min-width: 1024px) 420px, 90vw" className="h-full w-full object-cover object-[50%_20%]" />
                  </motion.div>
                </AnimatePresence>
                <span className="absolute left-3 top-3 tag bg-white/90 text-slate">Fictional · AI-generated portrait</span>
              </div>
              <div className="absolute -bottom-5 -right-2 rounded-3xl bg-deep px-5 py-3.5 text-white shadow-[var(--shadow-lift)] sm:-right-6">
                <p className="figure text-[2rem] leading-none text-mint">{d.years}</p>
                <p className="text-xs text-white/75">years of experience</p>
              </div>
            </div>
          </Reveal>

          {/* index */}
          <div className="lg:col-span-7">
            {/* every quote shares one grid cell, so the tallest sets the height and the list below never moves */}
            <div id="pro-panel" role="tabpanel" aria-labelledby={`pro-${id}`} className="grid grid-cols-1">
              {FEATURED.map((fid) => {
                const f = doctor(fid)!;
                const on = fid === id;
                return (
                  <blockquote key={fid} aria-hidden={on ? undefined : true} data-active={on} className={`[grid-area:1/1] transition-all duration-500 ease-[var(--ease-calm)] ${on ? 'translate-y-0 opacity-100 delay-150' : 'invisible translate-y-2 opacity-0'}`}>
                    <Icon name="quote" className="h-9 w-9 text-mint" strokeWidth={2.2} />
                    <p className="title mt-3 text-[clamp(1.5rem,2.8vw,2.1rem)] leading-snug text-deep">{f.quote}</p>
                    <footer className="mt-4 flex flex-wrap items-center gap-2.5 text-sm text-slate">
                      <span className="font-semibold text-ink">{f.name}</span> · {f.specialty} <AvailabilityTag d={f} />
                    </footer>
                  </blockquote>
                );
              })}
            </div>

            <div role="tablist" aria-label="Featured professionals" className="mt-7 border-t border-line">
              {FEATURED.map((fid, i) => {
                const f = doctor(fid)!;
                const on = fid === id;
                return (
                  <button key={fid} type="button" role="tab" aria-selected={on} aria-controls="pro-panel" tabIndex={on ? 0 : -1} id={`pro-${fid}`} onClick={() => setId(fid)} onMouseEnter={() => setId(fid)} onKeyDown={(e) => { if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return; e.preventDefault(); const n = FEATURED[(index + (e.key === 'ArrowDown' ? 1 : FEATURED.length - 1)) % FEATURED.length]; setId(n); document.getElementById(`pro-${n}`)?.focus(); }} className="group flex w-full items-center gap-4 border-b border-line py-3.5 text-left">
                    <span className={`nums w-7 flex-none text-sm font-bold transition-colors ${on ? 'text-teal' : 'text-slate'}`}>0{i + 1}</span>
                    <span className={`title min-w-0 flex-1 truncate text-[clamp(1.25rem,2.4vw,1.75rem)] transition-all duration-300 ${on ? 'translate-x-1 text-deep' : 'text-ink/70 group-hover:text-ink'}`}>{f.name}</span>
                    <span className={`hidden flex-none text-sm sm:block ${on ? 'font-semibold text-ink' : 'text-slate'}`}>{f.specialty}</span>
                    <span className={`grid h-9 w-9 flex-none place-items-center rounded-full transition-all duration-300 ${on ? 'bg-mint text-deep' : 'text-transparent'}`}>
                      <Icon name="arrowRight" className="h-4 w-4" />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={() => openProfile(id)} className="btn btn-soft">
                View {d.name.split(' ')[1]}’s profile
              </button>
              <button type="button" onClick={() => book(id)} className="btn btn-deep">
                Book a visit <Icon name="arrowRight" className="go h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ H · why */
const REASONS: { id: string; icon: IconName; title: string; text: string; proof: string; image: string; alt: string }[] = [
  { id: 'access', icon: 'globe', title: 'Accessible healthcare experiences', text: 'Care that meets people where they are: by video, phone or in person, with large type, clear language and controls that work from the keyboard.', proof: 'Three ways to meet every specialist', image: '/images/calm-interior', alt: 'A bright, white interior with open staircases' },
  { id: 'visits', icon: 'calendar', title: 'Simplified appointment management', text: 'Booking takes four short steps. Moving or cancelling a visit takes one. Reminders arrive before you have to think about them.', proof: 'Reschedule in a single step', image: '/images/calm-leaves', alt: 'Green leaves with water droplets on a pale background' },
  { id: 'info', icon: 'folder', title: 'Organized health information', text: 'Visit summaries, lab reports and documents live together in date order, so the full picture is always a search away.', proof: 'One timeline for every record', image: '/images/calm-ice', alt: 'Pale ice floating on deep teal water, seen from above' },
  { id: 'tools', icon: 'spark', title: 'User-friendly digital tools', text: 'Charts you can read without a manual, goals you can update with one tap, and a daily checklist that keeps small habits on track.', proof: 'Log a goal in one tap', image: '/images/calm-lily', alt: 'A white lily floating on rippling water' },
];

export function Why() {
  const [active, setActive] = useState(0);
  const desktop = useMediaQuery('(min-width: 1024px)');
  const items = useRef<(HTMLLIElement | null)[]>([]);

  // on large screens the point nearest the middle of the window becomes the active one
  useEffect(() => {
    if (!desktop) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        });
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    items.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [desktop]);

  return (
    <section id="why" className="relative bg-ice py-[clamp(4.5rem,9vw,8rem)]" aria-labelledby="why-title">
      <div className="wrap">
        <SectionHead id="why-title" eyebrow="Why Vitalora" lines={['Healthcare that', 'moves with you.']} accent={1}>
          <p>Four principles shape every screen of this concept.</p>
        </SectionHead>

        <div className="mt-[clamp(2.5rem,5vw,4rem)] grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <div className="leaf-r relative aspect-[4/5] max-h-[70vh] w-full overflow-hidden bg-frost shadow-[var(--shadow-soft)] max-lg:aspect-[16/10]">
                <AnimatePresence initial={false}>
                  <motion.div key={REASONS[active].id} className="absolute inset-0" initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1, ease: EASE }}>
                    <Picture src={REASONS[active].image} alt={REASONS[active].alt} sizes="(min-width: 1024px) 480px, 100vw" className="h-full w-full object-cover" />
                  </motion.div>
                </AnimatePresence>
                <div className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-2xl bg-white/92 p-3 shadow-[var(--shadow-soft)] backdrop-blur">
                  <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-deep text-mint">
                    <Icon name={REASONS[active].icon} />
                  </span>
                  <p className="text-sm font-semibold leading-snug" aria-live="polite">
                    {REASONS[active].proof}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <ol className="grid grid-cols-1 gap-4 lg:col-span-7 lg:gap-6">
            {REASONS.map((r, i) => {
              const on = i === active;
              return (
                <li key={r.id} ref={(el) => { items.current[i] = el; }} data-index={i}>
                  <button type="button" onClick={() => setActive(i)} aria-pressed={on} className={`w-full rounded-[2rem] p-6 text-left transition-all duration-500 md:p-8 lg:min-h-[15rem] ${on ? 'bg-white shadow-[var(--shadow-lift)]' : 'bg-white/50'}`}>
                    <span className="flex items-center gap-4">
                      <span className={`grid h-12 w-12 flex-none place-items-center rounded-2xl transition-colors duration-500 ${on ? 'bg-mint text-deep' : 'bg-frost text-slate'}`}>
                        <Icon name={r.icon} />
                      </span>
                      <span className="nums text-sm font-bold text-teal">0{i + 1}</span>
                    </span>
                    <span className={`title mt-5 block text-[clamp(1.4rem,2.6vw,1.9rem)] transition-colors duration-500 ${on ? 'text-deep' : 'text-ink/70'}`}>{r.title}</span>
                    <span className={`mt-3 block max-w-xl leading-relaxed transition-colors duration-500 text-slate`}>{r.text}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------- I · testimonials */
const VOICES = [
  { quote: 'I booked a video visit on my lunch break and had a summary in my records before dinner. It finally feels like my care is in one place.', name: 'Sample patient', detail: 'Used video visits and records', initials: 'RM' },
  { quote: 'The reminders are gentle, not nagging. Ticking off my evening routine has become the calmest part of my day.', name: 'Sample patient', detail: 'Used medication reminders', initials: 'TA' },
  { quote: 'I used to dread reading lab reports. Seeing each result on a simple bar with its range made the conversation with my doctor so much easier.', name: 'Sample patient', detail: 'Used lab reports', initials: 'LK' },
  { quote: 'Moving an appointment took me about ten seconds. No phone queue, no hold music. That alone won me over.', name: 'Sample patient', detail: 'Used appointment management', initials: 'JN' },
];

export function Testimonials() {
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  const reduce = useReducedMotion();
  const root = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const count = VOICES.length;
  const step = (by: number) => setIndex((i) => (i + by + count) % count);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!visible || held || reduce) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % count), 7500);
    return () => window.clearTimeout(t);
  }, [index, visible, held, reduce, count]);

  const v = VOICES[index];
  return (
    <section id="voices" ref={root} className="relative isolate overflow-clip bg-white py-[clamp(4.5rem,9vw,8rem)]" aria-labelledby="voices-title">
      <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 bg-mint-soft/70" style={{ animation: 'morph 18s ease-in-out infinite', borderRadius: '58% 42% 55% 45% / 46% 54% 46% 54%' }} aria-hidden />
      <div className="wrap">
        <div className="mx-auto max-w-3xl text-center" role="group" aria-roledescription="carousel" aria-label="Demonstration testimonials" onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
          <Reveal>
            <Eyebrow>In their words</Eyebrow>
            <h2 id="voices-title" className="sr-only">
              Testimonials
            </h2>
            <p className="mt-3 text-sm font-semibold text-amber">Demonstration testimonials, written for this concept. Not real patients.</p>
          </Reveal>

          <div className="mt-8 min-h-[18rem] sm:min-h-[14rem]" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.figure key={index} initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.55, ease: EASE }}>
                <blockquote className="display text-[clamp(1.6rem,3.6vw,2.6rem)] leading-[1.18] text-deep">“{v.quote}”</blockquote>
                <figcaption className="mt-7 flex items-center justify-center gap-3">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-mint to-sky text-sm font-bold text-deep" aria-hidden>
                    {v.initials}
                  </span>
                  <span className="text-left">
                    <span className="block font-semibold">{v.name}</span>
                    <span className="block text-sm text-slate">{v.detail}</span>
                  </span>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>

          <div className="mt-8 flex items-center justify-center gap-3">
            <button type="button" onClick={() => step(-1)} aria-label="Previous testimonial" className="grid h-12 w-12 place-items-center rounded-full bg-white text-deep shadow-[var(--shadow-soft)] transition-colors hover:bg-deep hover:text-white">
              <Icon name="chevronLeft" />
            </button>
            <div className="flex items-center" role="group" aria-label="Choose a testimonial">
              {VOICES.map((x, i) => (
                <button key={x.initials} type="button" onClick={() => setIndex(i)} aria-label={`Testimonial ${i + 1} of ${count}`} aria-current={i === index} className="grid h-11 w-7 place-items-center">
                  <span className={`block h-2 rounded-full transition-all duration-500 ${i === index ? 'w-6 bg-teal' : 'w-2 bg-line'}`} />
                </button>
              ))}
            </div>
            <button type="button" onClick={() => step(1)} aria-label="Next testimonial" className="grid h-12 w-12 place-items-center rounded-full bg-white text-deep shadow-[var(--shadow-soft)] transition-colors hover:bg-deep hover:text-white">
              <Icon name="chevronRight" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ J · final CTA */
export function FinalCTA() {
  return (
    <section className="bg-white px-2.5 pb-2.5 sm:px-4 sm:pb-4" aria-labelledby="cta-title">
      <div className="on-deep relative isolate overflow-clip rounded-[2.5rem] bg-deep px-6 py-[clamp(4rem,9vw,7.5rem)] text-white md:px-12">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
          <div className="wash-mint absolute -left-[10%] -top-[30%] h-[90%] w-[50%] opacity-40" style={{ animation: 'drift 20s ease-in-out infinite' }} />
          <div className="wash-sky absolute -bottom-[40%] -right-[8%] h-[100%] w-[52%] opacity-35" style={{ animation: 'drift-b 24s ease-in-out infinite' }} />
          <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-3 h-16 w-full opacity-30" fill="none">
            <motion.path d="M0 60h330l22-34 26 70 24-52 18 16h260l20-30 24 62 22-46 16 14h438" stroke="var(--color-mint)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 3, ease: EASE }} />
          </svg>
        </div>
        <div className="mx-auto max-w-4xl text-center">
          <Reveal>
            <Eyebrow light>A healthier tomorrow starts today</Eyebrow>
          </Reveal>
          <Headline id="cta-title" lines={['Take the first step', 'toward better wellbeing.']} className="mt-6 text-[clamp(2.4rem,6.6vw,5rem)]" />
          <Reveal delay={0.25} className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link to="/portal" className="btn btn-mint btn-lg">
              Explore your health journey <Icon name="arrowRight" className="go h-4 w-4" />
            </Link>
            <button type="button" onClick={() => scrollToId('specialists')} className="btn btn-glass btn-lg">
              Find a specialist
            </button>
          </Reveal>
          <Reveal delay={0.35}>
            <p className="mt-6 text-sm text-white/70">Opens the simulated patient portal. No sign-up, and no real health data.</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- K · footer */
const SERVICES = ['Online consultations', 'Appointment management', 'Digital health records', 'Laboratory reports', 'Preventive insights', 'Personal health management'];

export function Footer() {
  const { navigate } = useRouter();
  const { showSpecialty, openInfo } = useCare();
  const link = 'inline-flex min-h-9 items-center text-left text-slate underline-offset-4 transition-colors hover:text-deep hover:underline';

  return (
    <footer className="bg-white">
      <div className="wrap pb-8 pt-[clamp(3.5rem,7vw,5.5rem)]">
        <div className="flex flex-col gap-8 border-b border-line pb-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Logo />
            <p className="title mt-5 text-[clamp(1.5rem,3vw,2.1rem)] text-deep">A healthier tomorrow starts today.</p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate">Vitalora is a fictional healthcare technology concept created for a design portfolio. It is not a healthcare provider and offers no medical services.</p>
          </div>
          <ul className="flex flex-wrap gap-2" aria-label="Social media">
            {['Instagram', 'LinkedIn', 'YouTube', 'X'].map((s) => (
              <li key={s}>
                <button type="button" onClick={() => openInfo({ kind: 'social', name: s })} className="chip !min-h-10">
                  {s} <Icon name="arrowUpRight" className="h-3.5 w-3.5 text-slate" />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-10">
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
            <div>
              <h2 className="text-sm font-bold text-ink">About Vitalora</h2>
              <ul className="mt-3 grid grid-cols-1 gap-0.5 text-[0.9375rem]">
                {LINKS.filter((l) => ['platform', 'why'].includes(l.id)).map((l) => (
                  <li key={l.id}>
                    <a href={`#${l.id}`} onClick={(e) => { e.preventDefault(); scrollToId(l.id); }} className={link}>
                      {l.id === 'platform' ? 'Our platform' : l.label}
                    </a>
                  </li>
                ))}
                <li>
                  <a href="#professionals" onClick={(e) => { e.preventDefault(); scrollToId('professionals'); }} className={link}>
                    Health professionals
                  </a>
                </li>
                <li>
                  <a href="#voices" onClick={(e) => { e.preventDefault(); scrollToId('voices'); }} className={link}>
                    Testimonials
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="text-sm font-bold text-ink">Healthcare Services</h2>
              <ul className="mt-3 grid grid-cols-1 gap-0.5 text-[0.9375rem]">
                {SERVICES.map((s) => (
                  <li key={s}>
                    <a href="#services" onClick={(e) => { e.preventDefault(); scrollToId('services'); }} className={link}>
                      {s}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-sm font-bold text-ink">Find a Doctor</h2>
              <ul className="mt-3 grid grid-cols-1 gap-0.5 text-[0.9375rem]">
                {SPECIALTIES.slice(0, 6).map((s) => (
                  <li key={s}>
                    <button type="button" onClick={() => showSpecialty(s)} className={link}>
                      {s}
                    </button>
                  </li>
                ))}
                <li>
                  <a href="#specialists" onClick={(e) => { e.preventDefault(); scrollToId('specialists'); }} className={`${link} font-semibold !text-teal`}>
                    All {DOCTORS.length} specialists
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="text-sm font-bold text-ink">Patient Resources</h2>
              <ul className="mt-3 grid grid-cols-1 gap-0.5 text-[0.9375rem]">
                <li>
                  <Link to="/portal" className={link}>
                    Patient portal
                  </Link>
                </li>
                <li>
                  <a href="#booking" onClick={(e) => { e.preventDefault(); scrollToId('booking'); }} className={link}>
                    Book a visit
                  </a>
                </li>
                <li>
                  <a href="#analytics" onClick={(e) => { e.preventDefault(); scrollToId('analytics'); }} className={link}>
                    Health analytics
                  </a>
                </li>
                <li>
                  <Link to="/portal/medications" className={link}>
                    Medication reminders
                  </Link>
                </li>
                <li>
                  <Link to="/portal/labs" className={link}>
                    Lab reports
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="text-sm font-bold text-ink">Contact</h2>
              <ul className="mt-3 grid grid-cols-1 gap-0.5 text-[0.9375rem]">
                <li>
                  <button type="button" onClick={() => openInfo({ kind: 'contact' })} className={link}>
                    Contact us
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => openInfo({ kind: 'privacy' })} className={link}>
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => openInfo({ kind: 'terms' })} className={link}>
                    Terms and Conditions
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => openInfo({ kind: 'credits' })} className={link}>
                    Image credits
                  </button>
                </li>
              </ul>
            </div>
          </nav>
        </div>

        <div className="mt-12 rounded-3xl bg-ice p-5 text-sm leading-relaxed text-slate md:flex md:items-center md:justify-between md:gap-8">
          <p className="flex items-start gap-3">
            <Icon name="shield" className="mt-0.5 h-5 w-5 flex-none text-teal" />
            <span>
              <span className="font-semibold text-ink">This is a portfolio demonstration.</span> All patients, professionals, appointments, records and analytics are simulated. Nothing here is medical advice. If you need medical help, contact a qualified professional or your local emergency number.
            </span>
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3 text-sm text-slate md:flex-row md:items-center md:justify-between">
          <p>© 2026 Vitalora — a fictional healthcare technology concept.</p>
          <button type="button" onClick={() => navigate('/')} className={`${link} self-start md:self-auto`}>
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
