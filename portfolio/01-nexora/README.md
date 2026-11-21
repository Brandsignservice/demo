# NEXORA — Time. Redefined.

A cinematic product experience for **NEXORA Series One**, a fictional luxury smartwatch.
Built as a portfolio piece: one real-time 3D watch travels through ten scroll-driven chapters.

> NEXORA is a concept brand. Specs, prices and benchmarks are illustrative, and the
> reserve / newsletter forms are front-end demonstrations that send nothing anywhere.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | React 19 + TypeScript, Vite |
| Styling | Tailwind CSS v4 (design tokens in `src/index.css`) |
| Motion | GSAP + ScrollTrigger (scroll choreography), Framer Motion (UI state), Lenis (smooth scroll) |
| 3D | Three.js — the watch is 100% procedural, no model or texture downloads |
| Type | Geist, Geist Mono, Instrument Serif (self-hosted via Fontsource) |

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build → dist/
npm run preview    # serve the production build
```

## How it is put together

```
src/
  App.tsx                 boot sequence, context, the single fixed <canvas>
  context/Experience.tsx  stage / finish / dialog state shared by every section
  lib/
    gsap.ts, scroll.ts    GSAP registration, Lenis smooth scrolling
    watch/
      createWatch.ts      the procedural watch (case, bezel, crown, lugs, band, sensor)
      face.ts             canvas-drawn dial, bezel scale, case-back engraving
      environment.ts      procedural studio lighting (PMREM)
      WatchStage.ts       renderer + "slot" system that flies the watch between sections
      finishes.ts         Ember / Obsidian / Lunar definitions
  components/             Loader, Nav, Cursor, Button, Magnetic, Reveal, Dialogs, WatchSlot …
  sections/               Hero → Philosophy → Showcase → Technology → Performance →
                          Collection → Lifestyle → Specs → FinalCTA → Footer
  studio/                 dev-only render studio used to bake the editorial stills
```

### One watch, many sections

There is a single WebGL canvas, fixed behind the UI. Sections place a `<WatchSlot pose={…} />`
wherever the product should sit; `WatchStage` measures those slots every frame and blends the
watch's position, size and rotation between the nearest ones as the page scrolls. Sections
animate their slot's `pose` with GSAP (e.g. the showcase scrubs it through four views), so the
3D model stays in lock-step with the layout at every breakpoint.

### Editorial imagery

The Lifestyle stills and the product cut-outs are renders of the same model. To re-bake them
after changing the watch:

```bash
npm run dev              # terminal 1
npm run render:stills    # terminal 2 (needs Playwright + Chromium available)
```

Shots are defined in `src/studio/shots.ts`; output goes to `public/images/`.

## Quality notes

- **Responsive** from 360 px to ultrawide; no horizontal overflow.
- **Performance**: 3D code is lazy-loaded, rendering pauses when no slot is on screen or the tab
  is hidden, pixel ratio is capped, particles pause off-screen.
- **Graceful fallback**: without WebGL the slots show pre-rendered stills instead.
- **Accessibility**: semantic landmarks and headings, skip link, focus-visible styles, focus-trapped
  dialogs, keyboard-operable finish picker / accordions, `prefers-reduced-motion` respected.
