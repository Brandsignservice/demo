# AMBERTIDE — Three days. Four stages. One coast.

A concept for a music and arts festival on an invented coast: a poster-like website with a working line-up, timetable, site map and ticket flow, and a weekend planner that works out the clashes and the walks.

> **Fictional demonstration content.** Ambertide is not a real festival and Saltmarsh Bay does not exist. Every artist, set time, price, place and pledge is invented. Nothing can be booked, the checkout takes no payment, and nothing typed here leaves the browser.

## Run it

```bash
npm install
```

```bash
npm run dev
```

The dev server runs on http://localhost:5182. The weekend planner is at `/weekend`.

```bash
npm run build
```

```bash
npm run preview
```

`build` type-checks first (`tsc -b`) and writes the production site to `dist/`; `preview` serves it on http://localhost:4182.

```bash
npm run verify
```

`verify` recomputes what the site shows a second, independent way and walks the store action by action (167 checks).

The app uses History-API routes (`/` and `/weekend`), so a host needs to serve `index.html` for unknown paths. `public/_redirects` (Netlify, Cloudflare Pages) and `vercel.json` are included. `?demoDate=2026-11-20` pins the demo to one day.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · Framer Motion · GSAP + ScrollTrigger · Bricolage Grotesque and Instrument Sans (self-hosted variable fonts).

- **Variable type** is the hero's interaction: each letter of the name widens and thickens as the pointer comes near, and a slow swell runs through the word when nothing is pointing at it.
- **GSAP** ties the sun, the photograph and the headline to the scroll position.
- **Framer Motion** handles everything that mounts or changes places: reveals, the wave page transition, dialogs, the line-up re-flowing as it is filtered, draggable stickers, the order summary.
- **No chart or map library.** The site map, the artist sleeves (generated from each name), the logo, stickers, waves and icons are SVG drawn in code.
- **Photographs are printed, not shown:** each one is turned grey and multiplied over a flat ink with a halftone screen, entirely in CSS.
- **No backend.** State lives in one reducer and is kept in `localStorage`.

## The website

| Section | What works |
| --- | --- |
| Hero | Live variable type, scroll-tied sun and photograph, dates and a countdown that follow the calendar, a draggable sticker, two inks of moving sea |
| Line-up | 36 invented acts set like a gig poster, sized by billing; filter by day and genre, search, a sleeve that follows the pointer, a detail dialog for every act |
| Timetable | Three days, four stages against the clock (running order on phones); tap a heart to save a set; clashes counted as you go |
| Beyond the music | Six things to do, each photograph printed in its own ink |
| Site map | An illustrated map with eight places; pins and a list both choose a place; stages list who closes each night |
| Tickets | Four ticket types with quantity limits (eight people per order), day choice, extras, demo codes (`DEMO10`, `EARLYTIDE`), a live sum, and a checkout that validates, takes no payment and prints a ticket stub |
| Good to know | Pledges, an accordion of questions, a newsletter form that sends nothing |
| Footer | Section links, about, privacy and image-credit dialogs |

## The weekend planner

- Every set you saved, day by day, in time order, with a strip showing the day at a glance.
- **Clashes:** overlapping sets are flagged with the overlap in minutes and a one-tap "keep this one".
- **Tight changes:** when the gap between two sets is shorter than the walk between their stages, it says how much you will miss.
- **Easy changes** show the walk and the time to spare.
- **Suggestions:** sets that would fit the day without a clash or a rushed walk, best-billed first.
- **Add to calendar** downloads a real `.ics` file; **Copy as text** puts the plan on the clipboard.
- A sample weekend (with one clash and one tight change), clear with confirmation, and the demo ticket stub if there is one.

A set saved on the website is waiting in the planner, and a demo booking made on the website shows its stub there.

## How the demonstration data works

- **It follows the visitor's calendar.** The festival is always the third weekend of the next July that is at least three weeks away, so the countdown never runs out.
- **The timetable is built from one table** (`src/data/festival.ts`): who plays which stage, in what order. Every artist plays exactly once and a headliner closes the main stage each night.
- **Order arithmetic** (`src/data/tickets.ts`): tickets, extras, a demo code off the tickets only, then a 6% booking fee on what is left.
- **What is stored:** saved sets, the order in progress, a confirmed demo booking (name, lines, total, reference) and whether the newsletter form was used, under the `localStorage` key `ambertide:demo:v1`. A demo older than ten days quietly starts fresh.
- **What is never stored or sent:** email addresses. They are checked on the page and discarded.

