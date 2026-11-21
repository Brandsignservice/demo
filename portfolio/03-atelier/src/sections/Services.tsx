import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Fade, Lines, Marker } from '../components/Reveal';
import { useGsap } from '../hooks/useGsap';
import { gsap, prefersReducedMotion } from '../lib/gsap';

const SERVICES = [
  { id: 'architecture', name: 'Architectural Design', line: 'From first sketch to handover.', body: 'Concept, planning and full technical design for new buildings and deep renovations, led by one partner from start to finish.', items: ['Feasibility & site studies', 'Concept & planning', 'Technical design', 'Site supervision'] },
  { id: 'interiors', name: 'Interior Design', line: 'Rooms drawn at 1 : 1.', body: 'Joinery, lighting, furniture and finishes designed together with the architecture rather than applied to it afterwards.', items: ['Spatial planning', 'Bespoke joinery', 'Lighting design', 'Furniture & art curation'] },
  { id: 'residential', name: 'Residential Projects', line: 'Houses for long lives.', body: 'Private houses, villas and apartments. We take on six a year so that each client works directly with the people drawing their home.', items: ['Private houses', 'Villas & retreats', 'Apartments', 'Extensions'] },
  { id: 'commercial', name: 'Commercial Spaces', line: 'Calm places to work and gather.', body: 'Galleries, small hotels, restaurants and workplaces where atmosphere is part of the brief and durability is non-negotiable.', items: ['Hospitality', 'Galleries & retail', 'Workplaces', 'Brand environments'] },
  { id: 'landscape', name: 'Landscape Design', line: 'The house does not stop at the wall.', body: 'Courtyards, terraces, pools and planting plans conceived as outdoor rooms, with species chosen for the place and its water.', items: ['Courtyards & terraces', 'Pools & water', 'Planting strategy', 'Outdoor lighting'] },
  { id: 'consultation', name: 'Design Consultation', line: 'A second pair of eyes.', body: 'Short, focused engagements: site appraisals, design reviews and material direction for clients, developers and fellow architects.', items: ['Site appraisal', 'Design review', 'Material direction', 'Competition advice'] },
];

export function Services() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<string | null>('architecture');

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.from('.service-row', { autoAlpha: 0, y: 28, duration: 1.5, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.service-list', start: 'top 84%', once: true } });
  });

  return (
    <section ref={root} id="services" className="relative pb-28 pt-24 lg:pb-44 lg:pt-36" aria-labelledby="services-title">
      <div className="frame">
        <Marker index="04" title="Services" />
        <div className="mt-12 grid gap-x-12 gap-y-12 lg:mt-20 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <Lines id="services-title" label="What we do." className="display text-[clamp(2.8rem,5.6vw,6rem)]" lines={['What', <span className="italic text-bronze-deep">we do.</span>]} />
              <Fade className="mt-8 max-w-xs text-ink">
                <p>Six ways of working with us. Most projects use three or four of them at once; none of them is ever handed to another firm.</p>
              </Fade>
            </div>
          </div>

          <div className="service-list lg:col-span-8">
            {SERVICES.map((s, i) => {
              const on = open === s.id;
              return (
                <div key={s.id} className="service-row border-t border-charcoal/15 last:border-b">
                  <h3>
                    <button
                      type="button"
                      id={`svc-${s.id}`}
                      aria-expanded={on}
                      aria-controls={`svc-panel-${s.id}`}
                      onClick={() => setOpen(on ? null : s.id)}
                      className="group grid w-full grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 py-7 text-left lg:grid-cols-[4rem_1fr_auto] lg:py-9"
                    >
                      <span className="caption tabular text-bronze">0{i + 1}</span>
                      <span>
                        <span className={`display block text-[clamp(1.9rem,3.5vw,3.6rem)] transition-[transform,color] duration-700 ease-soft group-hover:translate-x-2 ${on ? 'italic text-bronze-deep' : ''}`}>{s.name}</span>
                        <span className="caption mt-2 block text-stone">{s.line}</span>
                      </span>
                      <span className="relative block size-5 self-center" aria-hidden="true">
                        <span className="absolute left-0 top-1/2 h-px w-5 bg-charcoal" />
                        <span className={`absolute left-1/2 top-0 h-5 w-px bg-charcoal transition-transform duration-700 ease-soft ${on ? 'scale-y-0' : ''}`} />
                      </span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.div
                        id={`svc-panel-${s.id}`}
                        role="region"
                        aria-labelledby={`svc-${s.id}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="grid gap-8 pb-10 pl-[3.5rem] lg:grid-cols-[1.2fr_1fr] lg:pl-20">
                          <p className="max-w-md text-ink">{s.body}</p>
                          <ul className="space-y-2.5">
                            {s.items.map((it) => (
                              <li key={it} className="caption flex items-center gap-3 text-ink">
                                <span className="h-px w-5 bg-bronze" />
                                {it}
                              </li>
                            ))}
                          </ul>
                        </div>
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
