import { useRef, useState } from 'react';
import { useReveals } from '../hooks/useReveals';
import { Mark } from '../components/Logo';
import { SectionHead } from '../components/Ui';

/**
 * Integration targets named in the brief. They are shown by name with a neutral monogram,
 * not with their logos: this is a concept and no partnership exists.
 */
const TOOLS = [
  { name: 'Slack', role: 'Approvals and alerts in the channels your team already uses.', angle: -90, ring: 0 },
  { name: 'Shopify', role: 'Orders, stock and pricing kept in step with what agents decide.', angle: -30, ring: 1 },
  { name: 'Google Workspace', role: 'Reads mail, calendars and documents with the access you grant.', angle: 30, ring: 0 },
  { name: 'Notion', role: 'Knowledge for assistants to cite, and a place to publish reports.', angle: 90, ring: 1 },
  { name: 'HubSpot', role: 'Leads enriched, scored and routed without leaving the CRM.', angle: 150, ring: 0 },
  { name: 'Zapier', role: 'A bridge to the long tail of tools without a native connector.', angle: 210, ring: 1 },
];
const RADII = [34, 45];

/** H · Integrations: the tools around the core. Hover or focus a name to trace its connection. */
export function Integrations() {
  const root = useRef<HTMLElement>(null);
  const [hot, setHot] = useState<number | null>(null);
  useReveals(root);

  return (
    <section ref={root} id="integrations" className="relative overflow-hidden py-24 lg:py-40" aria-labelledby="integrations-title">
      <div className="wrap grid grid-cols-1 gap-x-14 gap-y-14 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <SectionHead index="H" label="Integrations">
            <h2 id="integrations-title" className="display mt-7 text-[clamp(2.1rem,8.6vw,3.8rem)] lg:text-[clamp(2.6rem,4vw,4.2rem)]" data-lines>
              <span className="mask">
                <span>It works where</span>
              </span>
              <span className="mask">
                <span>
                  you <span className="ink-signal">already</span> work.
                </span>
              </span>
            </h2>
          </SectionHead>
          <p className="lede mt-7 max-w-md" data-fade>
            SYNTRA is designed to sit on top of the tools a business already runs, with scoped permissions for each one.
          </p>
          <ul className="mt-9 border-t border-line/70" data-stagger>
            {TOOLS.map((t, i) => (
              <li key={t.name} className="border-b border-line/70">
                <button type="button" className={`group flex w-full items-baseline gap-5 py-4 text-left transition-colors duration-300 ${hot === i ? 'text-snow' : 'text-mist'}`} onPointerEnter={() => setHot(i)} onPointerLeave={() => setHot(null)} onFocus={() => setHot(i)} onBlur={() => setHot(null)} aria-pressed={hot === i} onClick={() => setHot(hot === i ? null : i)}>
                  <span className="w-40 shrink-0 font-[family-name:var(--font-display)] text-[1.1rem] font-semibold tracking-tight text-snow">{t.name}</span>
                  <span className="text-[0.88rem] leading-snug">{t.role}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-md text-[0.78rem] leading-relaxed text-dim" data-fade>
            Product names belong to their respective owners and are listed only to illustrate the concept. SYNTRA AI is fictional and has no partnership with or endorsement from any of them.
          </p>
        </div>

        <div className="relative mx-auto aspect-square w-[74%] max-w-[34rem] sm:w-[80%] lg:col-span-6 lg:w-full" data-fade aria-hidden="true">
          <div className="absolute inset-[14%] rounded-full bg-[radial-gradient(closest-side,rgba(109,61,245,0.28),transparent)]" />
          <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
            {RADII.map((r) => (
              <circle key={r} cx="50" cy="50" r={r} fill="none" stroke="rgba(148,158,255,0.16)" strokeWidth="0.25" strokeDasharray="0.8 1.6" />
            ))}
            {TOOLS.map((t, i) => {
              const a = (t.angle * Math.PI) / 180;
              const r = RADII[t.ring];
              const on = hot === i;
              return <line key={t.name} x1="50" y1="50" x2={50 + Math.cos(a) * r} y2={50 + Math.sin(a) * r} stroke={on ? '#22d3ee' : 'rgba(139,92,246,0.5)'} strokeWidth={on ? 0.5 : 0.25} strokeDasharray="1.2 1.8" style={{ animation: `dash ${on ? 0.8 : 2.6}s linear infinite`, transition: 'stroke 0.3s' }} />;
            })}
          </svg>
          {TOOLS.map((t, i) => {
            const a = (t.angle * Math.PI) / 180;
            const r = RADII[t.ring];
            const on = hot === i;
            return (
              <div key={t.name} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${50 + Math.cos(a) * r}%`, top: `${50 + Math.sin(a) * r}%` }}>
                <div className={`flex items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-3.5 ring-1 backdrop-blur transition-[background-color,box-shadow,transform] duration-300 ${on ? 'scale-110 bg-indigo-hi ring-cyan shadow-[0_0_30px_-4px_rgba(34,211,238,0.6)]' : 'bg-navy/90 ring-line'}`} style={{ animation: `drift ${6 + i}s ease-in-out ${i * 0.6}s infinite` }}>
                  <span className={`mono flex size-7 items-center justify-center rounded-full text-[0.72rem] font-semibold ${on ? 'bg-cyan text-void' : 'bg-snow/10 text-snow'}`}>{t.name[0]}</span>
                  <span className="whitespace-nowrap text-[0.74rem] font-medium text-snow sm:text-[0.82rem]">{t.name}</span>
                </div>
              </div>
            );
          })}
          <div className="absolute left-1/2 top-1/2 flex size-[22%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-navy shadow-[0_0_60px_0_rgba(109,61,245,0.6)] ring-1 ring-violet-hi/60">
            <span className="absolute inset-0 rounded-full ring-1 ring-violet/50" style={{ animation: 'ping 3s ease-out infinite' }} />
            <Mark className="size-1/2" />
          </div>
        </div>
      </div>
    </section>
  );
}
