import { useEffect, useId, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import { Wordmark } from '../components/Header';
import { SECTIONS, useSite } from '../context/Site';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { scrollToTarget } from '../lib/scroll';

const SOCIALS = [
  ['Instagram', 'https://www.instagram.com/'],
  ['YouTube', 'https://www.youtube.com/'],
  ['X', 'https://x.com/'],
  ['LinkedIn', 'https://www.linkedin.com/'],
];

function ModenaTime() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return <time dateTime={now.toISOString()}>{now.toLocaleTimeString('en-GB', { hour12: false, timeZone: 'Europe/Rome' })}</time>;
}

export function Footer() {
  const root = useRef<HTMLElement>(null);
  const { openRequest, openNotice } = useSite();
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'error' | 'done'>('idle');
  const id = useId();

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.from('.foot-letter', { yPercent: 105, duration: 1.6, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: '.foot-word', start: 'top 98%', once: true } });
  });

  const go = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    scrollToTarget(href);
  };
  const subscribe = (e: FormEvent) => {
    e.preventDefault();
    setState(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) ? 'done' : 'error');
  };
  const link = 'group relative inline-block py-1 font-display text-xl font-500 uppercase tracking-[0.12em] text-silver transition-colors duration-300 hover:text-white';
  const underline = <span className="absolute inset-x-0 bottom-0 h-px origin-right scale-x-0 bg-red transition-transform duration-500 ease-out group-hover:origin-left group-hover:scale-x-100" aria-hidden="true" />;

  return (
    <footer ref={root} className="relative overflow-hidden border-t border-white/10 bg-obsidian pt-16 lg:pt-24">
      <div className="shell">
        <div className="grid gap-x-10 gap-y-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <a href="#top" onClick={(e) => go(e, '#top')} className="text-4xl text-white" aria-label="VELOX — back to top">
              <Wordmark />
            </a>
            <p className="mt-6 max-w-xs font-display text-2xl font-500 uppercase leading-tight tracking-wide text-silver">
              Engineering the <span className="italic text-white">extraordinary.</span>
            </p>
            <form onSubmit={subscribe} noValidate className="mt-9 max-w-sm">
              <label htmlFor={id} className="label block">
                Dispatches from Modena
              </label>
              <div className={`mt-2 flex items-center border-b transition-colors duration-300 focus-within:border-red ${state === 'error' ? 'border-red-hot' : 'border-white/25'}`}>
                <input
                  id={id}
                  type="email"
                  autoComplete="email"
                  placeholder="you@domain.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setState('idle');
                  }}
                  aria-invalid={state === 'error'}
                  aria-describedby={`${id}-status`}
                  className="min-w-0 flex-1 bg-transparent py-3 text-base text-white placeholder:text-ash focus:outline-none"
                />
                <button type="submit" className="label py-3 pl-4 !text-white transition-colors hover:!text-red">
                  Subscribe →
                </button>
              </div>
              <p id={`${id}-status`} role="status" className={`mt-2 min-h-5 text-xs ${state === 'error' ? 'text-red-hot' : 'text-steel'}`}>
                {state === 'error' && 'That email address doesn’t look right.'}
                {state === 'done' && 'You’re on the list. (Concept site — nothing was sent.)'}
              </p>
            </form>
          </div>

          <nav aria-label="Footer" className="lg:col-span-4 lg:pl-8">
            <p className="label mb-5">The film</p>
            <ul className="grid grid-cols-2 gap-x-6">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} onClick={(e) => go(e, `#${s.id}`)} className={link}>
                    {s.label}
                    {underline}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="grid grid-cols-2 gap-8 lg:col-span-4">
            <address className="not-italic">
              <p className="label mb-5">Contact</p>
              <p className="text-[0.95rem] font-300 leading-relaxed text-silver">
                VELOX Automotive
                <br />
                Via dell’Autodromo 12
                <br />
                41123 Modena, Italy
              </p>
              <p className="mt-4 space-y-1 text-[0.95rem] font-300">
                <a href="mailto:concierge@velox.example" className="block text-white transition-colors hover:text-red">
                  concierge@velox.example
                </a>
                <a href="tel:+390590000012" className="block text-silver transition-colors hover:text-white">
                  +39 059 000 0012
                </a>
              </p>
              <button type="button" onClick={openRequest} className="label mt-5 !text-red">
                Request an experience →
              </button>
            </address>
            <div>
              <p className="label mb-5">Follow</p>
              <ul>
                {SOCIALS.map(([name, href]) => (
                  <li key={name}>
                    <a href={href} target="_blank" rel="noopener noreferrer" className={link}>
                      {name}
                      <span className="sr-only"> (opens in a new tab)</span>
                      {underline}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="foot-word mt-14 select-none overflow-hidden px-[var(--pad)] lg:mt-20" aria-hidden="true">
        <p className="display flex justify-between text-[27.5vw] font-800 leading-[0.76]">
          {'VELOX'.split('').map((l, i) => (
            <span key={i} className={`foot-letter inline-block ${i === 3 ? 'text-red' : 'metal'}`}>
              {l}
            </span>
          ))}
        </p>
      </div>

      <div className="shell">
        <div className="flex flex-col gap-4 border-t border-white/10 py-6 lg:flex-row lg:items-center lg:justify-between">
          <p className="text-xs font-300 text-steel">© 2026 VELOX Automotive — a concept experience. VELOX is a fictional brand.</p>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
            <span className="label">
              Modena <span className="tabular !text-white"><ModenaTime /></span>
            </span>
            <button type="button" onClick={() => openNotice('privacy')} className="label transition-colors hover:!text-white">
              Privacy
            </button>
            <button type="button" onClick={() => openNotice('terms')} className="label transition-colors hover:!text-white">
              Terms
            </button>
            <a href="#top" onClick={(e) => go(e, '#top')} className="label !text-white transition-colors hover:!text-red">
              Back to top ↑
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
