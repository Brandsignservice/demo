import { useId, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useReveals } from '../hooks/useReveals';
import { Arrow } from '../components/Icons';
import { Picture } from '../components/Picture';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Status = 'idle' | 'sending' | 'done';

/** H · Newsletter: validated in the browser. Nothing is sent anywhere. */
export function Newsletter() {
  const root = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const consentBox = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; consent?: string }>({});
  const [status, setStatus] = useState<Status>('idle');
  const emailId = useId();
  const errId = useId();
  const consentErrId = useId();
  useReveals(root);

  const validate = (value: string, agreed: boolean) => {
    const next: { email?: string; consent?: string } = {};
    const v = value.trim();
    if (!v) next.email = 'Please enter your email address.';
    else if (!EMAIL.test(v)) next.email = 'That address looks incomplete. Please check it.';
    if (!agreed) next.consent = 'Please confirm you would like to hear from the Maison.';
    return next;
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (status !== 'idle') return;
    const next = validate(email, consent);
    setErrors(next);
    if (next.email) {
      input.current?.focus();
      return;
    }
    if (next.consent) {
      consentBox.current?.focus();
      return;
    }
    setStatus('sending');
    window.setTimeout(() => setStatus('done'), 900);
  };

  return (
    <section ref={root} id="newsletter" className="relative overflow-hidden bg-shell text-ink" aria-labelledby="newsletter-title">
      <div className="gutter grid grid-cols-1 gap-x-8 gap-y-12 pb-24 pt-20 lg:grid-cols-12 lg:items-center lg:pb-36 lg:pt-36">
        <figure className="mx-auto w-[64%] max-w-xs lg:col-span-4 lg:col-start-1 lg:mx-0 lg:w-full lg:max-w-none">
          <div className="arch aspect-[3/4] bg-bordeaux" data-image>
            <Picture src="/images/news-portrait" alt="Portrait of a woman in an ivory silk blouse, eyes closed, turned toward window light in front of a burgundy velvet curtain." sizes="(min-width: 1024px) 30vw, 64vw" className="size-full object-cover" />
          </div>
        </figure>

        <div className="lg:col-span-7 lg:col-start-6">
          <p className="label text-bordeaux" data-fade>
            H · Letters from the Maison
          </p>
          <h2 id="newsletter-title" className="display mt-7 text-[clamp(2.7rem,12vw,5rem)] text-bordeaux lg:text-[clamp(4rem,6.6vw,8.2rem)]" data-lines aria-label="Let elegance find you.">
            <span className="mask" aria-hidden="true">
              <span>Let elegance</span>
            </span>
            <span className="mask" aria-hidden="true">
              <span>
                <span className="serif-i mr-[0.12em] text-[0.68em] lowercase">find</span>you.
              </span>
            </span>
          </h2>
          <p className="body mt-7 max-w-md text-ink/80" data-fade>
            Four letters a year: the new collection before it is shown, notes from the atelier, and invitations to the salon. Nothing else, ever.
          </p>

          <div className="mt-10 max-w-xl" data-fade data-delay="0.1">
            <AnimatePresence mode="wait" initial={false}>
              {status === 'done' ? (
                <motion.div key="done" role="status" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} className="border-t border-bordeaux/30 pt-7">
                  <p className="serif text-[clamp(1.7rem,3vw,2.5rem)] leading-tight text-bordeaux">
                    Merci. <span className="serif-i">The first letter will find you.</span>
                  </p>
                  <p className="mt-4 text-[0.88rem] leading-relaxed text-smoke">
                    This is a concept storefront, so no address was stored and no email will be sent to <span className="break-all text-ink">{email.trim()}</span>.
                  </p>
                  <button
                    type="button"
                    className="label drawn mt-6"
                    onClick={() => {
                      setStatus('idle');
                      setEmail('');
                      setConsent(false);
                    }}
                  >
                    Use another address
                  </button>
                </motion.div>
              ) : (
                <motion.form key="form" noValidate onSubmit={submit} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35 }}>
                  <label htmlFor={emailId} className="label-sm text-smoke">
                    Email address
                  </label>
                  <div className={`flex items-end gap-3 border-b transition-colors duration-300 ${errors.email ? 'border-wine' : 'border-ink focus-within:border-bordeaux'}`}>
                    <input
                      ref={input}
                      id={emailId}
                      type="email"
                      name="email"
                      autoComplete="email"
                      inputMode="email"
                      spellCheck={false}
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((prev) => ({ ...prev, email: validate(e.target.value, true).email }));
                      }}
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email ? errId : undefined}
                      className="serif min-w-0 flex-1 bg-transparent py-3 text-[clamp(1.25rem,2.2vw,1.8rem)] outline-none"
                    />
                    <button type="submit" className="label group flex h-12 shrink-0 items-center gap-3 text-bordeaux disabled:opacity-50" disabled={status === 'sending'}>
                      {status === 'sending' ? 'Sending…' : 'Subscribe'}
                      <Arrow className="transition-transform duration-500 group-hover:translate-x-1.5" />
                    </button>
                  </div>
                  <p id={errId} role="alert" className="mt-2 min-h-5 text-[0.82rem] text-wine">
                    {errors.email}
                  </p>

                  <label className="mt-3 flex cursor-pointer items-start gap-3.5">
                    <input
                      ref={consentBox}
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => {
                        setConsent(e.target.checked);
                        if (e.target.checked) setErrors((prev) => ({ ...prev, consent: undefined }));
                      }}
                      aria-invalid={!!errors.consent}
                      aria-describedby={errors.consent ? consentErrId : undefined}
                      className="peer sr-only"
                    />
                    <span className={`mt-0.5 flex size-5 shrink-0 items-center justify-center border transition-colors duration-300 peer-focus-visible:outline peer-focus-visible:outline-[1.5px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-champagne ${consent ? 'border-bordeaux bg-bordeaux' : errors.consent ? 'border-wine' : 'border-ink/40'}`} aria-hidden="true">
                      <svg viewBox="0 0 12 10" className={`h-2.5 w-3 text-ivory transition-opacity duration-200 ${consent ? 'opacity-100' : 'opacity-0'}`} fill="none" stroke="currentColor" strokeWidth="1.4">
                        <path d="M1 5.2 4.3 8.5 11 1.2" />
                      </svg>
                    </span>
                    <span className="text-[0.85rem] leading-relaxed text-ink/75">Yes, I would like to receive the Maison’s letters. I can change my mind at any time.</span>
                  </label>
                  <p id={consentErrId} role="alert" className="mt-2 min-h-5 text-[0.82rem] text-wine">
                    {errors.consent}
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
