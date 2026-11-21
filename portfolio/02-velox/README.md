# VELOX — Born to Break Limits.

A cinematic brand experience for the **VELOX V12**, a fictional 1,200 HP hypercar.
Second piece in the portfolio series — deliberately different from NEXORA: condensed italic
display type, slanted controls, an imagery-led layout and a dedicated 3D walk-around.

> VELOX is a concept brand. Every specification, address and figure is fictional, and the
> request / newsletter forms are front-end demonstrations that send nothing anywhere.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | React 19 + TypeScript, Vite |
| Styling | Tailwind CSS v4 (tokens in `src/index.css`) |
| Motion | GSAP + ScrollTrigger, Framer Motion, Lenis smooth scroll |
| 3D | Three.js — the car, cockpit and engine are fully procedural |
| Type | Barlow Condensed, Barlow, Michroma (self-hosted via Fontsource) |

## Run it

```bash
npm install
npm run dev        # http://localhost:5174
npm run build      # type-check + production build → dist/
npm run preview    # http://localhost:4174
```

Append `?static` to the URL to preview the experience without WebGL (photography only).
On slow devices the 3D sheds its mirror pass, then hands over to the photography on its own;
`?forcegl` disables that guard.

## How it is put together

```
src/
  App.tsx                 boot sequence, context, section order
  context/Site.tsx        shared state + the chapter list used by menu, rail and footer
  lib/car/
    shape.ts              the body as pure functions (plan, profile, canopy, flanks)
    body.ts               skins those functions into one shell and cuts the wheel arches
    paint.ts              paint shader: glass, intakes, louvres, shut-lines, lamps
    createCar.ts          wheels, brakes, aero parts, paints, hotspots
    createCockpit.ts      dash, wheel, quilted buckets, tunnel (interior photography)
    createEngine.ts       the V12 (engineering photography)
    environment.ts        procedural light studios (PMREM)
    CarViewer.ts          real-time orbit viewer used by the hero and the showcase
  components/             Preloader, Header + menu, SideRail, Button, Reveal, Dialogs …
  sections/               Hero · Machine · Showcase · Engineering · Performance · Aero ·
                          Interior · Gallery · Philosophy · Invitation · Footer
  studio/                 dev-only render studio that bakes the photography
```

### The car

There is no model file. The body is described analytically in `shape.ts`; `body.ts` turns that
into a mesh and `paint.ts` paints every detail (glass canopy, intakes, LED blades, tail lamp,
panel gaps) in the fragment shader, so it stays crisp at any zoom. The same car is rendered
live in the hero and the showcase, and offline for every photograph on the page.

### Re-baking the photography

```bash
npm run dev                      # terminal 1
npm run render:stills            # terminal 2 — all shots
npm run render:stills -- hero    # or just the named ones
```

Shots live in `src/studio/shots.ts`; output goes to `public/images/` as WebP with responsive
variants. Leave the source files alone while it runs — the dev server reloads the studio page.

## Quality notes

- **Responsive** from 360 px up; no horizontal overflow. The gallery pins and scrolls sideways on
  desktop and becomes a native swipe strip on touch screens.
- **Performance**: poster-first hero (the 3D takes over once it has drawn a frame), viewers are
  lazy-loaded and only render while on screen, pixel ratio is capped.
- **Fallback**: without WebGL, the hero keeps its poster and the showcase swaps to five baked views.
- **Accessibility**: landmarks, heading order, skip link, focus-visible styles, focus-trapped
  dialogs, keyboard-operable view / paint / tab controls, `prefers-reduced-motion` respected.
