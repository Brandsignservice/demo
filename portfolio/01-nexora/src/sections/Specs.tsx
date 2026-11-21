import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FadeIn, SplitReveal } from '../components/Reveal';
import { SectionLabel } from '../components/SectionLabel';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';

const GROUPS: Array<{ id: string; title: string; summary: string; rows: Array<[string, string]> }> = [
  {
    id: 'case',
    title: 'Case & materials',
    summary: '44 mm · 52 g',
    rows: [
      ['Case', 'Grade 5 titanium (Ti-6Al-4V), single-billet'],
      ['Dimensions', '44.0 × 44.0 × 10.9 mm'],
      ['Weight', '52 g without band'],
      ['Crystal', 'Double-domed sapphire, AR-coated both sides'],
      ['Bezel', 'Zirconia ceramic, laser-engraved 60-minute scale'],
      ['Water resistance', '10 ATM / 100 m · ISO 22810'],
      ['Band', '22 mm FKM, tool-free quick-release'],
    ],
  },
  {
    id: 'display',
    title: 'Display',
    summary: '1.9″ LTPO · 2,000 nits',
    rows: [
      ['Panel', '1.9-inch LTPO 3 OLED, circular'],
      ['Resolution', '480 × 480 · 356 ppi'],
      ['Refresh rate', 'Adaptive 1–120 Hz'],
      ['Brightness', '2,000 nits peak · 1 nit minimum'],
      ['Always-on', 'Yes, with ambient-aware dimming'],
    ],
  },
  {
    id: 'sensors',
    title: 'Health & sensors',
    summary: 'BioCore™ · ECG · SpO₂',
    rows: [
      ['Heart', 'BioCore™ optical PPG, 4 wavelengths, 100 Hz'],
      ['ECG', 'Single-lead, titanium electrode'],
      ['Blood oxygen', 'Continuous SpO₂'],
      ['Temperature', 'Skin temperature, ±0.1 °C'],
      ['Motion', '9-axis IMU · high-g accelerometer'],
      ['Environment', 'Barometric altimeter · compass · ambient light · depth gauge'],
    ],
  },
  {
    id: 'connect',
    title: 'Navigation & connectivity',
    summary: 'L1 + L5 · LTE · UWB',
    rows: [
      ['GNSS', 'Dual-band L1 + L5 · GPS, Galileo, GLONASS, BeiDou, QZSS'],
      ['Cellular', 'LTE with eSIM'],
      ['Wireless', 'Wi-Fi 6 · Bluetooth 5.4 LE · NFC'],
      ['Precision finding', 'Ultra-wideband (UWB 2)'],
      ['Maps', 'Offline topographic, 32 GB'],
    ],
  },
  {
    id: 'power',
    title: 'Battery & charging',
    summary: '14 days · 28 min to 80%',
    rows: [
      ['Typical use', 'Up to 14 days'],
      ['Expedition mode', 'Up to 36 days'],
      ['Continuous GPS', 'Up to 48 hours, dual-band'],
      ['Fast charge', '0 → 80% in 28 minutes'],
      ['Charger', 'Magnetic wireless puck, Qi2-compatible'],
    ],
  },
  {
    id: 'platform',
    title: 'Platform',
    summary: 'NEXORA OS · N1',
    rows: [
      ['Chip', 'NEXORA N1 · 8-core neural engine'],
      ['Software', 'NEXORA OS 1.0 · five years of updates'],
      ['Compatibility', 'iOS 17 or later · Android 13 or later'],
      ['Storage', '32 GB'],
      ['In the box', 'Series One · FKM band (S/M + M/L) · charging puck · USB-C cable'],
    ],
  },
];

