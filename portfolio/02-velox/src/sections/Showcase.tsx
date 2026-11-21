import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Chapter } from '../components/Reveal';
import { useSite } from '../context/Site';
import { useCarViewer } from '../hooks/useCarViewer';
import type { ViewId } from '../lib/car/CarViewer';
import { PAINTS, type HotspotId, type PaintId } from '../lib/car/paints';

const VIEW_LIST: Array<{ id: ViewId; label: string; title: string; note: string; image: string }> = [
  { id: 'quarter', label: '3/4', title: 'Three-quarter', note: 'The stance. Two metres wide, barely one metre tall, every surface leaning forward.', image: '/images/view-quarter.webp' },
  { id: 'front', label: 'Front', title: 'Front', note: 'A full-width intake feeds three radiators. The LED blades are 9 mm tall.', image: '/images/view-front.webp' },
  { id: 'profile', label: 'Side', title: 'Profile', note: 'Cab-forward, mid-engined. The scallop along the door carries air to the V12.', image: '/images/view-profile.webp' },
  { id: 'rear', label: 'Rear', title: 'Rear', note: 'One unbroken lamp, twin titanium exhausts, and a wing that moves with you.', image: '/images/view-rear.webp' },
  { id: 'top', label: 'Top', title: 'Plan', note: 'A teardrop canopy over a waisted body — the shape the wind asked for.', image: '/images/view-top.webp' },
];

const HOTSPOTS: Array<{ id: HotspotId; n: string; title: string; body: string; stat: string }> = [
  { id: 'lamps', n: '1', title: 'Blade LED lamps', body: 'Matrix LED elements behind a single 9 mm lens, drawing just 14 watts a side.', stat: '9 mm' },
  { id: 'splitter', n: '2', title: 'Carbon splitter', body: 'A one-piece carbon blade that generates 210 kg of front downforce on its own.', stat: '210 kg' },
  { id: 'brakes', n: '3', title: 'Carbon-ceramic brakes', body: '410 mm discs, ten-piston monobloc calipers. 100 – 0 km/h in 28.4 metres.', stat: '410 mm' },
  { id: 'intake', n: '4', title: 'Ram-air intake', body: 'The door scallop compresses air into the side intake — 1,100 litres every second at speed.', stat: '1,100 l/s' },
  { id: 'engine', n: '5', title: 'V12, on display', body: 'The engine cover is louvred carbon. You see the plenum; the plenum sees the sky.', stat: '65°' },
  { id: 'wing', n: '6', title: 'Active rear wing', body: 'Sweeps from 0° to 28° in 0.3 seconds, and stands upright as an air brake.', stat: '0–28°' },
];

const SPECS: Record<string, Array<[string, string]>> = {
  Powertrain: [
    ['Engine', '6.5 L twin-turbo V12, 65°'],
    ['Power', '1,200 HP @ 8,250 rpm'],
    ['Torque', '1,150 Nm @ 3,000 rpm'],
    ['Gearbox', '7-speed dual-clutch transaxle'],
    ['Drive', 'Rear, electronic differential'],
  ],
  Chassis: [
    ['Monocoque', 'T1100 carbon, 98 kg'],
    ['Suspension', 'Push-rod, adaptive dampers'],
    ['Brakes', 'Carbon-ceramic, 410 / 390 mm'],
    ['Wheels', '20″ front · 21″ rear, forged'],
    ['Dry weight', '1,380 kg'],
  ],
  Dimensions: [
    ['Length', '4,700 mm'],
    ['Width', '2,000 mm'],
    ['Height', '1,125 mm'],
    ['Wheelbase', '2,700 mm'],
    ['Downforce', '1,050 kg @ 300 km/h'],
  ],
};
const TABS = Object.keys(SPECS);
const PAINT_ORDER: PaintId[] = ['argento', 'rosso', 'nero'];

