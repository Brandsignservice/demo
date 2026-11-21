# Art direction and shot list

Every photograph on the site was generated for this project with Higgsfield Soul 2.0 (2K),
then reviewed, retouched where needed and optimised. This file records the direction so
the set can be extended or re-shot consistently.

## The world

| Set | Description | Used for |
| --- | --- | --- |
| Burgundy cyclorama | Seamless deep burgundy backdrop and floor, soft key light from the left | Hero frame 1, studio editorials |
| Ivory wall, burgundy carpet | Plain warm ivory plaster wall, deep burgundy carpet, even daylight from the left | Every product photograph |
| The salon | Parisian hôtel particulier: ivory boiserie, tall windows, herringbone parquet, overcast daylight | Hero frame 2, campaign, women |
| The walnut room | Dark walnut and gilt panelling at night, chandelier, black marble floor | Hero frame 3 |
| The atelier | Workbenches, cloth room, dress forms, north window light | Craftsmanship chapters |

Palette in every frame: deep burgundy, warm ivory, black, champagne gold.
Look: medium format, 80 mm, fine grain, muted colour, generous negative space.

## Prompt templates

Ready-to-wear (3:4):

> Fashion photograph in a daylight studio. Full-length front view of **{model}**, wearing **{garment}**.
> She stands on a deep burgundy carpet in front of a plain warm ivory plaster wall, arms relaxed, calm
> expression, soft even daylight from the left, soft shadow on the wall. Straight-on camera at waist
> height, her whole figure from head to shoes in frame with space above her head and below her feet,
> centred. Shot on a medium format camera with an 80mm lens, natural muted colour, fine grain, sharp detail.

Leather goods, shoes and accessories (3:4):

> Still-life product photograph in a daylight studio. **{object, material, hardware}**. The surfaces are
> completely plain, with no lettering or logo. It stands on a round warm ivory plaster plinth in front of
> a plain warm ivory plaster wall, with a deep burgundy carpet below. Soft daylight from the left, gentle
> shadow on the wall. The **{object}** is centred and fills about half the height of the frame. Shot on a
> medium format camera with a 100mm lens, natural muted colour, fine grain, sharp detail.

Campaign (16:9, or 9:16 for the portrait hero frames):

> High-fashion campaign photograph. **{subject and wardrobe}** in **{set}**, **{light}**. **{composition:
> where the figure stands and where the frame is left empty for type}**. Shot on a medium format camera
> with an 80mm lens, natural muted colour in **{palette}**, fine grain, quiet and timeless.

## What to avoid

- The words "lookbook", "full-bleed", "printed" or "page" in a prompt: the model answers with a
  photograph of a magazine page, complete with gutter and caption.
- Shoes seen from above: insoles come back with invented lettering. Ask for an exact side profile.
- "No logo" on its own is not enough for bags. Say the leather is completely plain, with no embossing,
  stamp or lettering, then check the result at full size.

## After generating

1. Save the original as `art/raw/<name>.png` (or `scripts/art-fetch.sh <name> <url>`).
2. Add the shot to `art/manifest.mjs`.
3. Remove stray lettering if any: `scripts/art-retouch.py <name> box:x0,y0,x1,y1`.
4. `npm run images`, then check the result: `scripts/art-proof.py out.jpg 400 <name> …`.
