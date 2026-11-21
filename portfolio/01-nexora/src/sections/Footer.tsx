import { useEffect, useId, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import { LogoMark } from '../components/Logo';
import { Magnetic } from '../components/Magnetic';
import { NAV_LINKS } from '../components/Nav';
import { useExperience } from '../context/Experience';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { scrollToTarget } from '../lib/scroll';
import { FINISHES, FINISH_ORDER } from '../lib/watch/finishes';

const SOCIALS = [
  { label: 'Instagram', href: 'https://www.instagram.com/' },
  { label: 'X / Twitter', href: 'https://x.com/' },
  { label: 'YouTube', href: 'https://www.youtube.com/' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/' },
];

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <time dateTime={now.toISOString()} className="tabular font-mono text-xs tracking-[0.2em] text-bone" suppressHydrationWarning>
      {now.toLocaleTimeString('en-GB', { hour12: false })}
    </time>
  );
}

export function Footer() {
  const root = useRef<HTMLElement>(null);
  const { setFinish, openReserve, openNotice } = useExperience();
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'error' | 'done'>('idle');
  const id = useId();

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.from('.footer-letter', {
      yPercent: 100,
      duration: 1.5,
      ease: 'expo.out',
      stagger: 0.06,
      scrollTrigger: { trigger: '.footer-word', start: 'top 96%', once: true },
    });
  });

  const go = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    scrollToTarget(href);
  };

  const subscribe = (e: FormEvent) => {
    e.preventDefault();
    setState(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) ? 'done' : 'error');
  };

  const linkCls =
    'group inline-flex items-center gap-2 text-[0.9375rem] text-bone/70 transition-colors duration-300 hover:text-bone';
  const dash = <span className="h-px w-0 bg-ember transition-[width] duration-500 ease-expo group-hover:w-4" aria-hidden="true" />;

  return (
    <footer ref={root} className="relative z-30 overflow-clip bg-ink pt-20 lg:pt-28">
      <div className="absolute inset-x-0 top-0 h-px bg-white/[0.07]" />
      <div className="wrap">
        <div className="grid gap-x-8 gap-y-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <a href="#top" onClick={(e) => go(e, '#top')} className="inline-flex items-center gap-3" aria-label="NEXORA — back to top">
              <LogoMark className="size-9 text-bone" />
              <span className="text-sm font-medium uppercase tracking-[0.42em]">Nexora</span>
            </a>
            <p className="headline mt-8 max-w-md text-3xl lg:text-[2.5rem]">
              Dispatches from the workshop. <span className="serif-accent text-mist">Rarely, and worth it.</span>
            </p>
            <form onSubmit={subscribe} noValidate className="mt-8 max-w-md">
              <label htmlFor={id} className="sr-only">
                Email address
              </label>
              <div className={`flex items-center gap-2 rounded-full border bg-white/[0.03] p-1.5 pl-5 transition-colors duration-300 focus-within:border-ember ${state === 'error' ? 'border-ember-hot' : 'border-white/15'}`}>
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
                  className="h-10 min-w-0 flex-1 bg-transparent text-base text-bone placeholder:text-fog focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-10 shrink-0 rounded-full bg-bone px-5 text-[0.6875rem] font-medium uppercase tracking-[0.16em] text-ink transition-colors duration-300 hover:bg-ember"
                >
                  Subscribe
                </button>
              </div>
              <p id={`${id}-status`} role="status" className={`mt-3 min-h-5 text-xs ${state === 'error' ? 'text-ember-hot' : 'text-mist'}`}>
                {state === 'error' && 'That email doesn’t look right — try again.'}
                {state === 'done' && 'You’re on the list. (Concept site — nothing was sent.)'}
              </p>
            </form>
          </div>

          <nav className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7 lg:pl-12" aria-label="Footer">
            <div>
              <p className="eyebrow mb-6">Explore</p>
              <ul className="space-y-3">
                {NAV_LINKS.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} onClick={(e) => go(e, l.href)} className={linkCls}>
                      {dash}
                      {l.label}
                    </a>
                  </li>
                ))}
                <li>
                  <a href="#lifestyle" onClick={(e) => go(e, '#lifestyle')} className={linkCls}>
                    {dash}
                    Lifestyle
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <p className="eyebrow mb-6">Series One</p>
              <ul className="space-y-3">
                {FINISH_ORDER.map((fid) => (
                  <li key={fid}>
                    <a
                      href="#collection"
                      onClick={(e) => {
                        setFinish(fid);
                        go(e, '#collection');
                      }}
                      className={linkCls}
                    >
                      {dash}
                      <span className="size-2.5 rounded-full ring-1 ring-white/25" style={{ background: FINISHES[fid].swatch }} aria-hidden="true" />
                      {FINISHES[fid].name}
                    </a>
                  </li>
                ))}
                <li>
                  <button type="button" onClick={openReserve} className={`${linkCls} !text-ember`}>
                    {dash}
                    Reserve yours
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <p className="eyebrow mb-6">Follow</p>
              <ul className="space-y-3">
                {SOCIALS.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className={linkCls}>
                      {dash}
                      {s.label}
                      <svg width="9" height="9" viewBox="0 0 9 9" fill="none" aria-hidden="true" className="opacity-50">
                        <path d="M1 8 8 1M3 1h5v5" stroke="currentColor" strokeWidth="1.2" />
                      </svg>
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>
      </div>

      <div className="footer-word mt-16 select-none overflow-hidden px-[var(--gutter)] lg:mt-24" aria-hidden="true">
        <div className="flex justify-between text-[21.5vw] font-medium uppercase leading-[0.78] tracking-[-0.04em]">
          {'NEXORA'.split('').map((l, i) => (
            <span
              key={i}
              className="footer-letter inline-block bg-clip-text text-transparent"
              style={{ backgroundImage: 'linear-gradient(180deg, rgba(244,242,237,0.95) 0%, rgba(201,204,209,0.5) 45%, rgba(201,204,209,0.04) 100%)' }}
            >
              {l}
            </span>
          ))}
        </div>
      </div>

      <div className="wrap relative">
        <div className="flex flex-col gap-5 border-t border-white/10 py-7 lg:flex-row lg:items-center lg:justify-between">
          <p className="text-xs text-mist">© 2026 NEXORA. A concept experience — NEXORA is a fictional brand.</p>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
            <span className="flex items-center gap-3">
              <span className="eyebrow">Local time</span>
              <Clock />
            </span>
            <button type="button" onClick={() => openNotice('privacy')} className="text-xs text-mist transition-colors hover:text-bone">
              Privacy
            </button>
            <button type="button" onClick={() => openNotice('terms')} className="text-xs text-mist transition-colors hover:text-bone">
              Terms
            </button>
            <Magnetic strength={0.4}>
              <a
                href="#top"
                onClick={(e) => go(e, '#top')}
                className="group flex items-center gap-3 text-[0.6875rem] font-medium uppercase tracking-[0.16em] text-bone"
              >
                Back to top
                <span className="grid size-9 place-items-center rounded-full border border-white/20 transition-colors duration-300 group-hover:border-ember group-hover:bg-ember group-hover:text-ink">
                  <svg viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden="true">
                    <path d="M8 14V3M3.5 7.5 8 3l4.5 4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </a>
            </Magnetic>
          </div>
        </div>
      </div>
    </footer>
  );
}
