# Portfolio projects

Ten concept websites, each a self-contained React + TypeScript + Vite project with its own design system, README and tests. Every brand is fictional and every figure is demonstration data.

**[showcase/index.html](showcase/index.html)** is a single page that presents all ten with screenshots. It has no dependencies, so it can be dropped onto any website as it is.

| # | Folder | Concept |
| --- | --- | --- |
| 01 | [01-nexora](01-nexora) | NEXORA — a cinematic product experience for a luxury smartwatch |
| 02 | [02-velox](02-velox) | VELOX — a brand experience and configurator for a hypercar |
| 03 | [03-atelier](03-atelier) | ATELIER — an editorial site for an architecture and interiors studio |
| 04 | [04-maison-elan](04-maison-elan) | MAISON ÉLAN — a Parisian fashion house with a working boutique |
| 05 | [05-syntra-ai](05-syntra-ai) | SYNTRA AI — an AI platform with a workspace and playground |
| 06 | [06-aurelia](06-aurelia) | AURELIA — an immersive site for a luxury travel house |
| 07 | [07-monvex](07-monvex) | MONVEX — digital banking with an interactive dashboard |
| 08 | [08-vitalora](08-vitalora) | VITALORA — healthcare platform with a patient portal |
| 09 | [09-oblivion](09-oblivion) | OBLIVION — gaming and esports universe with a player hub |
| 10 | [10-ambertide](10-ambertide) | AMBERTIDE — a music festival with a weekend planner and ticket flow |

## Run any project

```bash
cd portfolio/10-ambertide
```

```bash
npm install
```

```bash
npm run dev
```

`npm run build` writes a static site to `dist/`, which can be hosted on any static host (Vercel, Netlify, Cloudflare Pages). Projects that use page routes include `vercel.json` and `public/_redirects` so deep links work. On Vercel or Netlify, create one site per project and set its root directory to the project folder.

## The showcase page

Open `showcase/index.html` in a browser, or copy the `showcase` folder to a web server. Two things at the top of its script are meant to be edited:

- `CODE` — where the "View the code" buttons point. Update it if these folders move (for example after merging this branch).
- `LIVE` — add a project's URL once it is deployed and a "Live demo" button appears on its card.
