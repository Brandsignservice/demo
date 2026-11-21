/**
 * ATELIER render farm (well — four cores).
 *
 *   node render/render.mjs <scene> [--w 1600] [--h 1000] [--spp 100] [--out file.png] [--small 800]
 *   node render/render.mjs --all            renders every job listed in render/jobs.mjs
 *
 * Scenes live in render/scenes/*.mjs and export `default function (scene, { W, H })`.
 */
import { Worker } from 'node:worker_threads';
import os from 'node:os';
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';
import { Scene } from './tracer.mjs';
import { denoise } from './denoise.mjs';

const OUT = new URL('../public/images/', import.meta.url).pathname;

function tonemap(hdr, W, H, exposure, grade = {}) {
  const out = Buffer.alloc(W * H * 3);
  const { contrast = 1.06, warmth = 0, saturation = 1, vignette = 0.16, lift = 0.012 } = grade;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 3;
      const u = (x / W - 0.5) * 2;
      const v = (y / H - 0.5) * 2;
      const vig = 1 - vignette * Math.pow(Math.min(1, (u * u + v * v) / 2), 1.5);
      let r = hdr[i] * exposure * vig * (1 + warmth);
      let g = hdr[i + 1] * exposure * vig;
      let b = hdr[i + 2] * exposure * vig * (1 - warmth);
      // filmic shoulder (Hable-like, gentle) per channel
      const f = (c) => {
        c = Math.max(0, c);
        const m = (c * (2.3 * c + 0.04)) / (c * (2.1 * c + 0.62) + 0.16);
        return Math.min(1, m);
      };
      r = f(r);
      g = f(g);
      b = f(b);
      const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      r = l + (r - l) * saturation;
      g = l + (g - l) * saturation;
      b = l + (b - l) * saturation;
      const c2 = (c) => {
        c = (c - 0.5) * contrast + 0.5 + lift;
        c = Math.min(1, Math.max(0, c));
        return Math.pow(c, 1 / 2.2);
      };
      // ordered-ish grain keeps gradients from banding
      const n = ((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1) * 0.008;
      out[i] = Math.round(Math.min(1, Math.max(0, c2(r) + n)) * 255);
      out[i + 1] = Math.round(Math.min(1, Math.max(0, c2(g) + n)) * 255);
      out[i + 2] = Math.round(Math.min(1, Math.max(0, c2(b) + n)) * 255);
    }
  }
  return out;
}

export async function renderJob({ scene: sceneName, name = sceneName, w = 1600, h = 1000, spp = 100, out, small, quiet }) {
  const mod = await import(`./scenes/${sceneName}.mjs`);
  const probe = new Scene();
  mod.default(probe, { W: w, H: h });
  const t0 = Date.now();
  const threads = Math.max(1, Math.min(os.cpus().length, 8));
  const color = new Float32Array(w * h * 3);
  const albedo = new Float32Array(w * h * 3);
  const normal = new Float32Array(w * h * 3);
  const depth = new Float32Array(w * h);
  const BAND = 6;
  let next = 0;
  let done = 0;

  await new Promise((resolve, reject) => {
    for (let i = 0; i < threads; i++) {
      const wk = new Worker(new URL('./worker.mjs', import.meta.url), { workerData: { sceneName, W: w, H: h, spp } });
      const give = () => {
        if (next >= h) {
          wk.terminate();
          return;
        }
        const y0 = next;
        const y1 = Math.min(h, next + BAND);
        next = y1;
        wk.postMessage({ y0, y1 });
      };
      wk.on('message', (m) => {
        if (!m.ready) {
          color.set(m.color, m.y0 * w * 3);
          albedo.set(m.albedo, m.y0 * w * 3);
          normal.set(m.normal, m.y0 * w * 3);
          depth.set(m.depth, m.y0 * w);
          done += m.y1 - m.y0;
          if (done >= h) resolve();
        }
        give();
      });
      wk.on('error', reject);
    }
  });

  const clean = probe.denoise === false ? color : denoise({ color, albedo, normal, depth }, w, h, probe.denoise ?? {});
  const rgb = tonemap(clean, w, h, probe.exposure, probe.grade);
  const img = sharp(rgb, { raw: { width: w, height: h, channels: 3 } });
  if (out) {
    await img.png().toFile(out);
  } else {
    await mkdir(OUT, { recursive: true });
    await img.clone().webp({ quality: 86, effort: 6 }).toFile(`${OUT}${name}.webp`);
    if (small) await img.clone().resize({ width: small }).webp({ quality: 80, effort: 6 }).toFile(`${OUT}${name}-${small}.webp`);
  }
  if (!quiet) console.log(`✓ ${name}  ${w}×${h} @ ${spp} spp  ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const flag = (k, d) => {
    const i = args.indexOf(`--${k}`);
    return i >= 0 ? args[i + 1] : d;
  };
  if (args.includes('--all') || args.includes('--missing')) {
    const { JOBS } = await import('./jobs.mjs');
    const { existsSync } = await import('node:fs');
    const only = args.filter((a) => !a.startsWith('--'));
    for (const job of JOBS) {
      if (only.length && !only.includes(job.name ?? job.scene)) continue;
      if (args.includes('--missing') && existsSync(`${OUT}${job.name ?? job.scene}.webp`)) continue;
      await renderJob(job);
    }
  } else {
    await renderJob({
      scene: args[0],
      w: Number(flag('w', 800)),
      h: Number(flag('h', 500)),
      spp: Number(flag('spp', 25)),
      out: flag('out', undefined),
      small: flag('small', undefined) ? Number(flag('small')) : undefined,
    });
  }
}
