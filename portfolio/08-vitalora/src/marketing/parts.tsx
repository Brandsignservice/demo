// Building blocks for the website: reveals, section headings, and the shared "care" actions
// (open a profile, start a booking, show a specialty, open the legal and contact dialogs).
import { createContext, use, useCallback, useId, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { BookingPreset } from '../components/care/BookingFlow';
import { DoctorProfile } from '../components/care/Doctors';
import { Icon } from '../components/ui/Icon';
import { DemoNote, Dialog, EASE, Field } from '../components/ui/kit';
import type { Specialty } from '../data/doctors';
import { Link, scrollToId } from '../lib/router';
import { useToast } from '../store/toast';

export function Reveal({ children, delay = 0, className = '', y = 22 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -8% 0px' }} transition={{ duration: 0.8, ease: EASE, delay }}>
      {children}
    </motion.div>
  );
}

export function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <p className={`eyebrow inline-flex items-center gap-2 rounded-full py-1.5 pl-2 pr-3.5 ${light ? 'bg-white/12 text-white' : 'bg-mint-soft text-deep'}`}>
      <span className={`grid h-5 w-5 place-items-center rounded-full ${light ? 'bg-mint text-deep' : 'bg-white text-teal'}`}>
        <Icon name="pulse" className="h-3 w-3" strokeWidth={2.6} />
      </span>
      {children}
    </p>
  );
}

/** A headline that settles in line by line. `accent` picks the line drawn in the lagoon gradient. */
export function Headline({ lines, accent, className = '', as: Tag = 'h2', id }: { lines: string[]; accent?: number; className?: string; as?: 'h1' | 'h2'; id?: string }) {
  return (
    <Tag id={id} className={`display ${className}`}>
      {lines.map((line, i) => (
        <motion.span key={i} className={`block ${accent === i ? 'bg-gradient-to-r from-teal to-lagoon bg-clip-text pb-[0.08em] text-transparent' : ''}`} initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -8% 0px' }} transition={{ duration: 0.9, ease: EASE, delay: i * 0.11 }}>
          {line}
        </motion.span>
      ))}
    </Tag>
  );
}

export function SectionHead({ eyebrow, lines, accent, children, center = false, id }: { eyebrow: string; lines: string[]; accent?: number; children?: ReactNode; center?: boolean; id?: string }) {
  return (
    <div className={center ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}>
      <Reveal>
        <Eyebrow>{eyebrow}</Eyebrow>
      </Reveal>
      <Headline id={id} lines={lines} accent={accent} className="mt-5 text-[clamp(2.1rem,5vw,3.9rem)]" />
      {children && (
        <Reveal delay={0.18}>
          <div className={`mt-5 text-[1.0625rem] leading-relaxed text-slate md:text-lg ${center ? 'mx-auto max-w-2xl' : 'max-w-2xl'}`}>{children}</div>
        </Reveal>
      )}
    </div>
  );
}

/* -------------------------------------------------------------- care context */
type Info = null | { kind: 'privacy' } | { kind: 'terms' } | { kind: 'contact' } | { kind: 'social'; name: string } | { kind: 'credits' };

interface CareValue {
  openProfile: (id: string) => void;
  /** start a booking (optionally with a doctor and a slot) and bring the booking section into view */
  book: (doctorId?: string, date?: string, time?: string) => void;
  preset: BookingPreset & { nonce: number };
  specialty: Specialty | 'all';
  setSpecialty: (s: Specialty | 'all') => void;
  showSpecialty: (s: Specialty) => void;
  openInfo: (info: Exclude<Info, null>) => void;
}
const CareContext = createContext<CareValue | null>(null);

