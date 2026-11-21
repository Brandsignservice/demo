# VITALORA — The Future of Healthcare

A concept for a digital healthcare platform: a marketing website and a fully interactive, simulated patient portal that share one data store.

> **Fictional healthcare technology concept.** Vitalora is not a healthcare provider. Every patient, professional, appointment, record, lab result, medication and chart is invented sample data. Nothing is medical advice or a diagnosis, no appointment is ever made, no clinic is contacted, and nothing typed here leaves the browser. The site claims no medical licence, certification or regulatory approval.

## Run it

```bash
npm install
```

```bash
npm run dev
```

The dev server runs on http://localhost:5180. The patient portal is at `/portal`.

```bash
npm run build
```

```bash
npm run preview
```

`build` type-checks first (`tsc -b`) and writes the production site to `dist/`; `preview` serves it on http://localhost:4180.

```bash
npm run verify
```

`verify` recomputes the figures the site shows a second, independent way and exercises the store action by action (251 checks).

The app uses History-API routes (`/`, `/portal`, `/portal/appointments`, …), so a host needs to serve `index.html` for unknown paths. `public/_redirects` (Netlify, Cloudflare Pages) and `vercel.json` are included.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · Framer Motion · GSAP + ScrollTrigger · Urbanist and Plus Jakarta Sans (self-hosted).

- **Framer Motion** handles everything that mounts, moves between states or is laid out: hero entrances, reveals, dialogs and panels, tab and navigation indicators, list changes, progress rings, counting numbers and the chart bars.
- **GSAP** handles the two scroll- and pointer-driven pieces: the hero scene that leans gently towards the pointer and the "how it works" line that fills as you scroll.
- **No chart library.** The activity, sleep, heart-rate, hypnogram and goal-calendar charts are hand-built SVG, sized with `ResizeObserver`, readable with the pointer or the arrow keys, each with a text summary.
- **No backend.** State lives in one reducer and is kept in `localStorage`.

## The website

Hero (anatomy visual with selectable points, floating live cards, pointer tilt) · Our Platform (interactive ecosystem diagram, how it works, demo figures) · Healthcare Services (six bespoke compositions, including a visit you can move around a sample week) · Find a Specialist (search, specialty filter, video and "today or tomorrow" filters, sorting, profile dialog) · Appointment Booking (specialist → visit type → date and time → details → confirmation) · Patient Dashboard (a live, tabbed slice of the portal) · Health Analytics (the same board the portal uses) · Health Professionals (editorial index) · Why Vitalora · Testimonials (labelled demonstration content) · closing call · footer.

A visit requested on the website is waiting in the portal, and shows up in the website's live preview. Footer links that would lead to pages a real company has (privacy, terms, contact, social) open dialogs that say plainly what Vitalora is.

## The patient portal

| Page | What works |
| --- | --- |
| Overview | Greeting with the preferred name, four health tiles, next appointment with reschedule, today's reminders (tick to take), a week of activity, today's goals (log progress), recent lab reports and records, latest updates |
| Appointments | Upcoming and past tabs, five-week calendar that focuses the list on a day, reschedule dialog with date and time selection, cancel with confirmation, "view summary" and "book again" on past visits, the full booking flow in a dialog |
| Medical records | Search by title, professional or keyword, filter by kind, sort, a detail panel, sample `.txt` download, new/seen state |
| Lab reports | Master–detail on wide screens and a sheet on small ones, each value on its range bar, pending report with progress, mark as reviewed, sample download, "discuss with" booking |
| Health activity | Today's standing, then wellness progress, weekly activity, sleep tracking with last night's stages, heart-rate trends and goal completion, switchable between 7, 30 and 90 days |
| Medications | Today's checklist by part of day (take, skip, undo), the week at a glance, reminders on/off, remove with confirmation, add a reminder with validation |
| Profile & settings | Editable profile with validation, notification switches, larger text, hide health values, reset demo data |
| Everywhere | Side navigation (tab bar and "More" sheet on phones), notification centre with unread filter, mark-all-read and dismiss, hide-values toggle, toasts, deep links, browser back/forward |

## How the demonstration data works

