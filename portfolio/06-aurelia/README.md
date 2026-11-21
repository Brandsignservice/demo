# AURELIA — The World Is Yours

A concept website for a fictional luxury travel house: an immersive, editorial single page with a pinned horizontal destination gallery, four themed "signature experience" chapters, property details, a travel discovery tool and a validated enquiry form.

> **Portfolio concept.** Aurelia does not exist. The journeys, properties, rates, testimonials, address and phone number are invented, and the site says so wherever they appear. No booking is made and nothing typed into a form is sent or stored. Only the photographs show real places — see [CREDITS.md](CREDITS.md).

## Run it

```bash
npm install
```

```bash
npm run dev
```

The dev server runs on http://localhost:5178.

```bash
npm run build
```

```bash
npm run preview
```

`build` type-checks first (`tsc -b`) and writes the production site to `dist/`; `preview` serves it on http://localhost:4178.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · GSAP + ScrollTrigger · Framer Motion · Lenis · Fraunces and Figtree (self-hosted variable fonts).

GSAP drives everything tied to scroll (the pinned gallery, parallax, stacking chapters, text and image reveals, the hero's tide transition). Framer Motion drives things that mount and unmount (dialogs, the mobile menu, discovery results, form states, the testimonial carousel).

## What is on the page

| Section | Notes |
| --- | --- |
| Loader | The sun rises over a line of water, then opens like an iris onto the hero. |
| Hero | Three aerial frames that change with a curved "tide" wipe, slow drift, animated wave edge, pause control. |
| Introduction | A statement that fills with ink as it is read; arch and circle frames in parallax. |
| Explore the world | Six destinations, filter by mood. Desktop: the section pins and the row slides sideways with the scroll. Touch and reduced motion: a native snap carousel. Each card opens a detail dialog. |
| Signature experiences | Four chapters, each with its own palette, type treatment and picture shape, stacking over one another on desktop. |
| Featured properties | Four fictional addresses; each opens a dialog with a gallery, highlights and illustrative rates. |
| Travel discovery | Destination, category and month → up to three fictional journeys, with the reasons each one matches and a fallback when nothing matches exactly. |
| The Aurelia difference | Headline, drifting collage, four pillars. |
| Journal | Three article previews that open as reading dialogs. |
| Testimonials | Carousel (buttons, dots, swipe), labelled as fictional. |
| Newsletter | Email validation with error and success states. |
| Final call | Opens the enquiry form. |
| Footer | Section links, destination links, company and contact details (marked fictional), photo credits. |

The enquiry form (name, email, destination, month, travellers, style, notes, acknowledgement) validates on submit, moves focus to the first problem, and ends in a summary that states plainly that nothing was sent.

## Project layout

```
src/
  App.tsx                 page assembly, smooth scroll, re-measuring on resize
  index.css               design tokens (@theme), type and component styles
  context/Site.tsx        entered flag, dialogs, menu, toast
  data/content.ts         all copy and fictional data, plus the discovery scoring
  data/images.gen.ts      generated: size, widths and placeholder tone of every image
  data/credits.gen.ts     generated: photographers of the photographs in use
  lib/                    gsap setup, Lenis scroll helpers, declarative reveals
  hooks/                  useGsap, useReveals, useFocusTrap, useMediaQuery, useInView
  components/             Nav, MobileMenu, Loader, Sheet (dialog shell), Picture, Waves, icons
  components/modals/      destination, property, story, enquiry, credits
  sections/               one file per section
art/
  manifest.mjs            which original each image comes from and how it is cropped
  sources.json            photographer and page for every downloaded original
scripts/
  process-images.mjs      originals → responsive WebP + the two generated data files
  make-og.mjs             builds public/og.jpg
  qa-screenshots.mjs      screenshots of the running site at any viewport
```

## Photography

61 photographs were shortlisted from Unsplash; 43 of them appear on the site (44 crops), used under the Unsplash License and each credited by name in the footer's "Photography credits" dialog and in [CREDITS.md](CREDITS.md). Four property frames (three interiors and one terrace) were generated with AI because the properties are invented; they are labelled as concept images.

The originals live in `art/raw` (not included in the delivery archive — they are about 100 MB). To change a crop, edit `art/manifest.mjs` and run:

```bash
npm run images
```

That rewrites `public/images`, `src/data/images.gen.ts` and `src/data/credits.gen.ts`. `Picture` reads the generated index, so every `<img>` gets `srcset`, intrinsic size and a tone-matched placeholder without layout shift.

## Accessibility and motion

- One `h1`, landmark regions, a skip link, labelled form controls, named buttons, `alt` text on every image.
- Dialogs trap focus, close on Escape and return focus to whatever opened them; the page behind is scroll-locked.
- The hero and testimonial carousels pause when off screen, on hover or focus; the hero has an explicit pause button.
- `prefers-reduced-motion`: no loader sequence, no pinning, no parallax, no autoplay — the gallery becomes a normal scrollable row and every reveal is simply visible.

## Verified

Checked at 390 × 844, 820 × 1180, 1024 × 640, 1280 × 720, 1366 × 768, 1440 × 900 and 1920 × 1080 in headless Chromium, against both the dev server and the production build:

- 43 desktop interaction checks (hero controls, filter, pinned gallery, all five dialogs, form validation, discovery cases, carousel, newsletter, footer, navigation)
- 20 phone checks (menu, sheets, swipe gallery, forms, tap-target size)
- 19 reduced-motion, keyboard and markup checks
- no console errors or warnings, no horizontal overflow at any size

Not verified: real Safari and Firefox, physical touch devices, and frame rate on real GPUs (the test browser renders in software).
