# ATELIER — Spaces that speak.

An editorial website for **ATELIER**, a fictional architecture and interior design studio.
Third piece in the portfolio series: warm ivory, charcoal serif typography, bronze accents,
asymmetric plates and slow, deliberate motion.

> ATELIER is a concept. The studio, its projects, people, addresses and statistics are
> fictional, and the enquiry form validates and responds but sends nothing anywhere.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | React 19 + TypeScript, Vite |
| Styling | Tailwind CSS v4 (tokens in `src/index.css`) |
| Motion | GSAP + ScrollTrigger, Framer Motion, Lenis smooth scroll |
| Imagery | Architectural visualisations from a purpose-built path tracer (`render/`) |
| Type | Cormorant (display), Jost (text) — self-hosted via Fontsource |

## Run it

```bash
npm install
npm run dev        # http://localhost:5175
npm run build      # type-check + production build → dist/
npm run preview    # http://localhost:4175
```

## Structure

```
src/
  App.tsx                boot sequence, context, section order
  context/Site.tsx       navigation + the six projects (single source of truth)
  components/            Loader, Nav, Reveal (Lines / Fade / Plate / Marker), ArrowLink, Panels
  sections/              Hero · Studio · Projects · Philosophy · Services · Materials ·
                         Stats · Featured · Contact · Footer
render/
  tracer.mjs             the path tracer: boxes, ellipsoids, cylinders, BVH, sun + sky,
                         glass, water, glossy stone, explicit light sampling
  materials.mjs          procedural concrete, travertine, oak, marble, plaster, water …
  kit.mjs                sky presets, material palette, glazing / pool / tree / furniture helpers
  denoise.mjs            edge-aware à-trous denoiser guided by albedo, normal and depth
  scenes/*.mjs           one file per image (hero, six projects, featured series, materials …)
  jobs.mjs               sizes and sample counts for the final renders
```

## About the imagery

This environment had no access to photo libraries, so the site is illustrated the way an
architecture studio would illustrate unbuilt work: with visualisations. `render/` is a small
CPU path tracer written for this project — global illumination, soft sun shadows, Fresnel
glass and water — and every building is modelled in code from the same handful of primitives.

```bash
npm run render -- --all                 # every image (several minutes on 4 cores)
npm run render -- --missing             # only what is not in public/images yet
npm run render -- hero --w 960 --h 540 --spp 16 --out preview.png   # quick look at one scene
```

To use photography instead, drop files with the same names into `public/images/`
(`hero.webp`, `silent.webp`, `aurelia.webp` … see `render/jobs.mjs` for names and sizes).

## Quality notes

- **Responsive** from 360 px up, no horizontal overflow; the project field collapses to a single
  column of plates on small screens.
- **Projects** can be read as plates or as an index, and each opens a project sheet
  (focus-trapped, Escape to close, previous / next).
- **Accessibility**: landmarks, heading order, skip link, visible focus, labelled form controls
  with inline errors and focus management, `prefers-reduced-motion` respected.
- **Performance**: no WebGL at runtime; responsive WebP with explicit dimensions and lazy
  loading; fonts self-hosted.