- **It follows the visitor's calendar.** "Today", "tomorrow", the booking dates and ninety days of history are all relative to the real date, so the demo never looks stale. Add `?demoDate=2026-11-20` to any URL to pin it to one day (the tests do this).
- **It is generated, not measured.** Health history comes from a seeded generator (`src/data/health.ts`), so it is identical on every visit. Availability is deterministic too: the same professional on the same date always offers the same times, and a time you request disappears from the list.
- **The wellness index** is a demo figure built from four everyday habits. It is labelled as such wherever it appears and is not a clinical score.
- **Lab values** are sample numbers against sample ranges and are only ever described as "within" or "outside" that sample range.
- **What is stored:** visits you request (professional, type, date, time, reason), doses ticked, goals logged, reminders, read state, preferences and the sample profile, under the `localStorage` key `vitalora:demo:v1`. A demo older than ten days quietly starts fresh.
- **What is never stored or sent:** the name, email and phone typed into the booking and contact forms. They are validated in the page and discarded.

## Images

- The eight portraits of healthcare professionals and the anatomy visual in the hero are **AI-generated**. The people shown do not exist; every portrait is labelled as such where it appears large.
- Four calm nature and interior photographs come from Unsplash, used under the Unsplash License: [okeykat](https://unsplash.com/photos/tgxqpsVG-0A) (leaves), [Evie S.](https://unsplash.com/photos/cmbbwn-2Ilw) (lily on water), [Carlos Perez](https://unsplash.com/photos/Qd2MA9Z1GgA) (interior), [Shawn](https://unsplash.com/photos/2aPfcyAC2cc) (ice from above). The same credits are in the site footer under "Image credits".
- Everything else — logo, icons, charts, diagrams, the video-call and document compositions — is drawn in SVG and CSS.

`npm run images` rebuilds the optimised WebP files in `public/images` from the originals in `art/raw` (not included in the archive), following `art/manifest.mjs`.

## Project layout

```
src/
  App.tsx                    routes, providers, lazy-loaded website and portal
  index.css                  design tokens (@theme), utilities and component styles
  lib/                       clock (today, pinned or real), dates and formatting, router, download, gsap
  data/
    doctors.ts               the eight professionals and their demonstration availability
    health.ts                the ninety-day generator, goals, wellness index, chart buckets
    patient.ts               appointments, records, lab reports, medications, notices, profile
  store/demo.tsx             the single reducer, selectors and localStorage persistence
  store/toast.tsx
  components/
    ui/                      icons, logo, picture, switch, segmented control, ring, dialog, drawer, field
    care/                    doctor card and profile, booking flow, goals, medication checklist
    charts/                  the SVG charts and the analytics board
  marketing/                 navigation, hero and sections A–K
  portal/                    shell, notification centre, seven pages
scripts/
  verify-data.mjs            the 251 calculation and store checks
  process-images.mjs         crops and optimises the originals
  make-og.mjs                renders public/og.png from the running hero
  qa-screenshots.mjs         screenshots of the running site at any viewport
tests/                       browser walk-throughs (see below)
```

## Accessibility and motion

- One `h1` per view, landmarks, skip links, labelled form controls, named buttons, charts with text summaries and arrow-key reading.
- Dialogs and panels trap focus, close on Escape, lock the page behind them and return focus to what opened them. Tabs, switches, checkboxes and segmented controls work from the keyboard.
- Every run of text was measured against the colour actually painted behind it and reaches WCAG AA (4.5:1, or 3:1 for large text). Tap targets are at least 24 px. Form text is 16 px on phones so iOS does not zoom.
- "Larger text" in Profile scales the whole portal; "Hide health values" masks numbers and holds the charts back.
- With `prefers-reduced-motion`, entrances, the page transition, counting numbers, looping decoration, chart animation and the testimonial rotation are all switched off and every value appears at once.

## Verified

Against the production build, in headless Chromium:

| Suite | Result |
| --- | --- |
| Calculations and store (`npm run verify`) | 251 / 251 |
| Website, desktop 1440 × 900 | 109 / 109 |
| Website, phone 390 × 844 | 102 / 102 |
| Patient portal, desktop | 122 / 122 |
| Patient portal, phone | 45 / 45 |
| Reduced motion, keyboard, markup, contrast, reflow | 68 / 68 |

No console errors or warnings, and no horizontal overflow at 320, 390, 768, 820, 1024, 1440 or 1920 px wide. `npm run verify` also passes with the demo pinned to five other dates, including a weekend, a year end and a month end.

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

- **Identity:** white and ice surfaces, deep teal, mint and sky; rounded Urbanist headlines over Plus Jakarta Sans; a "leaf" card with one tight corner; soft radial light instead of blur; a heartbeat line that runs from the logo through the page.
- **Headlines are set in sentence case** ("Your health. Our priority.") rather than capitals. It reads as calmer and more personal for a healthcare brand; the wording is unchanged from the brief.
- **Motion** is slow and eased: nothing snaps, bounces hard or loops aggressively.
