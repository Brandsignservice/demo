# OBLIVION — Enter the next level

A concept for a gaming and esports platform: a cinematic website for a fictional gaming universe, and a fully interactive player hub that shares one data store with it.

> **Fictional demonstration content.** Oblivion is not a company and none of its games exist. Every game, team, player, tournament, ranking, statistic and match result is invented sample data. The match center replays scripted simulations on a timer: nothing on the site is live, nothing can be downloaded, entered or won, and nothing typed here leaves the browser.

## Run it

```bash
npm install
```

```bash
npm run dev
```

The dev server runs on http://localhost:5181. The player hub is at `/hub`.

```bash
npm run build
```

```bash
npm run preview
```

`build` type-checks first (`tsc -b`) and writes the production site to `dist/`; `preview` serves it on http://localhost:4181.

```bash
npm run verify
```

`verify` recomputes what the site shows a second, independent way and walks the store action by action (601 checks).

The app uses History-API routes (`/`, `/hub`, `/hub/stats`, …), so a host needs to serve `index.html` for unknown paths. `public/_redirects` (Netlify, Cloudflare Pages) and `vercel.json` are included.

Two URL switches help when showing the site: `?intro=0` skips the boot sequence, and `?demoDate=2026-11-20` pins the demo to one day.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · Framer Motion · GSAP + ScrollTrigger · Saira and Martian Mono (self-hosted variable fonts).

- **GSAP** drives the hero: the entrance timeline (ring, wordmark, character, headline lines), scroll parallax between the layers, and the pointer parallax.
- **Framer Motion** handles everything that mounts, moves between states or is laid out: section reveals, the sliced page transition, dialogs, the game slats, tab indicators, leaderboard rows changing places, rolling score digits and counting figures.
- **Canvas** draws the hero's particle field, which drifts away from the pointer and pauses when it is off screen. **SVG filters** distort the game covers under the pointer.
- **No WebGL and no chart library.** Team crests, player avatars, the points chart, the skill radar, brackets and icons are hand-drawn SVG.
- **No backend.** State lives in one reducer and is kept in `localStorage`.

## The website

Every section is a "level" (LV.00–LV.09), shown in the navigation as you scroll.

| Level | Section | What works |
| --- | --- | --- |
| 00 | Hero | Boot sequence (once per session), logo reveal, layered parallax, particles, periodic glitch on the character, a chip showing a simulated match, scroll cue |
| 01 | The Gaming Universe | Layered image composition, three ways in that lead to their sections |
| 02 | Featured Games | Six slats that open on hover or focus (cards on small screens), cover distortion under the pointer, a detail dialog for each title, "set as my main title" |
| 03 | Esports Tournaments | Filter by title and status, prize pools, registration status, dates, field size; a detail dialog with overview, bracket, prize split and rules; simulated entry and withdrawal |
| 04 | Match Center · simulated | Two scripted matches that play round by round: pause, step, 1×/2×/4×, restart; rolling score, round feed, round strip; schedule of upcoming fixtures and results, each opening its match details |
| 05 | Top Players | Podium, leaderboard of 32 with filters (title, team, role), search, sortable columns, player profiles |
| 06 | Esports Teams | Four teams, each with its own crest, colour, backdrop and **layout**; follow, team profile, roster |
| 07 | Gaming Statistics | The four headline figures, counted up and labelled as fictional demonstration statistics |
| 08 | Community | Discussions with upvotes, events with RSVP, a feed of player achievements, players rising on the ladder |
| 09 | Join the Universe | Registration with validation, a player card that fills in as you type, a success state, "change details" |
| — | Footer | Seven link groups that open the relevant game, tournament, player or team; about, contact (validated, never sent), privacy, terms, image credits; social links that say there is no account |

Details open in one shared dialog with a history, so a tournament leads to a match, the match to a team, the team to a player, and "Back" retraces the steps.

## The player hub

| Page | What works |
| --- | --- |
| Profile | Player card with level and experience, showcase of pinned badges, season tiles, a trial invite to accept or decline, your tournament entries, recent matches, teams you follow, an editor (callsign, title, role, avatar colour) with validation, reset demo data |
| Statistics | Ranking points over the last 10 or 25 matches or the whole season, record and averages for that range, performance by title and by mode, a six-axis skill profile |
| Tournaments | Your entries, open sign-ups and everything else; enter, withdraw, filter by title, open details and brackets |
| Match history | 48 matches; filter by title, mode and result, sort three ways, totals that follow the filters, expandable rows |
| Achievements | Twelve badges in three states; claim one or all, experience and level-ups, pin up to three to the profile, detail dialog |
| Leaderboard | The same ladder as the website with your own row beneath it; filter, search, sort, open any player |
| Notifications | Unread filter, mark all read, dismiss, answer the invite, follow a notice to its page |
| Everywhere | Navigation bar with counts (tab bar and a "More" sheet below 1280 px), player rail on wide screens, toasts, deep links, browser back and forward |

A tournament entered on the website is waiting in the hub, a callsign registered on the website is the hub's profile, and the other way round.

## How the demonstration data works

