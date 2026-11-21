import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { NAV, useSite } from '../context/Site';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { scrollToTarget } from '../lib/scroll';

const SOCIALS = [
  ['Instagram', 'https://www.instagram.com/'],
  ['Pinterest', 'https://www.pinterest.com/'],
  ['LinkedIn', 'https://www.linkedin.com/'],
  ['Behance', 'https://www.behance.net/'],
];

function LisbonTime() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(t);
  }, []);
  return <time dateTime={now.toISOString()}>{now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Lisbon' })}</time>;
}

export function Footer() {
  const root = useRef<HTMLElement>(null);
  const { openNotice } = useSite();

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.from('.foot-letter', { yPercent: 100, duration: 2, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.foot-word', start: 'top 96%', once: true } });
  });

  const go = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    scrollToTarget(href);
  };

  return (
    <footer ref={root} className="relative overflow-hidden bg-night text-ivory">
      <div className="frame pt-20 lg:pt-28">
        <div className="grid gap-x-10 gap-y-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="display text-[clamp(2rem,3.4vw,3.5rem)] leading-[1.1]">
              Spaces that speak — <span className="italic text-sand">quietly, and for a long time.</span>
            </p>
            <p className="mt-8 max-w-sm text-[0.98rem] leading-relaxed text-ivory/60">
              Atelier is an architecture and interior design practice with studios in Lisbon and Milan, working on a small number of houses each year.
            </p>
          </div>

          <nav aria-label="Footer" className="lg:col-span-2 lg:col-start-7">
            <p className="caption mb-5 text-ivory/45">Index</p>
            <ul className="space-y-2.5">
              {NAV.map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`} onClick={(e) => go(e, `#${n.id}`)} className="link text-[0.98rem] text-ivory/85 hover:text-ivory">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-2">
            <p className="caption mb-5 text-ivory/45">Follow</p>
            <ul className="space-y-2.5">
              {SOCIALS.map(([name, href]) => (
                <li key={name}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className="link text-[0.98rem] text-ivory/85 hover:text-ivory">
                    {name}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <address className="not-italic lg:col-span-2">
            <p className="caption mb-5 text-ivory/45">Studio</p>
            <p className="text-[0.98rem] leading-relaxed text-ivory/85">
              Rua das Flores 28
              <br />
              1200-195 Lisboa, Portugal
            </p>
            <p className="mt-4 space-y-1.5 text-[0.98rem]">
              <a href="mailto:studio@atelier.example" className="link block w-fit text-ivory/85 hover:text-ivory">
                studio@atelier.example
              </a>
              <a href="tel:+351210000028" className="link block w-fit text-ivory/85 hover:text-ivory">
                +351 21 000 0028
              </a>
            </p>
            <p className="caption mt-5 text-ivory/45">
              Lisbon <span className="tabular text-ivory/85"><LisbonTime /></span>
            </p>
          </address>
        </div>
      </div>

      <div className="foot-word mt-16 select-none overflow-hidden px-[var(--pad)] lg:mt-24" aria-hidden="true">
        <p className="display-caps flex justify-between text-[19.5vw] leading-[0.8] tracking-normal text-ivory/[0.92]">
          {'ATELIER'.split('').map((l, i) => (
            <span key={i} className="foot-letter inline-block">
              {l}
            </span>
          ))}
        </p>
      </div>

      <div className="frame">
        <div className="mt-8 flex flex-col gap-4 border-t border-ivory/15 py-7 lg:flex-row lg:items-center lg:justify-between">
          <p className="text-[0.8125rem] text-ivory/50">© 2026 Atelier. A concept experience — Atelier is a fictional studio.</p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-ivory/70">
            <button type="button" onClick={() => openNotice('privacy')} className="caption link">
              Privacy
            </button>
            <button type="button" onClick={() => openNotice('terms')} className="caption link">
              Imprint
            </button>
            <a href="#top" onClick={(e) => go(e, '#top')} className="caption link text-ivory">
              Back to top ↑
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
