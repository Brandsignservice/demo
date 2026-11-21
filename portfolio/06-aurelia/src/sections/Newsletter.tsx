import { useId, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Arrow, Check } from '../components/Icons';
import { Picture } from '../components/Picture';
import { useSite } from '../context/Site';
import { useReveals } from '../hooks/useReveals';
import { gsap } from '../lib/gsap';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const EASE = [0.22, 1, 0.36, 1] as const;

export function Newsletter() {
  const { notify } = useSite();
  const uid = useId();
  const root = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  useReveals(root, [], () => {
    gsap.fromTo('[data-letter-img]', { yPercent: -9 }, { yPercent: 9, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  const check = (value: string) => {
    const v = value.trim();
    if (!v) return 'Please enter your email address.';
    if (!EMAIL.test(v)) return 'That does not look like a complete email address — it needs an @ and a domain.';
    return '';
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const problem = check(email);
    setError(problem);
    if (problem) {
      input.current?.focus();
      return;
    }
    setDone(email.trim());
    setEmail('');
    notify('Subscribed — in spirit. Nothing was sent or stored.');
  };

  return (
    <section id="newsletter" ref={root} className="relative bg-ivory pb-[clamp(4.5rem,10vw,9rem)]" aria-labelledby="newsletter-title">
      <div className="wrap">
        <div className="grid grid-cols-1 overflow-hidden rounded-[2rem] bg-sand md:rounded-[3rem] lg:grid-cols-2">
          <div data-image className="relative min-h-[15rem] overflow-hidden sm:min-h-[20rem] lg:min-h-[34rem]">
            <div data-letter-img className="absolute -inset-y-[11%] inset-x-0">
              <Picture src="/images/letter" mobileSrc="/images/letter-m" mobileMedia="(min-width: 1024px)" alt="A wave breaking along a pale beach, seen from directly above" sizes="(min-width: 1024px) 50vw, 100vw" className="h-full w-full object-cover" />
            </div>
          </div>

          <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-[clamp(2.5rem,5vw,5rem)]">
            <p data-fade className="label eyebrow text-ink/60">
              The Aurelia letter
            </p>
            <h2 id="newsletter-title" data-lines className="display mt-5 text-[clamp(2.3rem,4.8vw,4.4rem)]">
              <span className="mask">
                <span>The world,</span>
              </span>
              <span className="mask">
                <span className="serif-i text-ember">delivered</span>
              </span>
              <span className="mask">
                <span>to you.</span>
              </span>
            </h2>
            <p data-fade className="mt-5 max-w-md leading-relaxed text-ink/70">
              One letter a month: a place worth knowing, a story from the road, and the occasional address we have been keeping to ourselves.
            </p>

            <div data-fade className="mt-8 min-h-[9.5rem]">
              <AnimatePresence mode="wait" initial={false}>
                {done ? (
                  <motion.div key="done" role="status" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: EASE }} className="flex items-start gap-4">
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.6, ease: EASE, delay: 0.1 }} className="grid h-12 w-12 flex-none place-items-center rounded-full bg-ocean text-shell">
                      <Check className="h-5 w-5" />
                    </motion.span>
                    <div>
                      <p className="serif text-2xl leading-tight">Welcome aboard.</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink/70">
                        <span className="font-semibold text-ink">{done}</span> passed validation. This is a concept site, so no letter will arrive and the address was not stored.
                      </p>
                      <button type="button" onClick={() => setDone('')} className="link mt-3 text-sm font-semibold text-ocean">
                        Use a different address
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form key="form" noValidate onSubmit={submit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                    <label htmlFor={`${uid}-email`} className="label text-ink/65">
                      Email address
                    </label>
                    <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
                      <input
                        ref={input}
                        id={`${uid}-email`}
                        name="email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (error) setError(check(e.target.value));
                        }}
                        aria-invalid={error ? true : undefined}
                        aria-describedby={error ? `${uid}-error` : `${uid}-note`}
                        className="field !rounded-full !px-6 sm:flex-1"
                      />
                      <button type="submit" className="btn btn-ocean">
                        Subscribe <Arrow />
                      </button>
                    </div>
                    {error ? (
                      <p id={`${uid}-error`} role="alert" className="mt-2.5 text-sm text-ember">
                        {error}
                      </p>
                    ) : (
                      <p id={`${uid}-note`} className="mt-2.5 text-sm text-ink/55">
                        Concept site — nothing is sent or stored.
                      </p>
                    )}
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
