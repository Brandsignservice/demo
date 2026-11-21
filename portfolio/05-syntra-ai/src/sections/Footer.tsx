import type { ReactNode } from 'react';
import { useSite } from '../context/Site';
import { scrollToTarget } from '../lib/scroll';
import { Logo } from '../components/Logo';

type Item = { label: string; to?: string; note?: string };

const COLUMNS: Array<{ title: string; items: Item[] }> = [
  {
    title: 'Product',
    items: [
      { label: 'Platform', to: '#capabilities' },
      { label: 'Workspace', to: '#workspace' },
      { label: 'Playground', to: '#playground' },
      { label: 'Integrations', to: '#integrations' },
      { label: 'Pricing', to: '#pricing' },
    ],
  },
  {
    title: 'Platform',
    items: [
      { label: 'How it works', to: '#how' },
      { label: 'Use cases', to: '#use-cases' },
      { label: 'Platform analytics', to: '#metrics' },
      { label: 'Security', note: 'A real platform would publish its security model here: data handling, access control, audit and certifications.' },
      { label: 'System status', note: 'There is no system behind this concept, so there is no status to report. The availability figure on the page is a demonstration metric.' },
    ],
  },
  {
    title: 'Resources',
    items: [
      { label: 'Documentation', note: 'Documentation would live here. This concept has no API or SDK to document.' },
      { label: 'API reference', note: 'There is no API. The workspace and the playground on this page are front-end simulations.' },
      { label: 'Changelog', note: 'Nothing has shipped, because SYNTRA AI is a design and engineering concept.' },
      { label: 'Blog', note: 'A company blog would live here.' },
    ],
  },
];

const SOCIAL = ['X', 'LinkedIn', 'GitHub', 'YouTube'];

/** K · Footer. */
export function Footer() {
  const { openDialog } = useSite();
  const notice = (title: string, body: ReactNode) => openDialog({ kind: 'notice', eyebrow: 'Concept site', title, body });

  return (
    <footer className="relative border-t border-line/70 bg-void">
      <div className="wrap py-16 lg:py-24">
        <div className="grid grid-cols-1 gap-x-10 gap-y-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo />
            <p className="mt-6 max-w-xs font-[family-name:var(--font-display)] text-[1.5rem] font-semibold leading-tight tracking-tight">Intelligence in motion.</p>
            <p className="mt-5 max-w-sm text-[0.86rem] leading-relaxed text-dim">SYNTRA AI is a fictional company, created as a design and engineering concept. The platform, its customers, metrics and prices do not exist, and the interactive parts are front-end simulations.</p>
          </div>

          <nav className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4 lg:col-span-8" aria-label="Footer">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <h2 className="eyebrow text-dim">{col.title}</h2>
                <ul className="mt-5 space-y-3">
                  {col.items.map((item) => (
                    <li key={item.label}>
                      {item.to ? (
                        <a
                          href={item.to}
                          onClick={(e) => {
                            e.preventDefault();
                            scrollToTarget(item.to!);
                          }}
                          className="text-[0.92rem] text-mist transition-colors hover:text-snow"
                        >
                          {item.label}
                        </a>
                      ) : (
                        <button type="button" className="text-left text-[0.92rem] text-mist transition-colors hover:text-snow" onClick={() => notice(item.label, <p>{item.note}</p>)}>
                          {item.label}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div>
              <h2 className="eyebrow text-dim">Contact</h2>
              <address className="mt-5 space-y-3 text-[0.92rem] not-italic text-mist">
                <p>
                  64 Signal Street
                  <br />
                  San Francisco, CA
                </p>
                <p className="mono text-[0.8rem]">hello@syntra.example</p>
                <p className="mono text-[0.8rem]">+1 (555) 010-0164</p>
              </address>
              <button type="button" className="mt-3 text-left text-[0.78rem] text-dim underline decoration-line underline-offset-4 hover:text-mist" onClick={() => notice('Contact details', <p>The address, email and phone number are placeholders. They use reserved example ranges and do not reach anyone.</p>)}>
                About these details
              </button>
            </div>
          </nav>
        </div>

        <div className="mt-16 flex flex-col gap-6 border-t border-line/70 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <ul className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Social media">
            {SOCIAL.map((s) => (
              <li key={s}>
                <button type="button" className="eyebrow text-mist transition-colors hover:text-snow" onClick={() => notice(`SYNTRA AI on ${s}`, <p>There is no profile to follow, because the company is fictional. In a real project this would open the brand’s channel.</p>)}>
                  {s}
                </button>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.78rem] text-dim">
            <span>© 2026 SYNTRA AI · a concept</span>
            <button type="button" className="hover:text-mist" onClick={() => notice('Privacy', <p>This site sets no cookies, stores nothing and sends nothing to a server. Forms only check what you type and then confirm.</p>)}>
              Privacy
            </button>
            <button type="button" className="hover:text-mist" onClick={() => notice('Terms', <p>There are no terms, because there is no service. Everything here is a demonstration.</p>)}>
              Terms
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
