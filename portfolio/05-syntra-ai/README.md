# SYNTRA AI — Intelligence in Motion

A concept website for a fictional AI platform company: an animated intelligence core, a working
model of the product's workspace, and a playground that simulates an agent run. Project 05 in a
series of portfolio builds.

**SYNTRA AI does not exist.** The platform, customers, metrics and prices are invented. The
workspace and the playground are front-end simulations: no AI model or backend is connected, and
the page says so wherever it matters.

## Run it

```bash
npm install
npm run dev        # http://localhost:5177
npm run build      # type-check and production build into dist/
npm run preview    # serve the build on http://localhost:4177
```

Node 20 or newer. The production build is about 1.1 MB in total; there are no image assets
apart from the social preview.

## What is on the page

| | Section | What it does |
| --- | --- | --- |
| | Hero | The intelligence core: a neural sphere, travelling signals, light ribbons and particles on a canvas. It leans toward the pointer and brightens nearby nodes. |
| A | Introduction | The statement brightens word by word as it is read; three planes pull apart to show where the layer sits. |
| B | AI capabilities | Four tabs, each with its own animated composition: an agent working a task list, a branching workflow, an assistant conversation, an insight on a chart. |
| C | Interactive AI workspace | A dashboard with sidebar navigation and five views. Pause an agent, run a workflow, change the metric and range, filter the activity log, switch environment, stop the live stream. |
| D | AI playground | Enter a task, choose an agent type, run the simulation, watch status updates and the result, approve the prepared actions. |
| E | How it works | Connect, Automate, Scale: one diagram that changes as the three steps scroll past. |
| F | Intelligence in action | Three fictional customers in expanding panels, with before and after figures. |
| G | Platform analytics | Four animated figures, labelled as demonstration metrics. |
| H | Integrations | Six tools around the core. Hover or focus a name to trace its connection. |
| I | Pricing | Three fictional tiers with plan selection, a monthly or annual switch and a request form. |
| J | Final call to action | Over the ribbons of the core. |
| K | Footer | Product, platform, resources, contact and social. Links without a destination explain themselves in a dialog. |

## How the simulation works

`src/lib/sim.ts` matches the task to a topic by keyword (refunds, finance, onboarding, inventory,
sales, reporting, support, or a general fallback) and assembles a scripted plan, result and list of
actions from templates. It is deterministic: the same input gives the same output. Nothing is sent
anywhere. The interface carries a visible notice to that effect, and every confirmation ends with
"simulated".

## Design

- **Palette**: midnight navy ground, indigo surfaces, electric violet and cyan as the two light
  sources (`src/index.css`).
- **Type**: Sora for display, Manrope for text, JetBrains Mono for labels and figures. All three are
  self-hosted through Fontsource under the SIL Open Font License.
- **The core** (`src/lib/core.ts`) is drawn on a 2D canvas and projected by hand, so there is no 3D
  library in the bundle. It pauses when off screen or when the tab is hidden, caps its pixel ratio,
  and drops to a lighter scene if the device cannot hold the frame rate.
- **Motion**: GSAP and ScrollTrigger for scroll work, Lenis for smooth scrolling, Framer Motion for
  tabs, charts, dialogs and layout changes. With `prefers-reduced-motion` the core renders one still
  frame, the diagrams are shown complete and nothing auto-advances.
- **Charts** (`src/components/Charts.tsx`) are hand-written SVG: an area chart that morphs between
  data sets and reads out the value under the pointer, bars, a ring and a sparkline.

## Integrations and trademarks

The integrations section lists Slack, Shopify, Google Workspace, Notion, HubSpot and Zapier by name,
each with a neutral monogram. Their logos are deliberately not used: this is a concept and no
partnership or endorsement exists. The section says so on the page.

## Structure

```
src/
  App.tsx                 shell: opening sequence, sections, dialogs
  lib/core.ts             the intelligence core (canvas)
  lib/sim.ts              the scripted playground simulation
  lib/reveal.ts           declarative scroll reveals
  lib/scroll.ts           smooth scrolling and scroll lock
  context/Site.tsx        opening state, dialogs, menu, toast
  data/workspace.ts       sample data for the dashboard
  components/             navigation, loader, logo, dialogs, charts, small UI
  sections/               the twelve page sections
scripts/qa-screenshots.mjs   screenshots of the running site
```

## Accessibility

- One `h1`, landmarks, a skip link, visible focus.
- Tabs, plans, agent types and segmented controls are proper tab or radio groups with arrow-key
  support where expected; switches are `role="switch"`.
- Dialogs and the mobile menu trap focus, close on Escape and return focus to what opened them.
- Status changes (simulation steps, toasts, selected plan) are announced through live regions.
- Charts carry a text summary.

## Checked

Production build, in headless Chromium: 36 desktop and 34 mobile interaction checks (navigation,
capability tabs, every workspace view and control, the playground from empty input to approved
result, pricing, forms, dialogs, footer), seven viewport sizes from 1920 px to 360 px and reduced
motion, with no console errors, no failed requests and no horizontal overflow.