## Images

- **Photography from Unsplash**, used under the Unsplash License: [Kimson Doan](https://unsplash.com/photos/AZMmUy2qL6A), [Joel Muniz](https://unsplash.com/photos/MHiCinpZaM8), [Blake Carpenter](https://unsplash.com/photos/3F6Jo667E4w), [Claudio Schwarz](https://unsplash.com/photos/Lcqz6UUKXRU), [Gustavo Torres](https://unsplash.com/photos/oQGzIvv1vE0), [Matthew Stephenson](https://unsplash.com/photos/Zd2rc9Gufxc), [lu zq](https://unsplash.com/photos/k7UyfYvOtbg), [Marko Horvat](https://unsplash.com/photos/f9bkzNQyylg), [Ashwini Chaudhary](https://unsplash.com/photos/q0jm87RaMR0), [Adam Skalecki](https://unsplash.com/photos/sK1hW5knKkw). The same credits are in the site footer under "Image credits".
- **Nothing is AI-generated.** Artist sleeves, the map, the logo and every illustration are drawn in code.

`npm run images` rebuilds the optimised WebP files in `public/images` from the originals in `art/raw` (not included in the repository), following `art/manifest.mjs`.

## Project layout

```
src/
  App.tsx                    routes, providers, lazy-loaded site and planner
  index.css                  design tokens (@theme), printed blocks, buttons, the two-ink photo treatment
  lib/                       clock (today, pinned or real), dates and formatting, router and wave transition, gsap
  data/
    festival.ts              dates, stages, line-up, timetable, clash detection, suggestions, calendar export
    tickets.ts               ticket types, extras, order arithmetic, buyer validation
    content.ts               experiences, map places, questions, pledges, photo credits
  store/demo.tsx             the single reducer, localStorage persistence and toasts
  components/ui/             icons, picture, logo, stickers, waves, tape, sleeve art, dialog, form parts
  site/                      navigation, hero, line-up, timetable, experiences and map, tickets, info and footer
  planner/                   the weekend planner
scripts/
  verify-data.mjs            the 167 calculation and store checks
  process-images.mjs         crops and optimises the originals
  make-og.mjs                renders public/og.png from the running hero
tests/                       browser walk-throughs (see below)
```

## Accessibility and motion

- One `h1` per view, landmarks, skip links, labelled form controls, named buttons and groups.
- Dialogs trap focus, start it on their content, close on Escape, lock the page behind them and return focus to what opened them. Filters, day tabs, hearts, map pins, quantity steppers, the checkout and the accordion all work from the keyboard.
- Every run of text on a flat surface was measured against the colour actually painted behind it and reaches WCAG AA; text over photographs was checked by eye. Tap targets are at least 24 px and form text is 16 px on phones.
- With `prefers-reduced-motion` the letters hold still, nothing loops, there is no page transition, and in-page links jump instead of gliding.

## Verified

Against the production build, in headless Chromium:

| Suite | Result |
| --- | --- |
| Calculations and store (`npm run verify`) | 167 / 167 |
| Website, desktop 1440 × 900 | 95 / 95 |
| Website, phone 390 × 844 | 81 / 81 |
| Weekend planner, desktop | 32 / 32 |
| Weekend planner, phone | 32 / 32 |
| Reduced motion, keyboard, markup, contrast, reflow | 70 / 70 |

No console errors or warnings, and no horizontal overflow at 320, 390, 768, 1024, 1280, 1440 or 1920 px wide.

The browser walk-throughs are in `tests/`. They need Playwright, which is not a project dependency:

```bash
npm install --no-save playwright
```

```bash
npx playwright install chromium
```

```bash
npm run test:browser
```

Run that last command while `npm run preview` is serving the build.

Not verified: Safari and Firefox, physical touch devices, screen readers, and frame rate on a real GPU (the test browser renders in software).

## Design notes

- **Identity:** cream paper with grain, five spot inks (tomato, cobalt, sun, mint, pink), heavy condensed type, hard outlines and offset shadows, halftone screens, stickers and tape. It is meant to feel printed.
- **Motion** is springy and physical: things pop, tilt, drag and slosh rather than fade.
