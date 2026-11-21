// Turns the photographic originals in art/raw into the optimised WebP files the site serves.
//
//   node scripts/process-images.mjs            process everything
//   node scripts/process-images.mjs hero-1 …   process only the named shots
//
// For every shot in art/manifest.mjs it trims the film border, crops to the layout's aspect
// ratio around a focus point, writes each width to public/images/<name>-<width>.webp and
// records the result in src/data/images.gen.ts (dimensions, widths, placeholder tone).
import { mkdir, readFile, writeFile, access, readdir, unlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { KINDS, SHOTS } from '../art/manifest.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const RAW = path.join(root, 'art', 'raw');
const OUT = path.join(root, 'public', 'images');
const GEN = path.join(root, 'src', 'data', 'images.gen.ts');

const only = process.argv.slice(2);
await mkdir(OUT, { recursive: true });

/**
 * Finds the film border on each side: a straight, full-length jump in tone close to the edge.
 * Works on a small copy of the image and returns the trim as a fraction of each dimension.
 */
async function detectBorder(file) {
  const W = 480;
  const { data, info } = await sharp(file).resize({ width: W }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const H = info.height;
  const px = (x, y) => {
    const i = (y * W + x) * 3;
    return [data[i], data[i + 1], data[i + 2]];
  };
  const lineMean = (index, vertical) => {
    const len = vertical ? H : W;
    const a = Math.floor(len * 0.15);
    const b = Math.ceil(len * 0.85);
    let r = 0;
    let g = 0;
    let bl = 0;
    for (let i = a; i < b; i++) {
      const p = vertical ? px(index, i) : px(i, index);
      r += p[0];
      g += p[1];
      bl += p[2];
    }
    const n = b - a;
    return [r / n, g / n, bl / n];
  };
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  const side = (vertical, fromEnd) => {
    const size = vertical ? W : H;
    const scan = Math.round(size * 0.085);
    const at = (i) => lineMean(fromEnd ? size - 1 - i : i, vertical);
    let edge = -1;
    for (let i = 0; i < scan; i++) {
      // a border edge is a jump that persists: compare the line with the one two steps further in
      if (dist(at(i), at(i + 2)) > 26) edge = i + 2;
    }
    return edge < 0 ? 0 : (edge + 1.5) / size;
  };
  return { l: side(true, false), r: side(true, true), t: side(false, false), b: side(false, true) };
}

const tone = async (pipeline) => {
  const { data } = await pipeline.clone().resize(8, 8, { fit: 'fill' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let r = 0;
  let g = 0;
  let b = 0;
  for (let i = 0; i < data.length; i += 3) {
    r += data[i];
    g += data[i + 1];
    b += data[i + 2];
  }
  const n = data.length / 3;
  return '#' + [r, g, b].map((v) => Math.round(v / n).toString(16).padStart(2, '0')).join('');
};

/** Largest box of aspect `ar` inside (w, h), placed as close to the focus point as it fits. */
function coverBox(w, h, ar, [fx, fy]) {
  let bw = w;
  let bh = Math.round(w / ar);
  if (bh > h) {
    bh = h;
    bw = Math.round(h * ar);
  }
  const left = Math.round(Math.min(Math.max(fx * w - bw / 2, 0), w - bw));
  const top = Math.round(Math.min(Math.max(fy * h - bh / 2, 0), h - bh));
  return { left, top, width: bw, height: bh };
}

let existing = {};
try {
  const text = await readFile(GEN, 'utf8');
  const start = text.indexOf('= {') + 2;
  existing = JSON.parse(text.slice(start, text.lastIndexOf('}') + 1));
} catch {
  /* first run */
}

const result = { ...existing };
const names = Object.keys(SHOTS).filter((n) => only.length === 0 || only.includes(n));

for (const name of names) {
  const shot = SHOTS[name];
  const kind = KINDS[shot.kind];
  const file = path.join(RAW, `${shot.src ?? name}.png`);
  try {
    await access(file);
  } catch {
    console.log(`·  ${name}: original missing, skipped`);
    continue;
  }
  const meta = await sharp(file).metadata();
  const auto = shot.trim === false ? { l: 0, r: 0, t: 0, b: 0 } : await detectBorder(file);
  const pad = 0.006;
  const trim = { ...auto, ...(typeof shot.trim === 'object' ? shot.trim : {}) };
  const x0 = Math.round((trim.l + pad) * meta.width);
  const y0 = Math.round((trim.t + pad) * meta.height);
  const x1 = Math.round((1 - trim.r - pad) * meta.width);
  const y1 = Math.round((1 - trim.b - pad) * meta.height);
  const inner = { left: x0, top: y0, width: x1 - x0, height: y1 - y0 };

  const outputs = [{ suffix: '', ar: shot.ar ?? kind.ar, focus: shot.focus ?? [0.5, 0.5], widths: shot.widths ?? kind.widths }];
  if (shot.mobile) outputs.push({ suffix: '-m', ar: shot.mobile.ar ?? 4 / 5, focus: shot.mobile.focus ?? shot.focus ?? [0.5, 0.5], widths: shot.mobile.widths ?? [1000, 640] });
  if (shot.zoom) {
    const z = shot.zoom;
    outputs.push({ suffix: '-zoom', box: z, widths: [840] });
  }

  for (const out of outputs) {
    let box;
    if (out.box) {
      box = {
        left: inner.left + Math.round(out.box.x * inner.width),
        top: inner.top + Math.round(out.box.y * inner.height),
        width: Math.round(out.box.w * inner.width),
        height: Math.round(out.box.h * inner.height),
      };
    } else if (shot.crop && out.suffix === '') {
      // explicit crop: { x, y, w } as fractions of the trimmed frame, height follows the aspect ratio
      const width = Math.round(shot.crop.w * inner.width);
      const height = Math.min(Math.round(width / out.ar), inner.height);
      box = {
        left: inner.left + Math.round(shot.crop.x * inner.width),
        top: inner.top + Math.min(Math.round(shot.crop.y * inner.height), inner.height - height),
        width,
        height,
      };
    } else {
      const c = coverBox(inner.width, inner.height, out.ar, out.focus);
      box = { left: inner.left + c.left, top: inner.top + c.top, width: c.width, height: c.height };
    }
    const base = sharp(file).extract(box);
    const widths = out.widths.map((w) => Math.min(w, out.box ? w : box.width)).filter((w, i, a) => a.indexOf(w) === i);
    for (const w of widths) {
      await base
        .clone()
        .resize({ width: w, kernel: 'lanczos3' })
        .webp({ quality: shot.quality ?? 80, effort: 5, smartSubsample: true })
        .toFile(path.join(OUT, `${name}${out.suffix}-${w}.webp`));
    }
    const top = Math.max(...widths);
    result[`${name}${out.suffix}`] = {
      w: top,
      h: Math.round((top * box.height) / box.width),
      widths: [...widths].sort((a, b) => a - b),
      tone: await tone(base),
    };
  }
  const t = (v) => (v * 100).toFixed(1);
  console.log(`✓  ${name.padEnd(30)} trim l${t(trim.l)} t${t(trim.t)} r${t(trim.r)} b${t(trim.b)}`);
}

const sorted = Object.fromEntries(Object.entries(result).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(
  GEN,
  `// Generated by scripts/process-images.mjs. Do not edit by hand.\nexport interface ImageInfo {\n  w: number;\n  h: number;\n  widths: number[];\n  tone: string;\n}\n\nexport const IMAGES: Record<string, ImageInfo> = ${JSON.stringify(sorted, null, 2)};\n`,
);
// A full run also clears files left behind by crops that have since changed.
if (only.length === 0) {
  const wanted = new Set(Object.entries(sorted).flatMap(([name, info]) => info.widths.map((w) => `${name}-${w}.webp`)));
  for (const file of await readdir(OUT)) {
    if (file.endsWith('.webp') && !wanted.has(file)) {
      await unlink(path.join(OUT, file));
      console.log(`–  removed stale ${file}`);
    }
  }
}
console.log(`\n${names.length} shots processed, ${Object.keys(sorted).length} images indexed.`);