function Blueprint() {
  const stroke = 'rgba(201,204,209,0.55)';
  const faint = 'rgba(201,204,209,0.2)';
  return (
    <svg viewBox="0 0 560 400" className="blueprint w-full" fill="none" role="img" aria-label="Technical drawing: front and side elevation of the Series One case, 44 millimetres wide and 10.9 millimetres tall.">

      {/* front elevation */}
      <g className="bp-draw" stroke={stroke} strokeWidth="1.2">
        <path pathLength="1" d="M131 96 v-58 h118 v58" stroke={faint} />
        <path pathLength="1" d="M131 304 v58 h118 v-58" stroke={faint} />
        <path pathLength="1" d="M118 108 q-2 -30 14 -34 M262 108 q2 -30 -14 -34 M118 292 q-2 30 14 34 M262 292 q2 30 -14 34" />
        <circle pathLength="1" cx="190" cy="200" r="118" />
        <circle pathLength="1" cx="190" cy="200" r="109" />
        <circle pathLength="1" cx="190" cy="200" r="94" stroke={faint} />
        <path pathLength="1" d="M308 188 h14 q4 0 4 4 v16 q0 4 -4 4 h-14" />
        <path pathLength="1" d="M292 262 l10 -6 l8 14 l-10 6" stroke={faint} />
      </g>
      <g stroke={faint} strokeWidth="1">
        {Array.from({ length: 60 }, (_, i) => {
          const a = (i / 60) * Math.PI * 2;
          const r0 = i % 5 === 0 ? 97 : 102;
          return <line key={i} x1={190 + Math.cos(a) * r0} y1={200 + Math.sin(a) * r0} x2={190 + Math.cos(a) * 107} y2={200 + Math.sin(a) * 107} />;
        })}
        <line x1="190" y1="60" x2="190" y2="340" strokeDasharray="8 4 2 4" />
        <line x1="50" y1="200" x2="340" y2="200" strokeDasharray="8 4 2 4" />
      </g>

      {/* side elevation */}
      <g className="bp-draw" stroke={stroke} strokeWidth="1.2">
        <path pathLength="1" d="M436 92 q-10 4 -10 20 v176 q0 16 10 20 h22 q14 -4 14 -22 v-172 q0 -18 -14 -22 z" />
        <path pathLength="1" d="M426 118 q-12 82 0 164" />
        <path pathLength="1" d="M472 130 q10 70 0 140" stroke={faint} />
        <path pathLength="1" d="M440 92 q0 -34 24 -52 M440 308 q0 34 24 52" stroke={faint} />
      </g>

      {/* dimensions */}
      <g className="bp-dim" stroke="#ff5a1f" strokeWidth="1" fill="#ff5a1f" fontFamily="var(--font-mono)" fontSize="11" letterSpacing="1.5">
        <line x1="72" y1="382" x2="308" y2="382" />
        <path d="M72 376v12M308 376v12" />
        <text x="190" y="374" textAnchor="middle" stroke="none">
          44.0 MM
        </text>
        <line x1="414" y1="382" x2="472" y2="382" />
        <path d="M414 376v12M472 376v12" />
        <text x="443" y="374" textAnchor="middle" stroke="none">
          10.9
        </text>
        <line x1="518" y1="92" x2="518" y2="308" />
        <path d="M512 92h12M512 308h12" />
        <text x="530" y="204" stroke="none" transform="rotate(90 530 204)" textAnchor="middle">
          Ø 44.0
        </text>
        <text x="20" y="24" stroke="none" fill="rgba(201,204,209,0.6)">
          FRONT
        </text>
        <text x="414" y="24" stroke="none" fill="rgba(201,204,209,0.6)">
          SIDE
        </text>
      </g>
    </svg>
  );
}

