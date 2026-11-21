# MAISON ÉLAN — The Language of Luxury

A concept website for a fictional Parisian fashion house: an editorial home page, a boutique with
live filters, product pages, a shopping bag, a wishlist and search. Project 04 in a series of
portfolio builds.

**MAISON ÉLAN does not exist.** The pieces, prices, people and addresses are invented, and nothing
can be ordered. The storefront says so in the announcement bar, the bag, the footer and at checkout.

## Run it

```bash
npm install
npm run dev        # http://localhost:5176
npm run build      # type-check and production build into dist/
npm run preview    # serve the build on http://localhost:4176
```

Node 20 or newer.

## What is in it

| Page | Path | Notes |
| --- | --- | --- |
| Home | `/` | Hero campaign, collection, women, men, campaign gallery, signature pieces, the Maison, atelier, newsletter |
| Boutique | `/boutique` | 19 pieces. Filters for wearer, category and colour, plus sorting, all kept in the address |
| Piece | `/piece/:id` | Gallery per colourway, size and quantity, add to bag, wishlist, details, related pieces |
| Not found | anything else | |

Storefront behaviour, all in the browser:

- **Bag**: add from a card (quick add) or a product page, change quantity, remove, running subtotal,
  count in the header. Kept in `localStorage`. Checkout opens a notice instead of taking payment.
- **Wishlist**: heart on every piece, drawer with saved pieces.
- **Search**: across names, materials, categories and colours.
- **Product page**: colour changes the photographs and the address, a size is required before adding,
  sold-out sizes are shown but disabled, a compact add bar follows on small screens.
- **Newsletter**: validates the address and the consent box, then confirms. Nothing is sent.

## Design

- **Palette**: warm ivory, deep burgundy, black, one champagne-gold thread (`src/index.css`).
- **Type**: Bodoni Moda (variable, with optical sizing, so poster sizes get hairline serifs) and
  Hanken Grotesk. Both are self-hosted through Fontsource under the SIL Open Font License.
- **The arch**: the doorway of the fictional first atelier. It is the monogram, the opening
  sequence, the page transition, image frames and the dome that carries burgundy into the Maison section.
- **Motion**: GSAP and ScrollTrigger for scroll work (hero frames cut in vertical strips, the pinned
  campaign gallery, image and line reveals), Lenis for smooth scrolling, Framer Motion for drawers,
  dialogs, filters and the page-transition curtain. Everything respects `prefers-reduced-motion`:
  the campaign becomes a swipeable rail and reveals are skipped.

## Structure

```
src/
  App.tsx                 shell: opening sequence, routes, overlays
  lib/router.tsx          History-API router with the staged page transition
  lib/reveal.ts           declarative scroll reveals (data-lines, data-fade, data-image, data-stagger)
  lib/scroll.ts           Lenis smooth scrolling, scroll lock
  context/Shop.tsx        bag, wishlist, overlays, notices
  data/products.ts        the catalogue
  data/content.tsx        editorial copy, hero frames, notices
  data/images.gen.ts      generated image index (sizes, widths, placeholder tone)
  components/             header, drawers, search, product card, controls, picture, loader, curtain
  sections/               the nine home page sections
  pages/                  Home, Boutique, Piece, NotFound
art/
  manifest.mjs            shot list: how every photograph is cropped and sized
  SHOTLIST.md             art direction, prompt templates, workflow
scripts/
  process-images.mjs      originals → optimised WebP + image index   (npm run images)
  art-retouch.py          removes stray lettering from an original
  art-fetch.sh, art-sheet.py, art-grid.py, art-proof.py   small helpers for the photo workflow
  qa-screenshots.mjs      screenshots of the running site
```

## Photography

The photographs were art-directed for this project and generated with Higgsfield Soul 2.0. They do
not show real people or real products. Each one was reviewed at full size; a few were re-shot and a
few retouched to remove invented lettering. `art/SHOTLIST.md` has the direction and the prompts.

The site serves optimised WebP files from `public/images` (about 14 MB for 76 photographs in
several widths). The 2K originals are not in the repository: they are in the Higgsfield library of
the account that generated them. To rebuild the image set, put originals in `art/raw` and run
`npm run images`. To use real photography instead, do the same with your own files: keep the names
in `art/manifest.mjs` and no code needs to change.

## Accessibility

- One `h1` per page, landmarks, a skip link, visible focus.
- Drawers, search, menu and notices trap focus, close on Escape and return focus to what opened them.
  Layers stack, so a notice over the bag closes first.
- Colours and sizes are radio groups; filters report their state; the bag and search announce changes.
- The hero slideshow can be paused and moved by hand.
- The header hides on the way down the page and returns on the way up, or as soon as it receives focus.

## Deploying

The site is a single-page app with real paths, so the host has to serve `index.html` for unknown
paths. `public/_redirects` (Netlify) and `vercel.json` (Vercel) are included. On another static
host, add the equivalent rewrite.

## Checked

Production build, in headless Chromium: 42 desktop and 16 mobile interaction checks (navigation,
filters, bag, wishlist, search, product page, newsletter, history, 404), every product page and
colourway, seven viewport sizes from 1920 px to 360 px and reduced motion, with no console errors,
no failed requests and no horizontal overflow.
