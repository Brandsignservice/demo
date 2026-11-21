# MONVEX — Banking, Reimagined

A concept for a digital banking platform: a marketing site and a fully interactive, simulated banking dashboard that share one data store.

> **Fictional fintech concept.** Monvex is not a bank. Every account, balance, card, transaction, plan and notification is simulated in the browser. Nothing connects to a real account, no payment is processed, and nothing typed here leaves the device. The site makes no security certifications or guarantees.

## Run it

```bash
npm install
```

```bash
npm run dev
```

The dev server runs on http://localhost:5179. The dashboard is at `/dashboard`.

```bash
npm run build
```

```bash
npm run preview
```

`build` type-checks first (`tsc -b`) and writes the production site to `dist/`; `preview` serves it on http://localhost:4179.

```bash
npm run verify
```

`verify` recomputes every figure the dashboard shows a second, independent way and exercises the store (220 checks).

The app uses History-API routes (`/`, `/dashboard`, `/dashboard/transactions`, …), so a host needs to serve `index.html` for unknown paths. `public/_redirects` (Netlify, Cloudflare Pages) and `vercel.json` are included.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · Framer Motion · GSAP + ScrollTrigger · Recharts · Outfit, Onest and DM Mono (self-hosted).

- **Framer Motion** handles everything that mounts, moves between states or is laid out: page and dialog transitions, the sidebar and tab indicators, card swaps, list changes, progress rings, counting numbers.
- **GSAP** handles the hero: the card fan that opens as you scroll and the scene that leans towards the pointer.
- **Recharts** draws the income/spending bars, the spending-activity chart and the category donut. It is in its own bundle and is only fetched by the dashboard and the landing page's live preview once that preview nears the screen.
- There are no images: the three cards, the logo, the icons and the sparkline are drawn in CSS and SVG.

## The dashboard

| Page | What works |
| --- | --- |
| Overview | Balance with 30-day trend, month switcher, income / spending / savings figures compared like-for-like with the same days of the previous month, income-vs-spending chart (click a bar to change month), category donut, recent activity, goals, card freeze, four rule-based insights |
| Transactions | 242 generated transactions; search by merchant, category, note or amount; type, month, category and sort filters that combine; live totals for whatever is shown; day grouping; "show more"; a detail panel where a payment can be re-categorised and annotated |
| Cards | Three cards with an animated swap; freeze / unfreeze; reveal sample details (they hide again after 20 seconds); flip; monthly limit slider with usage; online, contactless and cash toggles; per-card activity |
| Analytics | Month pills; income, spending, net and savings rate; income-vs-spending by month; spending pace against last month or by day; full category breakdown; editable budgets with an auto-balance rule; top merchants; month facts |
| Goals | Create, edit and delete goals; add or withdraw money with validation and a live preview; progress rings; monthly amount needed to hit a deadline |
| Settings | Profile form with validation, plan and billing switch, preferences, security switches, activity list, reset demo data |
| Everywhere | Collapsible sidebar (bottom tab bar on phones), notifications panel with unread filter, mark-all-read and dismiss, hide-balances toggle, toasts, deep links, browser back/forward |

Moving money to a goal takes it out of the simulated account and records a transfer; withdrawing or deleting the goal puts it back. Transfers are never counted as income or spending. State is kept in `localStorage`, so a goal created on the landing page is there when the dashboard opens.

## The marketing page

Hero (three cards in a fan, live balance preview, activity feed) · the Monvex experience · smart money management as four working widgets (simulated payments, transaction search, a week of spending, budget sliders) · card showcase with a turning carousel · a live slice of the dashboard · a savings-goal builder · smart features · security controls that drive a mock phone · pricing with plan and billing selection · closing call · footer. Footer links that would lead to pages a real company has (legal, support, social) open a short notice saying the company does not exist.

## Project layout

```
src/
  App.tsx                    routes, providers, lazy-loaded site and dashboard
  index.css                  design tokens (@theme), utilities and component styles
  lib/                       router (History API + page transition), formatting, gsap setup
  data/
    seed.ts                  deterministic transaction generator (same data on every visit)
    selectors.ts             every calculation: summaries, balance, budgets, goals, insights
    categories.ts cards.ts plans.ts
  store/demo.tsx             the single reducer + localStorage persistence
  store/toast.tsx
  components/
    ui/                      icons, logo, switch, segmented control, dialog, drawer, counters
    bank/                    the CSS-drawn bank card, goal and move-money dialogs
    charts/                  Recharts wrappers; the sparkline lives apart so the landing page stays light
  dashboard/                 shell, notifications, transaction panel, six pages
  marketing/                 navigation, hero and sections A–J
scripts/
  verify-data.mjs            the 220 calculation and store checks
  make-og.mjs                renders public/og.png from the running hero
  qa-screenshots.mjs         screenshots of the running site at any viewport
```

## Accessibility and motion

- One `h1` per view, landmarks, skip links, labelled form controls, named buttons, charts with text summaries.
- Dialogs and panels trap focus, close on Escape, lock the page behind them and return focus to what opened them. Switches and segmented controls work from the keyboard.
- Text colours reach at least 4.5:1 on their backgrounds; tap targets are at least 24 px.
- With `prefers-reduced-motion`, the page transition, counting numbers, chart animations, parallax and autoplaying feed are all skipped and every value appears at once.

## Verified

Against the production build, in headless Chromium:

| Suite | Result |
| --- | --- |
| Calculations and store (`npm run verify`) | 220 / 220 |
| Dashboard, desktop 1440 × 900 | 79 / 79 |
| Dashboard, phone 390 × 844 | 24 / 24 |
| Marketing page, desktop | 42 / 42 |
| Marketing page, phone | 41 / 41 |
| Reduced motion, keyboard, markup, contrast | 29 / 29 |

No console errors or warnings, and no horizontal overflow at 390, 820, 1024, 1440 or 1920 px wide.

Not verified: Safari and Firefox, physical touch devices, screen readers, and frame rate on a real GPU (the test browser renders in software).
