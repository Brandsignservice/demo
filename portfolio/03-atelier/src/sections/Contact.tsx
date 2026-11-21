import { useId, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLink } from '../components/Arrow';
import { Fade, Lines, Marker, Plate } from '../components/Reveal';

const TYPES = ['Private residence', 'Villa or retreat', 'Interior design', 'Commercial space', 'Landscape', 'Consultation'];

interface Errors {
  name?: string;
  email?: string;
  type?: string;
  message?: string;
}

export function Contact() {
  const id = useId();
  const [values, setValues] = useState({ name: '', email: '', type: '', message: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');

  const set = (k: keyof typeof values) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const validate = (): Errors => {
    const er: Errors = {};
    if (values.name.trim().length < 2) er.name = 'Please tell us your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) er.email = 'Please enter a valid email address.';
    if (!values.type) er.type = 'Please choose the kind of project.';
    if (values.message.trim().length < 20) er.message = 'A sentence or two about the project helps us reply properly (20 characters or more).';
    return er;
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const er = validate();
    setErrors(er);
    const first = (['name', 'email', 'type', 'message'] as const).find((k) => er[k]);
    if (first) {
      document.getElementById(`${id}-${first}`)?.focus();
      return;
    }
    setState('sending');
    window.setTimeout(() => setState('sent'), 1400);
  };

  const reset = () => {
    setValues({ name: '', email: '', type: '', message: '' });
    setState('idle');
  };

  const err = (k: keyof Errors) => (
    <p id={`${id}-${k}-err`} role="alert" className="mt-2 min-h-5 text-[0.8125rem] text-[#9a4630]">
      {errors[k]}
    </p>
  );

  return (
    <section id="contact" className="relative pb-24 pt-24 lg:pb-40 lg:pt-36" aria-labelledby="contact-title">
      <div className="frame">
        <Marker index="08" title="Contact" />
        <Lines
          id="contact-title"
          label="Let’s create something timeless."
          className="display-caps mt-12 text-[clamp(2.4rem,8vw,9.4rem)] leading-[0.96] lg:mt-20"
          lines={['Let’s create', <span className="italic text-bronze-deep lg:pl-[1.2em]">something timeless.</span>]}
        />

        <div className="mt-16 grid gap-x-12 gap-y-16 lg:mt-28 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Plate src="/images/contact" small={600} width={1200} height={1500} sizes="(min-width: 1024px) 30vw, 100vw" alt="An oak door standing open in a deep plaster reveal at dusk, a lamp lit in the hall beyond." className="aspect-[4/5]" />
            <Fade className="mt-10 grid grid-cols-2 gap-8 text-[0.98rem] leading-relaxed text-ink">
              <address className="not-italic">
                <span className="caption mb-2 block text-stone">Lisbon</span>
                Rua das Flores 28
                <br />
                1200-195 Lisboa
              </address>
              <address className="not-italic">
                <span className="caption mb-2 block text-stone">Milan</span>
                Via Solferino 11
                <br />
                20121 Milano
              </address>
              <p>
                <span className="caption mb-2 block text-stone">New projects</span>
                <a href="mailto:studio@atelier.example" className="link">
                  studio@atelier.example
                </a>
              </p>
              <p>
                <span className="caption mb-2 block text-stone">Telephone</span>
                <a href="tel:+351210000028" className="link">
                  +351 21 000 0028
                </a>
              </p>
            </Fade>
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <AnimatePresence mode="wait">
              {state === 'sent' ? (
                <motion.div key="sent" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }} className="flex min-h-[30rem] flex-col justify-center border-t border-charcoal/15 pt-12" role="status" aria-live="polite">
                  <p className="caption text-bronze">Message received</p>
                  <p className="display mt-6 text-[clamp(2.4rem,4.6vw,4.8rem)] leading-[1.02]">
                    Thank you, {values.name.trim().split(' ')[0]}. <span className="italic text-bronze-deep">We will write back by hand.</span>
                  </p>
                  <p className="mt-7 max-w-lg text-ink">
                    Your note about a {values.type.toLowerCase()} is with the studio. A partner replies to every enquiry personally, usually within three working days, at{' '}
                    <span className="text-charcoal">{values.email}</span>.
                  </p>
                  <p className="mt-4 text-[0.8125rem] text-stone">This is a concept site — nothing was actually sent or stored.</p>
                  <div className="mt-10">
                    <ArrowLink onClick={reset}>Send another message</ArrowLink>
                  </div>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={submit} noValidate exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.5 }} aria-label="Project enquiry">
                  <Fade>
                    <p className="display max-w-xl text-[clamp(1.5rem,2.1vw,2.1rem)] leading-[1.25] text-ink">Tell us about the place, the people and the life you imagine there. Every commission begins with a conversation.</p>
                  </Fade>
                  <Fade className="mt-12 grid gap-x-10 gap-y-3 sm:grid-cols-2" delay={0.1}>
                    <div>
                      <label htmlFor={`${id}-name`} className="caption text-stone">
                        Name
                      </label>
                      <input id={`${id}-name`} className="field" autoComplete="name" placeholder="Your full name" value={values.name} onChange={set('name')} aria-invalid={Boolean(errors.name)} aria-describedby={`${id}-name-err`} />
                      {err('name')}
                    </div>
                    <div>
                      <label htmlFor={`${id}-email`} className="caption text-stone">
                        Email
                      </label>
                      <input id={`${id}-email`} type="email" inputMode="email" className="field" autoComplete="email" placeholder="you@domain.com" value={values.email} onChange={set('email')} aria-invalid={Boolean(errors.email)} aria-describedby={`${id}-email-err`} />
                      {err('email')}
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor={`${id}-type`} className="caption text-stone">
                        Project type
                      </label>
                      <div className="relative">
                        <select id={`${id}-type`} className={`field appearance-none pr-10 ${values.type ? '' : 'text-stone'}`} value={values.type} onChange={set('type')} aria-invalid={Boolean(errors.type)} aria-describedby={`${id}-type-err`}>
                          <option value="" disabled>
                            Choose one
                          </option>
                          {TYPES.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                        <svg viewBox="0 0 12 12" width="11" height="11" fill="none" aria-hidden="true" className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2">
                          <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1" />
                        </svg>
                      </div>
                      {err('type')}
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor={`${id}-message`} className="caption text-stone">
                        Message
                      </label>
                      <textarea id={`${id}-message`} rows={4} className="field resize-y" placeholder="Where is the site? What should the place feel like?" value={values.message} onChange={set('message')} aria-invalid={Boolean(errors.message)} aria-describedby={`${id}-message-err`} />
                      {err('message')}
                    </div>
                  </Fade>
                  <Fade className="mt-6 flex flex-wrap items-center justify-between gap-6" delay={0.2}>
                    <p className="max-w-xs text-[0.8125rem] leading-relaxed text-stone">Concept site: this form validates and responds, but sends nothing anywhere.</p>
                    <button
                      type="submit"
                      disabled={state === 'sending'}
                      className="group relative overflow-hidden border border-charcoal px-10 py-5 transition-colors duration-700 ease-soft hover:text-ivory focus-visible:text-ivory disabled:opacity-70"
                    >
                      <span className="absolute inset-0 origin-bottom scale-y-0 bg-charcoal transition-transform duration-700 ease-soft group-hover:scale-y-100 group-focus-visible:scale-y-100" aria-hidden="true" />
                      <span className="caption relative flex items-center gap-4">
                        {state === 'sending' ? 'Sending…' : 'Send enquiry'}
                        <svg viewBox="0 0 12 12" width="11" height="11" fill="none" aria-hidden="true" className="transition-transform duration-700 ease-soft group-hover:translate-x-1">
                          <path d="M1 6h10M7 2l4 4-4 4" stroke="currentColor" strokeWidth="1" />
                        </svg>
                      </span>
                    </button>
                  </Fade>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
