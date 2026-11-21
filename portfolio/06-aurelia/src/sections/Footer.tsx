import type { MouseEvent } from 'react';
import { ArrowUpRight } from '../components/Icons';
import { Mark } from '../components/Logo';
import { useSite } from '../context/Site';
import { DESTINATIONS, SECTIONS } from '../data/content';
import { scrollToTarget } from '../lib/scroll';

const SOCIALS = ['Instagram', 'Pinterest', 'YouTube'];

export function Footer() {
  const { openModal, notify } = useSite();
  const go = (id: string) => (e: MouseEvent) => {
    e.preventDefault();
    scrollToTarget(`#${id}`);
  };

  return (
    <footer className="grain relative overflow-hidden bg-abyss text-shell">
      <div className="wrap pb-8 pt-[clamp(4rem,8vw,7rem)]">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <a href="#top" onClick={go('top')} className="inline-flex items-center gap-3 rounded-full" aria-label="Aurelia — back to top">
              <Mark className="h-10 w-10" />
              <span className="serif text-2xl uppercase tracking-[0.3em]">Aurelia</span>
            </a>
            <p className="serif-i mt-6 max-w-xs text-2xl leading-snug text-shell/85">Extraordinary places, meaningful journeys.</p>
            <button type="button" onClick={() => openModal({ kind: 'inquiry' })} className="btn btn-sun btn-sm mt-8">
              Plan your journey
            </button>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 lg:col-span-8">
            <div>
              <h2 className="label text-shell/55">Explore</h2>
              <ul className="mt-4 space-y-0.5">
                {SECTIONS.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} onClick={go(s.id)} className="link text-shell/85 hover:text-shell">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="label text-shell/55">Destinations</h2>
              <ul className="mt-4 space-y-0.5">
                {DESTINATIONS.map((d) => (
                  <li key={d.id}>
                    <button type="button" onClick={() => openModal({ kind: 'destination', id: d.id })} className="link text-left text-shell/85 hover:text-shell">
                      {d.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="label text-shell/55">Company</h2>
              <ul className="mt-4 space-y-0.5">
                <li>
                  <a href="#difference" onClick={go('difference')} className="link text-shell/85 hover:text-shell">
                    The Aurelia difference
                  </a>
                </li>
                <li>
                  <a href="#voices" onClick={go('voices')} className="link text-shell/85 hover:text-shell">
                    Traveller stories
                  </a>
                </li>
                <li>
                  <a href="#newsletter" onClick={go('newsletter')} className="link text-shell/85 hover:text-shell">
                    The Aurelia letter
                  </a>
                </li>
                <li>
                  <button type="button" onClick={() => openModal({ kind: 'credits' })} className="link text-left text-shell/85 hover:text-shell">
                    Photography credits
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="label text-shell/55">Contact</h2>
              <address className="mt-5 min-w-0 space-y-2 not-italic text-shell/85">
                <p>
                  Maison Aurelia
                  <br />
                  12 Quai des Voyageurs
                  <br />
                  Lisbon — fictional address
                </p>
                <p>
                  <button type="button" onClick={() => openModal({ kind: 'inquiry' })} className="link text-left [overflow-wrap:anywhere] hover:text-shell">
                    journeys@
                    <wbr />
                    aurelia.example
                  </button>
                </p>
                <p className="text-shell/60">+00 000 000 000 (not a real number)</p>
              </address>
              <ul className="mt-6 flex flex-wrap gap-2" aria-label="Social profiles">
                {SOCIALS.map((s) => (
                  <li key={s}>
                    <button type="button" onClick={() => notify(`${s} is not linked — Aurelia is a concept brand without real profiles.`)} className="chip border-white/25 text-shell/85 transition-colors hover:border-sunset hover:text-shell">
                      {s} <ArrowUpRight className="h-3 w-3" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>

        <p className="display pointer-events-none mt-[clamp(3rem,7vw,6rem)] select-none text-center text-[clamp(4rem,21.5vw,22rem)] leading-[0.78] text-shell/[0.07]" aria-hidden>
          Aurelia
        </p>

        <div className="mt-8 flex flex-col gap-4 border-t border-white/15 pt-6 text-sm text-shell/60 md:flex-row md:items-center md:justify-between">
          <p>© 2026 Aurelia — a fictional travel brand created as a portfolio concept. No real bookings are processed.</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <button type="button" onClick={() => openModal({ kind: 'credits' })} className="link hover:text-shell">
              Photo credits
            </button>
            <a href="#top" onClick={go('top')} className="link hover:text-shell">
              Back to top ↑
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