- **It follows the visitor's calendar.** Tournament dates, "closes in 4 days", the schedule and the match history are relative to the real date, so the demo never looks stale.
- **It is generated, not recorded.** Players, results and the visitor's season come from seeded generators (`src/data`), so they are identical on every visit. Brackets are consistent: winners advance, an undecided side names the match that feeds it, and the finished cup has a champion.
- **Match simulations are scripts.** A whole match is produced from a seed and the page plays it back from part-way through. The status always reads "Simulation running", "Simulation paused" or "Final · simulated"; nothing is called live.
- **The ladder adds up.** Last week's ranks are a real reordering of this week's, so every climb is somebody else's drop, and the community feed is written from the same data.
- **What is stored:** callsign, title, role, avatar colour, tournament entries, follows, votes, RSVPs, badges and notifications, under the `localStorage` key `oblivion:demo:v1`. A demo older than ten days quietly starts fresh.
- **What is never stored or sent:** the email address in the registration form and everything in the contact form. They are validated in the page and discarded.

## Naming

The brief's third title was "Titanfall Zero". *Titanfall* is an existing game franchise, so the site calls it **Titanfront Zero**; genre, description and artwork are original. It is one string in `src/data/games.ts` if a different name is preferred. Team, player and tournament names are invented.

## Images

- **AI-generated (three images):** the hero character, and the cover art for Titanfront Zero and Void Racing.
- **Photography from Unsplash**, used under the Unsplash License: [Mahdis Mousavi](https://unsplash.com/photos/Tx_DZOKZ-gw) (red corridor), [Jack Chen](https://unsplash.com/photos/cQPUosG9dQE) (neon street), [White.Rainforest](https://unsplash.com/photos/Xwsm10G8MVw) (ring of light), [Georgi Kyurpanov](https://unsplash.com/photos/vZpigku6Al4) (smoke flare), [Wolfgang Weiser](https://unsplash.com/photos/qC-sWujTCA0) (lit station), [Joshua Hoehne](https://unsplash.com/photos/5jEqaP3LX30) (crowd silhouettes), [BĀBI](https://unsplash.com/photos/rRaqm9ZQSvc) (green stage lights), [Kevin Wolf](https://unsplash.com/photos/kFDyajOyqTA) (stage beams), [Victor Kallenbach](https://unsplash.com/photos/84HandHCrdw) (red moon), [Harrison Moore](https://unsplash.com/photos/laruWlppq2U) (light trails), [Kevin Mueller](https://unsplash.com/photos/iRuwarRjap8) (figure in fog). The same credits are in the site footer under "Image credits".
- **Drawn in code:** the logo, eight team crests, every player avatar, icons, charts and interface graphics.

`npm run images` rebuilds the optimised WebP files in `public/images` from the originals in `art/raw` (not included in the archive), following `art/manifest.mjs`.

## Project layout

```
src/
  App.tsx                    routes, providers, lazy-loaded website and hub, page transition
  index.css                  design tokens (@theme), utilities, buttons, glitch and tear effects
  lib/                       clock (today, pinned or real), dates and formatting, router, gsap
  data/
    games.ts teams.ts        the six titles and eight teams
    players.ts               thirty-two players and the leaderboard
    tournaments.ts           tournaments, brackets and the match simulation
    me.ts achievements.ts    the visitor's generated season and badges
    community.ts             discussions, events, feats
  store/demo.tsx             the single reducer, selectors and localStorage persistence
  components/
    ui/                      icons, logo, picture, segmented control, rolling digits, dialog, field
    fx/                      glitch text, particles, cover distortion, page transition, boot sequence
    esports/                 crests and avatars, match simulation, leaderboard, detail dialogs
  site/                      navigation, hero and sections A–J
  hub/                       shell and seven pages
scripts/
  verify-data.mjs            the 601 calculation and store checks
  process-images.mjs         crops and optimises the originals
  make-og.mjs                renders public/og.png from the running hero
  qa-screenshots.mjs         screenshots of the running site at any viewport
tests/                       browser walk-throughs (see below)
```

## Accessibility and motion

- One `h1` per view, landmarks, skip links, labelled form controls, named buttons, charts and scoreboards with text alternatives.
- Dialogs trap focus, close on Escape, lock the page behind them and return focus to what opened them. Tabs, filters, sorting and the registration form work from the keyboard; game slats open on focus as well as hover.
- Every run of text on a flat surface was measured against the colour actually painted behind it and reaches WCAG AA (4.5:1, or 3:1 for large text); text over artwork was checked by eye. Tap targets are at least 24 px. Form text is 16 px on phones so iOS does not zoom.
- With `prefers-reduced-motion` there is no boot sequence, no page transition, no glitch, no looping decoration and no drifting particles; figures show their final value at once, and the match simulation waits until you start or step it.

## Verified

Against the production build, in headless Chromium:

| Suite | Result |
| --- | --- |
| Calculations and store (`npm run verify`) | 601 / 601 |
| Website, desktop 1440 × 900 | 180 / 180 |
| Website, phone 390 × 844 | 162 / 162 |
| Player hub, desktop | 108 / 108 |
| Player hub, phone | 51 / 51 |
| Reduced motion, keyboard, markup, contrast, reflow | 108 / 108 |

No console errors or warnings, and no horizontal overflow at 320, 390, 768, 820, 1024, 1280, 1440 or 1920 px wide. `npm run verify` also passes with the demo pinned to five other dates, including a year end and a leap day.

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

- **Identity:** near-black surfaces, electric purple, neon red and acid green; condensed Saira headlines over Martian Mono labels; chamfered panels, parallelogram buttons, hazard stripes and scan lines; an eclipse-and-blade mark.
- **Structure:** the page is a run of levels rather than a feed of news cards, and each team rearranges the same facts its own way (eclipse, strike, banner, signal).
- **Motion** is fast and hard-edged: clipped wipes, stepped glitches, digits that roll.
