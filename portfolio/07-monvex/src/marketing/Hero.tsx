import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BankCard } from '../components/bank/BankCard';
import { Sparkline } from '../components/charts/Sparkline';
import { Icon } from '../components/ui/Icon';
import { CountUp, EASE, ProgressRing } from '../components/ui/kit';
import type { CardId } from '../data/cards';
import { CATEGORIES } from '../data/categories';
import { CURRENT_MONTH } from '../data/seed';
import { balanceSeries, goalProgress } from '../data/selectors';
import { useGsap } from '../hooks/useGsap';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { gsap } from '../lib/gsap';
import { money } from '../lib/format';
import { Link, useRouter } from '../lib/router';
import { useDemo } from '../store/demo';

/** Where each card rests in the fan, back to front. */
const FAN: { id: CardId; x: string; y: string; rotate: number; z: number; float: number }[] = [
  { id: 'atlas', x: '-6%', y: '4%', rotate: -17, z: -80, float: 7 },
  { id: 'flow', x: '36%', y: '20%', rotate: -2, z: 0, float: 8.500 },
  { id: 'onyx', x: '6%', y: '58%', rotate: 9, z: 80, float: 6.200 },
];

export function Hero() {
  const { state, txns, summaries, balance } = useDemo();
  const { navigate } = useRouter();
  const root = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const fine = useMediaQuery('(hover: hover) and (pointer: fine)');
  const [tick, setTick] = useState(0);

  const series = useMemo(() => balanceSeries(txns, 30), [txns]);
  const feed = useMemo(() => txns.slice(0, 6), [txns]);
  const goal = state.goals[0];
  const current = feed[tick % Math.max(1, feed.length)];

  // the little activity feed in the balance preview keeps moving
  useEffect(() => {
    if (reduce) return;
    const t = window.setInterval(() => setTick((n) => n + 1), 2800);
    return () => window.clearInterval(t);
  }, [reduce]);

  useGsap(
    root,
    () => {
      if (reduce) return;
      // scrolling away: the fan opens and turns, the lights drift
      const st = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.6 };
      gsap.to('[data-fan="atlas"]', { rotate: -30, xPercent: -16, yPercent: -10, ease: 'none', scrollTrigger: st });
      gsap.to('[data-fan="flow"]', { rotate: 6, xPercent: 12, yPercent: -22, ease: 'none', scrollTrigger: st });
      gsap.to('[data-fan="onyx"]', { rotate: 22, xPercent: -6, yPercent: -38, ease: 'none', scrollTrigger: st });
      gsap.to('[data-hero="scene"]', { yPercent: -8, rotateY: -14, ease: 'none', scrollTrigger: st });
      gsap.to('[data-hero="arcs"]', { rotate: 28, ease: 'none', scrollTrigger: st });
      gsap.to('[data-hero="copy"]', { yPercent: -10, opacity: 0.2, ease: 'none', scrollTrigger: st });

      // the scene leans gently towards the pointer
      if (!fine || !scene.current) return;
      const rx = gsap.quickTo(scene.current, 'rotationX', { duration: 0.9, ease: 'power3.out' });
      const ry = gsap.quickTo(scene.current, 'rotationY', { duration: 0.9, ease: 'power3.out' });
      const el = root.current!;
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 12);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 9);
      };
      const leave = () => {
        rx(0);
        ry(0);
      };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      return () => {
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerleave', leave);
      };
    },
    [reduce, fine],
  );

  const line = (text: string, delay: number, className = '') => (
    <span className="block overflow-hidden pb-[0.08em]">
      <motion.span className={`block ${className}`} initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 1, ease: EASE, delay }}>
        {text}
      </motion.span>
    </span>
  );

  return (
    <section id="top" ref={root} className="on-dark relative isolate overflow-hidden bg-night text-white">
      {/* ground: ledger grid, drifting light and a family of arcs */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="ledger absolute inset-0 [mask-image:radial-gradient(90%_80%_at_60%_30%,#000_20%,transparent_78%)]" />
        <div className="absolute -right-[18%] -top-[22%] h-[78%] w-[72%] bg-[radial-gradient(closest-side,rgb(16_166_114/0.42),transparent)]" style={{ animation: 'glow-drift 14s ease-in-out infinite' }} />
        <div className="absolute -left-[14%] top-[34%] h-[60%] w-[46%] bg-[radial-gradient(closest-side,rgb(200_240_75/0.12),transparent)]" style={{ animation: 'glow-drift 18s ease-in-out infinite reverse' }} />
        <svg data-hero="arcs" viewBox="0 0 800 800" className="absolute -bottom-[38%] -right-[20%] h-[110%] origin-center opacity-50 lg:opacity-100" fill="none">
          {[150, 215, 280, 345, 410].map((r, i) => (
            <circle key={r} cx="400" cy="400" r={r} stroke={i === 2 ? 'rgb(200 240 75 / 0.34)' : 'rgb(255 255 255 / 0.09)'} strokeWidth="1" strokeDasharray={i % 2 ? '2 9' : undefined} />
          ))}
          <path d="M400 55a345 345 0 0 1 345 345" stroke="#c8f04b" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>

      <div className="wrap grid min-h-[100svh] grid-cols-1 items-center gap-10 pb-16 pt-28 lg:grid-cols-12 lg:gap-6 lg:pb-16 lg:pt-28">
        <div data-hero="copy" className="lg:col-span-6 xl:col-span-6">
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.1 }} className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.06] py-1.5 pl-2 pr-4 text-[0.8125rem] text-white/85">
            <span className="tag tag-volt flex-none">Concept</span>
            <span className="truncate">Banking, reimagined — every figure here is simulated</span>
          </motion.p>

          <h1 className="display mt-6 text-[clamp(2.75rem,13vw,6rem)] lg:text-[clamp(3.5rem,6.8vw,6.1rem)]" aria-label="Your money. Your momentum.">
            {line('Your money.', 0.2)}
            {line('Your', 0.32, 'text-volt')}
            {line('momentum.', 0.42, 'text-volt')}
          </h1>

          <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.7 }} className="mt-7 max-w-[30rem] text-lg leading-relaxed text-white/75 md:text-xl">
            Experience a smarter way to manage, grow, and understand your money.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.82 }} className="mt-9 flex flex-wrap gap-3">
            <Link to="/dashboard" className="btn btn-volt !min-h-[3.25rem] !px-7">
              Open your dashboard <Icon name="arrowRight" className="go h-4 w-4" />
            </Link>
            <a
              href="#experience"
              onClick={(e) => {
                e.preventDefault();
                navigate('/#experience');
              }}
              className="btn btn-ghost-dark !min-h-[3.25rem] !px-7"
            >
              Explore Monvex
            </a>
          </motion.div>

          <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 1.1 }} className="mt-8 flex flex-wrap gap-x-7 gap-y-2 text-sm text-white/65">
            {['Live balance', 'Smart budgets', 'Freeze a card in a tap'].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Icon name="check" className="h-4 w-4 text-volt" strokeWidth={2.2} /> {t}
              </li>
            ))}
          </motion.ul>
        </div>

        {/* the scene: three cards in a fan, a live balance and a goal */}
        <div className="lg:col-span-6 xl:col-span-6">
          <div className="relative mx-auto aspect-[1/0.98] w-full max-w-[34rem] [perspective:1500px] lg:ml-auto lg:mr-0 lg:max-w-[38rem]">
            <div data-hero="scene" ref={scene} className="absolute inset-0 [transform-style:preserve-3d]">
              {FAN.map((c, i) => (
                <motion.div
                  key={c.id}
                  className="absolute left-0 top-0 w-[62%]"
                  style={{ x: c.x, y: c.y, z: c.z }}
                  initial={{ opacity: 0, y: '120%', rotate: c.rotate - 26 }}
                  animate={{ opacity: 1, y: c.y, rotate: c.rotate }}
                  transition={{ duration: 1.3, ease: EASE, delay: 0.45 + i * 0.14 }}
                >
                  <div data-fan={c.id}>
                    <motion.div animate={reduce ? undefined : { y: [0, -9, 0] }} transition={{ duration: c.float, repeat: Infinity, ease: 'easeInOut' }}>
                      <BankCard id={c.id} holder={state.profile.name} />
                    </motion.div>
                  </div>
                </motion.div>
              ))}

              {/* balance preview */}
              <motion.div
                className="absolute bottom-0 right-0 w-[54%] min-w-[15rem] rounded-[1.6rem] border border-white/15 bg-forest/85 p-4 shadow-[0_30px_70px_-30px_rgb(0_0_0/0.8)] backdrop-blur-md sm:p-5"
                style={{ z: 130 }}
                initial={{ opacity: 0, y: 40, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 1, ease: EASE, delay: 1 }}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-white/65">
                  <span className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-volt" style={{ animation: 'pulse-dot 2.4s ease-out infinite' }} /> Balance · simulated
                  </span>
                  <span className="tag tag-volt">{money(summaries[CURRENT_MONTH].net, { sign: true, whole: true })}</span>
                </div>
                <p className="figure mt-2 text-[clamp(1.5rem,3.4vw,2.2rem)] leading-none">
                  <CountUp value={balance} />
                </p>
                <Sparkline series={series} className="mt-3 h-10 w-full" stroke="#c8f04b" />
                <div className="relative mt-3 h-11 overflow-hidden rounded-xl bg-white/[0.07]">
                  <AnimatePresence initial={false}>
                    {current && (
                      <motion.div key={`${current.id}-${tick}`} className="absolute inset-0 flex items-center justify-between gap-3 px-3 text-[0.8125rem]" initial={{ y: '100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-100%', opacity: 0 }} transition={{ duration: 0.5, ease: EASE }}>
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="grid h-6 w-6 flex-none place-items-center rounded-lg bg-white/10">
                            <Icon name={CATEGORIES[current.category].icon} className="h-3.5 w-3.5" />
                          </span>
                          <span className="truncate">{current.merchant}</span>
                        </span>
                        <span className={`nums flex-none font-semibold ${current.amount > 0 ? 'text-volt' : ''}`}>{money(current.amount, { sign: true })}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>

              {/* goal chip */}
              {goal && (
                <motion.div className="absolute -right-[1%] top-0 flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.08] py-2.5 pl-2.5 pr-4 backdrop-blur-md" style={{ z: 100 }} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 1.2 }}>
                  <ProgressRing value={goalProgress(goal)} size={44} stroke={5} color="var(--color-volt)" track="rgb(255 255 255 / 0.16)">
                    <Icon name="target" className="h-4 w-4 text-volt" />
                  </ProgressRing>
                  <span className="text-[0.8125rem] leading-tight">
                    <span className="block max-w-[8.5rem] truncate font-semibold">{goal.name}</span>
                    <span className="nums block text-white/65">{goalProgress(goal).toFixed(0)}% saved</span>
                  </span>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