const LEGAL: Record<'privacy' | 'terms', { title: string; body: string[] }> = {
  privacy: {
    title: 'Privacy Policy',
    body: [
      'Vitalora is a fictional healthcare concept built for a design portfolio. It is not a healthcare provider and it does not offer medical services.',
      'This website does not collect, send or sell personal information. There are no accounts, no analytics and no tracking.',
      'Details typed into the booking and contact forms stay in the page and are discarded. They are never transmitted or stored.',
      'To make the demonstration feel continuous, sample data such as goals, reminders and requested visits is kept in your own browser’s local storage. You can clear it at any time from Profile in the patient portal.',
      'Every patient, appointment, record, result and medication shown is invented. Please do not enter real medical information anywhere on this site.',
    ],
  },
  terms: {
    title: 'Terms and Conditions',
    body: [
      'Vitalora is a demonstration. Nothing on this website is medical advice, diagnosis or treatment, and nothing here should be used to make decisions about health.',
      'No appointment is made, no clinician is contacted and no message is delivered when you use this site. All confirmations are simulated.',
      'The healthcare professionals shown are fictional, and their portraits are AI-generated. Any resemblance to real people is coincidental.',
      'Vitalora holds no medical licence, certification or regulatory approval, and claims none.',
      'If you need medical help, contact a qualified professional. In an emergency, call your local emergency number.',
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
        <span className="grid h-14 w-14 place-items-center rounded-full bg-mint text-deep">
          <Icon name="check" className="h-6 w-6" strokeWidth={2.4} />
        </span>
        <p className="title mt-5 text-xl">Thank you, {v.name.trim().split(' ')[0]}.</p>
        <p className="mt-2 text-slate">Your message passed every check. Because Vitalora is a concept, it was not sent or stored, and nobody will reply.</p>
        <button type="button" onClick={onClose} className="btn btn-deep btn-sm mt-6">
          Close
        </button>
      </div>
    );
  return (
    <form noValidate onSubmit={submit} className="grid grid-cols-1 gap-4">
      <p className="text-slate">A fictional contact point: Vitalora Care Team, 14 Harbour Walk (not a real address) · hello@vitalora.example</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Name" htmlFor={`${uid}-n`} error={errors.name}>
          <input id={`${uid}-n`} name="name" autoComplete="off" className="field" value={v.name} onChange={(e) => set('name', e.target.value)} aria-invalid={errors.name ? true : undefined} aria-describedby={errors.name ? `${uid}-n-error` : undefined} />
        </Field>
        <Field label="Email" htmlFor={`${uid}-e`} error={errors.email}>
          <input id={`${uid}-e`} name="email" type="email" autoComplete="off" className="field" value={v.email} onChange={(e) => set('email', e.target.value)} aria-invalid={errors.email ? true : undefined} aria-describedby={errors.email ? `${uid}-e-error` : undefined} />
        </Field>
      </div>
      <Field label="Message" htmlFor={`${uid}-m`} error={errors.message}>
        <textarea id={`${uid}-m`} name="message" rows={4} maxLength={600} className="field resize-y" placeholder="A general question — please, no medical details." value={v.message} onChange={(e) => set('message', e.target.value)} aria-invalid={errors.message ? true : undefined} aria-describedby={errors.message ? `${uid}-m-error` : undefined} />
      </Field>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <DemoNote>Nothing is sent or stored.</DemoNote>
        <button type="submit" className="btn btn-deep btn-sm">
          Send message
        </button>
      </div>
    </form>
  );
}

export const PHOTO_CREDITS = [
  { name: 'okeykat', what: 'Leaves', page: 'https://unsplash.com/photos/tgxqpsVG-0A' },
  { name: 'Evie S.', what: 'Lily on water', page: 'https://unsplash.com/photos/cmbbwn-2Ilw' },
  { name: 'Carlos Perez', what: 'Interior', page: 'https://unsplash.com/photos/Qd2MA9Z1GgA' },
  { name: 'Shawn', what: 'Ice from above', page: 'https://unsplash.com/photos/2aPfcyAC2cc' },
];

export function CareProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<string | null>(null);
  const [preset, setPreset] = useState<BookingPreset & { nonce: number }>({ nonce: 0 });
  const [specialty, setSpecialty] = useState<Specialty | 'all'>('all');
  const [info, setInfo] = useState<Info>(null);
  const [lastInfo, setLastInfo] = useState<Exclude<Info, null>>({ kind: 'privacy' });

  const book = useCallback((doctorId?: string, date?: string, time?: string) => {
    setProfile(null);
    if (doctorId) setPreset((p) => ({ doctorId, date, time, nonce: p.nonce + 1 }));
    window.setTimeout(() => scrollToId('booking'), doctorId ? 120 : 0);
  }, []);
  const showSpecialty = useCallback((s: Specialty) => {
    setSpecialty(s);
    scrollToId('specialists');
  }, []);
  const openInfo = useCallback((x: Exclude<Info, null>) => {
    setLastInfo(x);
    setInfo(x);
  }, []);
  const value = useMemo(() => ({ openProfile: setProfile, book, preset, specialty, setSpecialty, showSpecialty, openInfo }), [book, preset, specialty, showSpecialty, openInfo]);

  const shown = info ?? lastInfo;
  const title = shown.kind === 'privacy' || shown.kind === 'terms' ? LEGAL[shown.kind].title : shown.kind === 'contact' ? 'Contact' : shown.kind === 'credits' ? 'Image credits' : shown.name;
  return (
    <CareContext value={value}>
      {children}
      <DoctorProfile id={profile} onClose={() => setProfile(null)} onBook={book} />
      <Dialog open={info !== null} onClose={() => setInfo(null)} title={title} width={shown.kind === 'social' ? 'sm:max-w-md' : 'sm:max-w-xl'}>
        {(shown.kind === 'privacy' || shown.kind === 'terms') && (
          <div className="grid grid-cols-1 gap-3.5 leading-relaxed text-slate">
            {LEGAL[shown.kind].body.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>
        )}
        {shown.kind === 'contact' && <ContactForm key={String(info !== null)} onClose={() => setInfo(null)} />}
        {shown.kind === 'social' && (
          <div>
            <p className="leading-relaxed text-slate">Vitalora is a concept brand, so there is no {shown.name} profile to visit. Everything that can be explored lives on this site.</p>
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <button type="button" onClick={() => setInfo(null)} className="btn btn-soft btn-sm">
                Close
              </button>
              <Link to="/portal" className="btn btn-deep btn-sm">
                Open the patient portal
              </Link>
            </div>
          </div>
        )}
        {shown.kind === 'credits' && (
          <div className="leading-relaxed text-slate">
            <p>Portraits of the healthcare professionals and the anatomy visual in the hero are AI-generated. The people shown do not exist.</p>
            <p className="mt-3">The calm nature and interior photographs are by these photographers, shared on Unsplash under the Unsplash License:</p>
            <ul className="mt-4 divide-y divide-line">
              {PHOTO_CREDITS.map((c) => (
                <li key={c.page}>
                  <a href={c.page} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-4 py-2.5 text-ink hover:text-teal">
                    <span>
                      {c.name} <span className="text-slate">· {c.what}</span>
                    </span>
                    <span className="flex items-center gap-1 text-sm text-slate">
                      Unsplash <Icon name="arrowUpRight" className="h-3.5 w-3.5" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Dialog>
    </CareContext>
  );
}

export function useCare() {
  const ctx = use(CareContext);
  if (!ctx) throw new Error('useCare must be used inside <CareProvider>');
  return ctx;
}
