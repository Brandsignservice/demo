import { useRef, useState } from 'react';
import { useReveals } from '../hooks/useReveals';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { Mark } from '../components/Logo';
import { SectionHead } from '../components/Ui';

const STEPS = [
  {
    no: '01',
    name: 'Connect',
    text: 'Point SYNTRA at the systems you already run. It reads their structure, learns your vocabulary and maps who is allowed to do what. Nothing is migrated and nothing is copied out.',
    note: 'Typical setup: one afternoon',
  },
  {
    no: '02',
    name: 'Automate',
    text: 'Describe the outcome you want in plain language. SYNTRA drafts the workflow, shows you every step and runs it in a sandbox first. You approve what goes live.',
    note: 'First workflow: the same day',
  },
  {
    no: '03',
    name: 'Scale',
    text: 'What works for one team is cloned to the next. Agents share what they learn, policies apply everywhere, and you watch the whole operation from one place.',
    note: 'One workflow becomes five hundred',
  },
];

const SOURCES = ['CRM', 'Help desk', 'Store', 'Ledger', 'Docs', 'Chat'];
const C = 280;
const point = (angle: number, r: number): [number, number] => [C + Math.cos(angle) * r, C + Math.sin(angle) * r];

/** E · How it works: three steps told by one diagram that changes as you scroll. */
export function HowItWorks() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  // without motion the diagram is shown complete, so no step is singled out
  const still = prefersReducedMotion();

  useReveals(root, [], () => {
    const q = gsap.utils.selector(root);
    const lines = q('.how-line');
    gsap.set(lines, { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(q('.how-source'), { autoAlpha: 0, scale: 0.4, transformOrigin: '50% 50%', transformBox: 'fill-box' });
    gsap.set(q('.how-flow'), { autoAlpha: 0, scale: 0.5, transformOrigin: '50% 50%', transformBox: 'fill-box' });
    gsap.set(q('.how-ring'), { autoAlpha: 0, scale: 0.7, transformOrigin: `${C}px ${C}px` });
    gsap.set(q('.how-dot'), { autoAlpha: 0, scale: 0, transformOrigin: '50% 50%', transformBox: 'fill-box' });
    gsap.set(q('.how-count-b'), { autoAlpha: 0 });

    const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
    // 01 connect: the sources appear and their lines reach the core
    tl.to(q('.how-source'), { autoAlpha: 1, scale: 1, duration: 0.5, stagger: 0.07 }, 0)
      .to(lines, { strokeDashoffset: 0, duration: 0.7, stagger: 0.07, ease: 'power1.inOut' }, 0.15)
      // 02 automate: workflows form around the core
      .to(q('.how-source'), { autoAlpha: 0.35, duration: 0.4 }, 1.1)
      .to(lines, { opacity: 0.3, duration: 0.4 }, 1.1)
      .to(q('.how-ring-a'), { autoAlpha: 1, scale: 1, duration: 0.6 }, 1.15)
      .to(q('.how-flow'), { autoAlpha: 1, scale: 1, duration: 0.5, stagger: 0.12 }, 1.3)
      // 03 scale: the pattern multiplies
      .to(q('.how-scene'), { scale: 0.82, transformOrigin: `${C}px ${C}px`, duration: 0.7 }, 2.1)
      .to(q('.how-ring-b'), { autoAlpha: 1, scale: 1, duration: 0.6, stagger: 0.12 }, 2.15)
      .to(q('.how-dot'), { autoAlpha: 1, scale: 1, duration: 0.35, stagger: { each: 0.012, from: 'random' } }, 2.25)
      .to(q('.how-count-a'), { autoAlpha: 0, duration: 0.2 }, 2.3)
      .to(q('.how-count-b'), { autoAlpha: 1, duration: 0.3 }, 2.45)
      .to({}, { duration: 0.35 });

    if (prefersReducedMotion()) {
      tl.progress(1).pause();
      return;
    }
    tl.pause();
    gsap.to(tl, {
      progress: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: q('.how-steps')[0],
        start: 'top 66%',
        end: 'bottom 66%',
        scrub: 0.7,
        onUpdate: (self) => setActive(Math.min(2, Math.floor(self.progress * 3))),
      },
    });
  });

  const dots = [150, 196, 242].flatMap((r, ring) => Array.from({ length: 14 + ring * 8 }, (_, i) => point((i / (14 + ring * 8)) * Math.PI * 2 + ring * 0.4, r)));

  return (
    <section ref={root} id="how" className="relative py-24 lg:py-40" aria-labelledby="how-title">
      <div className="wrap">
        <SectionHead index="E" label="How it works">
          <h2 id="how-title" className="display mt-7 text-[clamp(2.1rem,8.6vw,3.8rem)] lg:text-[clamp(3.2rem,5.4vw,5.6rem)]" data-lines>
            <span className="mask">
              <span>Three steps</span>
            </span>
            <span className="mask">
              <span>
                from idea to <span className="ink-signal">scale.</span>
              </span>
            </span>
          </h2>
        </SectionHead>

        <div className="mt-10 grid grid-cols-1 gap-x-14 lg:mt-16 lg:grid-cols-12">
          {/* the diagram stays in view while the steps scroll past */}
          <div className="sticky top-[4.5rem] z-10 -mx-5 bg-gradient-to-b from-night from-85% to-transparent px-5 pb-6 lg:top-24 lg:order-2 lg:col-span-6 lg:col-start-7 lg:mx-0 lg:self-start lg:bg-none lg:px-0 lg:pb-0">
            <div className="relative mx-auto aspect-square w-full max-w-[19rem] sm:max-w-[24rem] lg:max-w-[34rem]">
              <div className="absolute inset-[8%] rounded-full bg-[radial-gradient(closest-side,rgba(109,61,245,0.3),transparent)]" aria-hidden="true" />
              <svg viewBox="0 0 560 560" className="relative size-full" role="img" aria-label="Diagram: six business systems connect to SYNTRA, workflows form around it, and the pattern multiplies into hundreds of workflows.">
                <g className="how-scene">
                  {[0, 1, 2].map((r) => (
                    <circle key={r} className="how-ring how-ring-b" cx={C} cy={C} r={150 + r * 46} fill="none" stroke="rgba(148,158,255,0.16)" strokeDasharray="2 7" />
                  ))}
                  {dots.map(([x, y], i) => (
                    <circle key={i} className="how-dot" cx={x} cy={y} r={i % 5 === 0 ? 4 : 2.6} fill={i % 3 === 0 ? '#22d3ee' : '#8b5cf6'} />
                  ))}
                  {SOURCES.map((name, i) => {
                    const a = (i / SOURCES.length) * Math.PI * 2 - Math.PI / 2;
                    const [x, y] = point(a, 214);
                    const [hx, hy] = point(a, 62);
                    return (
                      <g key={name}>
                        <line className="how-line" x1={x} y1={y} x2={hx} y2={hy} stroke={i % 2 ? '#8b5cf6' : '#22d3ee'} strokeWidth="1.5" pathLength={1} />
                        <g className="how-source">
                          <rect x={x - 44} y={y - 19} width="88" height="38" rx="11" fill="#12173f" stroke="rgba(148,158,255,0.4)" />
                          <text x={x} y={y + 4} textAnchor="middle" fontSize="12.5" fill="#eef0ff">
                            {name}
                          </text>
                        </g>
                      </g>
                    );
                  })}
                  <circle className="how-ring how-ring-a" cx={C} cy={C} r="112" fill="none" stroke="#8b5cf6" strokeOpacity="0.55" strokeDasharray="6 10" style={{ animation: 'dash 3s linear infinite' }} />
                  {['Returns', 'Invoices', 'Leads'].map((name, i) => {
                    const [x, y] = point((i / 3) * Math.PI * 2 + 0.5, 112);
                    return (
                      <g key={name} className="how-flow">
                        <rect x={x - 38} y={y - 15} width="76" height="30" rx="15" fill="#070b1f" stroke="#22d3ee" />
                        <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fill="#7ee7f7" className="mono">
                          {name}
                        </text>
                      </g>
                    );
                  })}
                  <circle cx={C} cy={C} r="62" fill="#0b1030" stroke="rgba(180,155,255,0.7)" strokeWidth="1.5" />
                  <circle cx={C} cy={C} r="62" fill="none" stroke="#8b5cf6" strokeOpacity="0.4" style={{ animation: 'ping 3s ease-out infinite', transformOrigin: `${C}px ${C}px` }} />
                </g>
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
                <Mark className="size-9 lg:size-12" />
                <p className="mono relative mt-1 h-4 text-[0.6rem] text-mist lg:text-[0.7rem]">
                  <span className="how-count-a absolute left-1/2 -translate-x-1/2 whitespace-nowrap">1 workflow</span>
                  <span className="how-count-b absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-cyan-hi">500+ workflows</span>
                </p>
              </div>
            </div>
          </div>

          <ol className="how-steps lg:order-1 lg:col-span-5">
            {STEPS.map((s, i) => (
              <li key={s.no} className={`flex min-h-[48vh] flex-col justify-center border-t border-line/70 py-10 transition-opacity duration-500 lg:min-h-[66vh] ${still || active === i ? 'opacity-100' : 'opacity-35'}`} aria-current={!still && active === i ? 'step' : undefined}>
                <p className="flex items-baseline gap-4">
                  <span className={`mono text-[0.8rem] ${active === i ? 'text-cyan' : 'text-dim'}`}>{s.no}</span>
                  <span className="display text-[clamp(2.4rem,9vw,3.4rem)] lg:text-[clamp(3rem,4.6vw,4.6rem)]">{s.name}</span>
                </p>
                <p className="mt-5 max-w-md text-[1rem] leading-relaxed text-mist">{s.text}</p>
                <p className="eyebrow mt-6 text-violet-hi">{s.note}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