export function Specs() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<string | null>('case');

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    const st = { trigger: '.blueprint', start: 'top 80%', once: true };
    gsap.fromTo('.bp-draw > *', { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.4, ease: 'power2.inOut', stagger: 0.08, scrollTrigger: st });
    gsap.from('.bp-dim', { autoAlpha: 0, duration: 1, delay: 1.6, scrollTrigger: st });
    gsap.from('.spec-group', { autoAlpha: 0, y: 30, duration: 1.1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.spec-list', start: 'top 85%', once: true } });
  });

  return (
    <section ref={root} id="specs" className="relative z-30 bg-coal py-28 lg:py-44" aria-labelledby="specs-title">
      <div className="absolute inset-x-0 top-0 h-px bg-white/[0.07]" />
      <div className="wrap">
        <SectionLabel index="07" label="Specifications" meta="Series One · Rev. A" />
        <div className="mt-10 grid gap-x-12 gap-y-14 lg:mt-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <SplitReveal
                id="specs-title"
                className="display text-[clamp(2.75rem,6.4vw,6.5rem)]"
                text={['Every', { text: 'detail,', className: 'serif-accent text-ember' }, 'declared.']}
              />
              <FadeIn className="card-surface relative mt-10 overflow-hidden p-4 lg:mt-14 lg:p-6">
                <div
                  className="absolute inset-0 opacity-60"
                  aria-hidden="true"
                  style={{
                    backgroundImage:
                      'linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)',
                    backgroundSize: '24px 24px',
                  }}
                />
                <div className="relative">
                  <Blueprint />
                </div>
              </FadeIn>
              <FadeIn className="mt-5 flex justify-between">
                <span className="eyebrow">Drawing N° NX-S1-001</span>
                <span className="eyebrow">Scale 2 : 1</span>
              </FadeIn>
            </div>
          </div>

          <div className="spec-list lg:col-span-7">
            {GROUPS.map((g, i) => {
              const isOpen = open === g.id;
              return (
                <div key={g.id} className="spec-group border-t border-white/12 last:border-b">
                  <h3>
                    <button
                      type="button"
                      id={`spec-btn-${g.id}`}
                      aria-expanded={isOpen}
                      aria-controls={`spec-panel-${g.id}`}
                      onClick={() => setOpen(isOpen ? null : g.id)}
                      className="group flex w-full items-center gap-5 py-6 text-left lg:py-8"
                    >
                      <span className="tabular w-7 font-mono text-xs text-ember">0{i + 1}</span>
                      <span className={`text-2xl tracking-tight transition-colors duration-300 lg:text-[2rem] ${isOpen ? 'text-bone' : 'text-bone/70 group-hover:text-bone'}`}>
                        {g.title}
                      </span>
                      <span className="eyebrow ml-auto hidden text-right md:block">{g.summary}</span>
                      <span
                        className={`relative ml-auto grid size-10 shrink-0 place-items-center rounded-full border transition-colors duration-300 md:ml-4 ${
                          isOpen ? 'border-ember bg-ember text-ink' : 'border-white/15 text-bone group-hover:border-white/50'
                        }`}
                        aria-hidden="true"
                      >
                        <span className="absolute h-px w-3.5 bg-current" />
                        <span className={`absolute h-3.5 w-px bg-current transition-transform duration-500 ease-expo ${isOpen ? 'scale-y-0' : ''}`} />
                      </span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`spec-panel-${g.id}`}
                        role="region"
                        aria-labelledby={`spec-btn-${g.id}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <dl className="pb-8 lg:pl-12">
                          {g.rows.map(([k, v], j) => (
                            <motion.div
                              key={k}
                              className="grid grid-cols-1 gap-1 border-t border-white/[0.06] py-3.5 transition-colors duration-300 hover:bg-white/[0.025] sm:grid-cols-[12rem_1fr] sm:gap-6 sm:px-3"
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.5, delay: 0.08 + j * 0.035, ease: [0.16, 1, 0.3, 1] }}
                            >
                              <dt className="eyebrow pt-1 leading-relaxed">{k}</dt>
                              <dd className="text-[0.9375rem] leading-relaxed text-bone/90">{v}</dd>
                            </motion.div>
                          ))}
                        </dl>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