export function Showcase() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const markers = useRef<Array<HTMLButtonElement | null>>([]);
  const { webgl } = useSite();
  const { viewer, failed } = useCarViewer(canvas, { view: 'quarter', reflections: true }, webgl === true);
  const [slow, setSlow] = useState(false);
  const fallback = webgl === false || failed || slow;

  const [view, setView] = useState<ViewId>('quarter');
  const [paint, setPaint] = useState<PaintId>('argento');
  const [spot, setSpot] = useState<HotspotId | null>(null);
  const [tab, setTab] = useState(TABS[0]);
  const [dragged, setDragged] = useState(false);

  const current = VIEW_LIST.find((v) => v.id === view)!;
  const activeSpot = HOTSPOTS.find((h) => h.id === spot);

  const chooseView = (id: ViewId) => {
    setView(id);
    setSpot(null);
    viewer?.setView(id);
  };
  const choosePaint = (id: PaintId) => {
    setPaint(id);
    viewer?.setPaint(id);
  };

  // a device that cannot hold a frame rate gets the baked views instead
  useEffect(() => {
    if (!viewer) return;
    return viewer.onSlow(() => {
      viewer.halt();
      setSlow(true);
    });
  }, [viewer]);

  // glue the numbered markers to the car
  useEffect(() => {
    if (!viewer) return;
    const out = { x: 0, y: 0, visible: false };
    return viewer.onFrame(() => {
      HOTSPOTS.forEach((h, i) => {
        const el = markers.current[i];
        if (!el) return;
        viewer.project(h.id, out);
        el.style.transform = `translate3d(${out.x}px, ${out.y}px, 0)`;
        el.style.opacity = out.visible ? '1' : '0';
        el.style.pointerEvents = out.visible ? 'auto' : 'none';
        el.tabIndex = out.visible ? 0 : -1;
      });
    });
  }, [viewer]);

  // drag to orbit (mouse + pen; touch keeps the page scrolling)
  useEffect(() => {
    const el = stage.current;
    if (!el || !viewer) return;
    let active = false;
    let lx = 0;
    let ly = 0;
    const down = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || (e.target as Element).closest('button')) return;
      active = true;
      lx = e.clientX;
      ly = e.clientY;
      el.setPointerCapture(e.pointerId);
      el.style.cursor = 'grabbing';
    };
    const move = (e: PointerEvent) => {
      if (!active) return;
      viewer.orbit(e.clientX - lx, e.clientY - ly);
      lx = e.clientX;
      ly = e.clientY;
      setDragged(true);
    };
    const up = (e: PointerEvent) => {
      if (!active) return;
      active = false;
      el.style.cursor = '';
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    };
    // horizontal swipes orbit on touch screens without hijacking vertical scroll
    let tx = 0;
    const tstart = (e: TouchEvent) => {
      tx = e.touches[0].clientX;
    };
    const tmove = (e: TouchEvent) => {
      const x = e.touches[0].clientX;
      viewer.orbit(x - tx, 0);
      tx = x;
      setDragged(true);
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('touchstart', tstart, { passive: true });
    el.addEventListener('touchmove', tmove, { passive: true });
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('touchstart', tstart);
      el.removeEventListener('touchmove', tmove);
    };
  }, [viewer]);

  const onViewKey = (e: React.KeyboardEvent, i: number) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = VIEW_LIST[(i + dir + VIEW_LIST.length) % VIEW_LIST.length];
    chooseView(next.id);
    document.getElementById(`view-${next.id}`)?.focus();
  };

  return (
    <section id="showcase" className="relative pt-24 lg:pt-36" aria-labelledby="showcase-title">
      <div className="shell flex flex-wrap items-end justify-between gap-6">
        <div>
          <Chapter index="02" title="Explore the machine" />
          <h2 id="showcase-title" className="display mt-8 text-[clamp(3rem,7.4vw,8rem)]">
            <span className="metal">Walk</span> <span className="outline-text">around it.</span>
          </h2>
        </div>
        <p className="max-w-xs text-[0.95rem] font-300 leading-relaxed text-steel lg:pb-3">
          {fallback ? 'Choose a view to study the V12 from every side.' : 'Drag to orbit. Choose a view, a colour, or tap a numbered point to look closer.'}
        </p>
      </div>

      {/* the stage */}
      <div ref={stage} className={`relative mt-8 h-[58svh] min-h-[22rem] touch-pan-y select-none overflow-hidden bg-void lg:mt-10 lg:h-[82svh] ${fallback ? '' : 'cursor-grab'}`}>
        {fallback ? (
          <AnimatePresence mode="wait">
            <motion.img
              key={current.id}
              src={current.image}
              alt={`VELOX V12 — ${current.title.toLowerCase()} view`}
              className="absolute inset-0 size-full object-contain"
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.19, 1, 0.22, 1] }}
            />
          </AnimatePresence>
        ) : (
          <>
            <img src="/images/view-quarter.webp" alt="" className={`absolute inset-0 size-full object-contain transition-opacity duration-1000 ${viewer ? 'opacity-0' : 'opacity-100'}`} />
            <canvas ref={canvas} className={`absolute inset-0 size-full transition-opacity duration-1000 ${viewer ? 'opacity-100' : 'opacity-0'}`} role="img" aria-label={`Interactive 3D model of the VELOX V12, ${current.title.toLowerCase()} view, in ${PAINTS[paint].label}.`} />
          </>
        )}

        {/* hotspots */}
        {!fallback &&
          HOTSPOTS.map((h, i) => (
            <button
              key={h.id}
              ref={(el) => {
                markers.current[i] = el;
              }}
              type="button"
              aria-label={`Feature ${h.n}: ${h.title}`}
              aria-expanded={spot === h.id}
              onClick={() => setSpot(spot === h.id ? null : h.id)}
              className="group absolute left-0 top-0 z-10 opacity-0 transition-opacity duration-300"
            >
              <span className={`absolute -left-4 -top-4 grid size-8 place-items-center border font-display text-sm font-600 transition-colors duration-300 ${spot === h.id ? 'border-red bg-red text-white' : 'border-white/60 bg-void/60 text-white backdrop-blur-sm group-hover:border-red group-hover:bg-red'}`}>
                {h.n}
              </span>
              <span className="absolute -left-4 -top-4 size-8 border border-red/70" style={{ animation: 'pulse 2.2s ease-out infinite' }} aria-hidden="true" />
            </button>
          ))}

        {/* view title */}
        <div className="pointer-events-none absolute left-[var(--pad)] top-6 max-w-[17rem] lg:top-10">
          <AnimatePresence mode="wait">
            <motion.div key={current.id} initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 12 }} transition={{ duration: 0.45, ease: [0.19, 1, 0.22, 1] }}>
              <p className="label !text-red">View — {String(VIEW_LIST.indexOf(current) + 1).padStart(2, '0')} / 05</p>
              <p className="display mt-3 text-4xl lg:text-6xl">{current.title}</p>
              <p className="mt-3 hidden text-sm font-300 leading-relaxed text-silver sm:block">{current.note}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* feature card */}
        <AnimatePresence>
          {activeSpot && (
            <motion.aside
              key={activeSpot.id}
              aria-live="polite"
              className="absolute inset-x-[var(--pad)] bottom-4 z-20 border border-white/12 bg-carbon/92 p-5 backdrop-blur-md sm:inset-x-auto sm:right-[var(--pad)] sm:top-10 sm:bottom-auto sm:w-80 lg:p-6 xl:right-[calc(var(--pad)+6rem)]"
              initial={{ opacity: 0, y: 16, clipPath: 'inset(0 0 100% 0)' }}
              animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.5, ease: [0.19, 1, 0.22, 1] }}
            >
              <span className="absolute inset-x-0 top-0 h-px bg-red" />
              <div className="flex items-start justify-between gap-4">
                <p className="label !text-red">Feature {activeSpot.n} / 6</p>
                <button type="button" onClick={() => setSpot(null)} aria-label="Close feature" className="label !text-white hover:!text-red">
                  Close
                </button>
              </div>
              <p className="display metal mt-4 text-5xl">{activeSpot.stat}</p>
              <p className="mt-3 font-display text-2xl font-600 uppercase tracking-wide">{activeSpot.title}</p>
              <p className="mt-2 text-sm font-300 leading-relaxed text-silver">{activeSpot.body}</p>
            </motion.aside>
          )}
        </AnimatePresence>

        {!fallback && !dragged && viewer && (
          <p className="label pointer-events-none absolute bottom-5 left-1/2 hidden -translate-x-1/2 items-center gap-3 lg:flex" aria-hidden="true">
            <span className="h-px w-8 bg-white/40" /> Drag to orbit <span className="h-px w-8 bg-white/40" />
          </p>
        )}
      </div>

      {/* controls */}
      <div className="shell">
        <div className="grid border-y border-white/10 lg:grid-cols-[1fr_auto]">
          <div role="radiogroup" aria-label="Camera view" className="grid grid-cols-5">
            {VIEW_LIST.map((v, i) => {
              const on = v.id === view;
              return (
                <button
                  key={v.id}
                  id={`view-${v.id}`}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  tabIndex={on ? 0 : -1}
                  onClick={() => chooseView(v.id)}
                  onKeyDown={(e) => onViewKey(e, i)}
                  className={`group relative flex flex-col items-start gap-2 border-white/10 px-3 py-5 text-left transition-colors duration-300 sm:px-5 lg:py-6 ${i > 0 ? 'border-l' : ''} ${on ? 'bg-graphite/70' : 'hover:bg-graphite/40'}`}
                >
                  <span className={`absolute inset-x-0 top-0 h-0.5 origin-left bg-red transition-transform duration-500 ease-out ${on ? 'scale-x-100' : 'scale-x-0'}`} />
                  <span className={`label transition-colors ${on ? '!text-red' : ''}`}>0{i + 1}</span>
                  <span className={`font-display text-xl font-600 uppercase tracking-wider transition-colors sm:text-2xl ${on ? 'text-white' : 'text-steel group-hover:text-white'}`}>{v.label}</span>
                </button>
              );
            })}
          </div>
          {!fallback && (
            <div role="radiogroup" aria-label="Paint colour" className="flex items-center gap-5 border-white/10 px-1 py-5 max-lg:border-t lg:border-l lg:px-8">
              <span className="label">Paint</span>
              {PAINT_ORDER.map((id) => {
                const on = id === paint;
                return (
                  <button key={id} type="button" role="radio" aria-checked={on} aria-label={`${PAINTS[id].name} — ${PAINTS[id].label}`} onClick={() => choosePaint(id)} className="group relative grid size-9 place-items-center">
                    <span className={`absolute inset-0 -skew-x-12 border transition-colors duration-300 ${on ? 'border-red' : 'border-transparent group-hover:border-white/40'}`} />
                    <span className="size-5 -skew-x-12" style={{ background: PAINTS[id].css }} />
                  </button>
                );
              })}
              <span className="font-display text-lg font-500 uppercase tracking-widest text-silver">{PAINTS[paint].name}</span>
            </div>
          )}
        </div>

        {/* specification panel */}
        <div className="grid gap-x-12 gap-y-8 py-12 lg:grid-cols-12 lg:py-20">
          <div className="min-w-0 lg:col-span-4">
            <p className="label !text-red">Specification</p>
            <p className="display mt-5 text-5xl lg:text-7xl">
              <span className="metal">The numbers</span>
              <br />
              <span className="outline-text">underneath.</span>
            </p>
            <p className="mt-6 max-w-xs text-[0.8125rem] font-300 leading-relaxed text-ash">Fictional concept specifications.</p>
          </div>
          <div className="min-w-0 lg:col-span-8">
            <div role="tablist" aria-label="Specification groups" className="no-scrollbar flex gap-6 overflow-x-auto border-b border-white/10 sm:gap-8">
              {TABS.map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  id={`spec-tab-${t}`}
                  aria-selected={t === tab}
                  aria-controls="spec-panel"
                  onClick={() => setTab(t)}
                  className={`relative shrink-0 pb-4 font-display text-lg font-600 uppercase tracking-[0.14em] transition-colors sm:text-xl lg:text-2xl ${t === tab ? 'text-white' : 'text-ash hover:text-silver'}`}
                >
                  {t}
                  {t === tab && <motion.span layoutId="spec-underline" className="absolute inset-x-0 -bottom-px h-0.5 bg-red" transition={{ duration: 0.5, ease: [0.19, 1, 0.22, 1] }} />}
                </button>
              ))}
            </div>
            <div id="spec-panel" role="tabpanel" aria-labelledby={`spec-tab-${tab}`} className="min-h-[19rem]">
              <AnimatePresence mode="wait">
                <motion.dl key={tab} initial="hidden" animate="show" exit="hidden">
                  {SPECS[tab].map(([k, v], i) => (
                    <motion.div
                      key={k}
                      className="flex items-baseline justify-between gap-6 border-b border-white/[0.07] py-4"
                      variants={{ hidden: { opacity: 0, x: 24 }, show: { opacity: 1, x: 0 } }}
                      transition={{ duration: 0.5, ease: [0.19, 1, 0.22, 1], delay: i * 0.05 }}
                    >
                      <dt className="label shrink-0">{k}</dt>
                      <dd className="min-w-0 text-right font-display text-lg font-500 uppercase leading-tight tracking-wide sm:text-xl lg:text-2xl">{v}</dd>
                    </motion.div>
                  ))}
                </motion.dl>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
