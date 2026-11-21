// dev helper: quick previews →  node render/contact.mjs out.png scene[:w:h] ...
import sharp from 'sharp';
import { renderJob } from './render.mjs';
import { tmpdir } from 'node:os';
const [out, ...specs] = process.argv.slice(2);
const tiles = [];
for (const spec of specs) {
  const [scene, w = '480', h = '320'] = spec.split(':');
  const f = `${tmpdir()}/atelier-${scene}.png`;
  await renderJob({ scene, w: +w, h: +h, spp: Number(process.env.SPP ?? 9), out: f, quiet: true });
  tiles.push({ f, w: +w, h: +h });
}
const COLS = 3, TW = 480, TH = 400;
const rows = Math.ceil(tiles.length / COLS);
const comps = await Promise.all(tiles.map(async (t, i) => ({ input: await sharp(t.f).resize(TW, TH, { fit: 'contain', background: '#222' }).toBuffer(), left: (i % COLS) * TW, top: Math.floor(i / COLS) * TH })));
await sharp({ create: { width: TW * COLS, height: TH * rows, channels: 3, background: '#222' } }).composite(comps).png().toFile(out);
console.log('saved', out);
