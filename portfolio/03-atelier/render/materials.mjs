/**
 * Procedural materials for the ATELIER renderer. Every surface is a function
 * of world position — no image textures — so the scenes stay tiny and
 * resolution-independent.
 */

/* ---------------- noise ---------------- */
function hash(ix, iy, iz) {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(iz, 1440662683);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function noise(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  let fx = x - ix, fy = y - iy, fz = z - iz;
  fx = fx * fx * (3 - 2 * fx);
  fy = fy * fy * (3 - 2 * fy);
  fz = fz * fz * (3 - 2 * fz);
  const a = hash(ix, iy, iz), b = hash(ix + 1, iy, iz), c = hash(ix, iy + 1, iz), d = hash(ix + 1, iy + 1, iz);
  const e = hash(ix, iy, iz + 1), f = hash(ix + 1, iy, iz + 1), g = hash(ix, iy + 1, iz + 1), h = hash(ix + 1, iy + 1, iz + 1);
  const x0 = a + (b - a) * fx, x1 = c + (d - c) * fx, x2 = e + (f - e) * fx, x3 = g + (h - g) * fx;
  const y0 = x0 + (x1 - x0) * fy, y1 = x2 + (x3 - x2) * fy;
  return y0 + (y1 - y0) * fz;
}
export function fbm(x, y, z, oct = 4) {
  let v = 0, a = 0.5, f = 1;
  for (let i = 0; i < oct; i++) {
    v += a * noise(x * f, y * f, z * f);
    f *= 2.03;
    a *= 0.5;
  }
  return v;
}
const sstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** distance to the nearest grid line, 0 on the line */
const line = (v, period, width) => {
  const f = v / period - Math.floor(v / period);
  const d = Math.min(f, 1 - f) * period;
  return 1 - sstep(0, width, d);
};

/* ---------------- constructors ---------------- */

export const flat = (color, extra = {}) => ({ type: 'diffuse', color, ...extra });
export const emit = (color, power = 1) => ({ type: 'emit', emit: color.map((c) => c * power) });
export const glass = (tint = [0.9, 0.95, 0.93], f0 = 0.07) => ({ type: 'glass', tint, f0 });
export const metal = (color, rough = 0.2) => ({ type: 'metal', color, rough });

/** Board-formed concrete: horizontal plank bands, tie holes, mottling. */
export function concrete({ tone = [0.62, 0.6, 0.57], plank = 0.19, contrast = 1, ties = true } = {}) {
  return {
    type: 'diffuse',
    albedo(x, y, z, nx, ny, nz, o) {
      let k = 0.86 + 0.26 * fbm(x * 0.7, y * 0.7, z * 0.7, 4) * contrast;
      k += (fbm(x * 9, y * 9, z * 9, 2) - 0.5) * 0.06;
      if (Math.abs(ny) < 0.5) {
        const band = Math.floor(y / plank);
        k *= 0.94 + 0.12 * hash(band, 7, 3);
        k *= 1 - 0.22 * line(y, plank, 0.006);
        // faint board grain running along the wall
        const u = Math.abs(nx) > 0.5 ? z : x;
        k *= 0.97 + 0.06 * noise(u * 1.5, y * 60, band * 3.1);
        if (ties) {
          const tu = u / 1.2 - Math.floor(u / 1.2) - 0.5;
          const tv = y / 0.76 - Math.floor(y / 0.76) - 0.5;
          const d = Math.hypot(tu * 1.2, tv * 0.76);
          k *= 1 - 0.5 * (1 - sstep(0.014, 0.022, d));
        }
      } else {
        k *= 1 - 0.12 * Math.max(line(x, 2.4, 0.006), line(z, 2.4, 0.006));
      }
      o[0] = tone[0] * k;
      o[1] = tone[1] * k;
      o[2] = tone[2] * k;
    },
  };
}

/** Smooth lime plaster / stucco. */
export function plaster(tone = [0.86, 0.82, 0.74], vary = 0.1) {
  return {
    type: 'diffuse',
    albedo(x, y, z, nx, ny, nz, o) {
      const k = 1 - vary * 0.5 + vary * fbm(x * 1.3, y * 1.3, z * 1.3, 3) + (noise(x * 40, y * 40, z * 40) - 0.5) * 0.025;
      o[0] = tone[0] * k;
      o[1] = tone[1] * k;
      o[2] = tone[2] * k;
    },
  };
}

/** Vein-cut travertine in coursed slabs. */
export function travertine({ tone = [0.8, 0.72, 0.6], slabW = 1.2, slabH = 0.6, gloss = false } = {}) {
  return {
    type: gloss ? 'glossy' : 'diffuse',
    rough: 0.12,
    f0: 0.04,
    albedo(x, y, z, nx, ny, nz, o) {
      const vert = Math.abs(ny) < 0.5;
      const u = vert ? (Math.abs(nx) > 0.5 ? z : x) : x;
      const v = vert ? y : z;
      const row = Math.floor(v / slabH);
      const col = Math.floor((u + (row % 2) * slabW * 0.5) / slabW);
      // bedding lines run along the slab
      const bed = fbm(u * 0.5 + col * 3.7, v * 14 + row * 5.1, 1.3, 4);
      let k = 0.86 + 0.22 * bed + 0.08 * (hash(col, row, 11) - 0.5);
      const pit = noise(u * 30, v * 90, 3.3);
      if (pit > 0.8) k *= 0.82;
      const joint = Math.max(line(v, slabH, 0.004), line(u + (row % 2) * slabW * 0.5, slabW, 0.004));
      k *= 1 - 0.35 * joint;
      o[0] = tone[0] * k;
      o[1] = tone[1] * (k * 0.99);
      o[2] = tone[2] * (k * 0.97);
    },
  };
}

/** Timber boards. dir: 'x' | 'y' | 'z' = grain direction. */
export function wood({ tone = [0.52, 0.36, 0.21], board = 0.14, dir = 'x', gloss = false, vary = 1 } = {}) {
  return {
    type: gloss ? 'glossy' : 'diffuse',
    rough: 0.32,
    f0: 0.03,
    albedo(x, y, z, nx, ny, nz, o) {
      // g = along the grain, a/b = across
      let g, a, b;
      if (dir === 'x') { g = x; a = Math.abs(ny) > 0.5 ? z : y; b = Math.abs(ny) > 0.5 ? y : z; }
      else if (dir === 'z') { g = z; a = Math.abs(ny) > 0.5 ? x : y; b = Math.abs(ny) > 0.5 ? y : x; }
      else { g = y; a = Math.abs(nx) > 0.5 ? z : x; b = Math.abs(nx) > 0.5 ? x : z; }
      const id = Math.floor(a / board);
      const tint = 0.84 + 0.3 * hash(id, 5, 9) * vary;
      const grain = fbm(g * 1.2 + id * 7.3, a * 55, b * 4 + id, 3);
      const ring = 0.5 + 0.5 * Math.sin((a * 180 + grain * 9) * 1.0);
      let k = tint * (0.86 + 0.2 * grain) * (0.95 + 0.07 * ring);
      k *= 1 - 0.4 * line(a, board, 0.003);
      o[0] = tone[0] * k;
      o[1] = tone[1] * k;
      o[2] = tone[2] * k;
    },
  };
}

/** Veined marble (calacatta-ish by default). */
export function marble({ tone = [0.9, 0.87, 0.82], vein = [0.55, 0.45, 0.32], scale = 1, gloss = true } = {}) {
  return {
    type: gloss ? 'glossy' : 'diffuse',
    rough: 0.04,
    f0: 0.05,
    albedo(x, y, z, nx, ny, nz, o) {
      const w = fbm(x * 0.9 * scale, y * 0.9 * scale, z * 0.9 * scale, 4);
      const v1 = Math.abs(Math.sin((x * 1.7 + y * 2.3 + z * 1.1) * scale + w * 9));
      const v2 = Math.abs(Math.sin((x * 3.1 - y * 1.3 + z * 2.7) * scale + w * 14));
      const m = Math.pow(1 - v1, 14) * 0.85 + Math.pow(1 - v2, 22) * 0.5;
      const k = 0.94 + 0.08 * w;
      const t = Math.min(1, m);
      o[0] = (tone[0] + (vein[0] - tone[0]) * t) * k;
      o[1] = (tone[1] + (vein[1] - tone[1]) * t) * k;
      o[2] = (tone[2] + (vein[2] - tone[2]) * t) * k;
    },
  };
}

/** Large-format stone or concrete paving. */
export function paving({ tone = [0.74, 0.7, 0.63], w = 1.2, d = 0.6, gloss = false, vary = 0.1 } = {}) {
  return {
    type: gloss ? 'glossy' : 'diffuse',
    rough: 0.1,
    f0: 0.04,
    albedo(x, y, z, nx, ny, nz, o) {
      const row = Math.floor(z / d);
      const col = Math.floor((x + (row % 2) * w * 0.5) / w);
      let k = 1 - vary * 0.5 + vary * hash(col, row, 3) + 0.1 * (fbm(x * 2, y, z * 2, 3) - 0.5);
      k *= 1 - 0.3 * Math.max(line(z, d, 0.005), line(x + (row % 2) * w * 0.5, w, 0.005));
      o[0] = tone[0] * k;
      o[1] = tone[1] * k;
      o[2] = tone[2] * k;
    },
  };
}

export function gravel(tone = [0.72, 0.69, 0.63]) {
  return {
    type: 'diffuse',
    albedo(x, y, z, nx, ny, nz, o) {
      const k = 0.7 + 0.5 * noise(x * 45, 1.7, z * 45) * noise(x * 19 + 3, 9.2, z * 19) + 0.12 * fbm(x * 0.4, 0, z * 0.4, 2);
      o[0] = tone[0] * k;
      o[1] = tone[1] * k;
      o[2] = tone[2] * k;
    },
  };
}

export function grass(tone = [0.3, 0.38, 0.17]) {
  return {
    type: 'diffuse',
    albedo(x, y, z, nx, ny, nz, o) {
      const k = 0.7 + 0.45 * fbm(x * 0.5, 0.3, z * 0.5, 3) + (noise(x * 60, 0, z * 60) - 0.5) * 0.25;
      o[0] = tone[0] * k;
      o[1] = tone[1] * k;
      o[2] = tone[2] * (0.8 + 0.4 * noise(x * 0.3, 4, z * 0.3));
    },
  };
}

/** Foliage: mottled leaves on a blobby canopy. */
export function foliage(tone = [0.28, 0.34, 0.2], vary = 0.5) {
  return {
    type: 'diffuse',
    albedo(x, y, z, nx, ny, nz, o) {
      const k = 1 - vary * 0.5 + vary * noise(x * 9, y * 9, z * 9) * (0.6 + 0.8 * noise(x * 31, y * 31, z * 31));
      o[0] = tone[0] * k;
      o[1] = tone[1] * k;
      o[2] = tone[2] * k;
    },
    bump(x, y, z, n) {
      const e = 0.5;
      n[0] += (noise(x * 14, y * 14, z * 14) - 0.5) * e;
      n[1] += (noise(x * 14 + 5, y * 14, z * 14) - 0.5) * e;
      n[2] += (noise(x * 14, y * 14 + 5, z * 14) - 0.5) * e;
      const l = 1 / Math.hypot(n[0], n[1], n[2]);
      n[0] *= l;
      n[1] *= l;
      n[2] *= l;
    },
  };
}

/** Still water with gentle ripples. */
export function water({ body = [0.03, 0.17, 0.17], ripple = 0.035, scale = 1.6 } = {}) {
  return {
    type: 'water',
    f0: 0.03,
    rough: 0,
    color: body,
    bump(x, y, z, n) {
      if (n[1] < 0.5) return;
      const a = fbm(x * scale, 1.1, z * scale * 1.7, 3);
      const b = fbm(x * scale + 7.7, 4.2, z * scale * 1.7 + 3.1, 3);
      n[0] += (a - 0.5) * ripple * 4;
      n[2] += (b - 0.5) * ripple * 4;
      const l = 1 / Math.hypot(n[0], n[1], n[2]);
      n[0] *= l;
      n[1] *= l;
      n[2] *= l;
    },
  };
}

/** Woven upholstery: bouclé, linen, velvet. */
export function fabric(tone = [0.82, 0.78, 0.7], weave = 0.12) {
  return {
    type: 'diffuse',
    albedo(x, y, z, nx, ny, nz, o) {
      const k = 1 - weave * 0.5 + weave * noise(x * 160, y * 160, z * 160) + 0.06 * (fbm(x * 3, y * 3, z * 3, 2) - 0.5);
      o[0] = tone[0] * k;
      o[1] = tone[1] * k;
      o[2] = tone[2] * k;
    },
  };
}

/** Polished or honed floor finish over a flat colour. */
export const polished = (color, rough = 0.08, f0 = 0.04) => ({ type: 'glossy', color, rough, f0 });

/** Terracotta / clay tile courses. */
export function terracotta(tone = [0.66, 0.38, 0.25]) {
  return {
    type: 'diffuse',
    albedo(x, y, z, nx, ny, nz, o) {
      const row = Math.floor(z / 0.3);
      const col = Math.floor((x + (row % 2) * 0.15) / 0.3);
      let k = 0.8 + 0.35 * hash(col, row, 2) + 0.1 * (noise(x * 12, y * 12, z * 12) - 0.5);
      k *= 1 - 0.3 * Math.max(line(z, 0.3, 0.006), line(x + (row % 2) * 0.15, 0.3, 0.006));
      o[0] = tone[0] * k;
      o[1] = tone[1] * k;
      o[2] = tone[2] * k;
    },
  };
}

/** Dark brick in running bond. */
export function brick(tone = [0.2, 0.17, 0.15]) {
  return {
    type: 'diffuse',
    albedo(x, y, z, nx, ny, nz, o) {
      const u = Math.abs(nx) > 0.5 ? z : x;
      const row = Math.floor(y / 0.075);
      const col = Math.floor((u + (row % 2) * 0.115) / 0.23);
      let k = 0.75 + 0.5 * hash(col, row, 4) + 0.12 * (noise(u * 30, y * 30, 1) - 0.5);
      const joint = Math.max(line(y, 0.075, 0.005), line(u + (row % 2) * 0.115, 0.23, 0.005));
      const j = joint;
      o[0] = tone[0] * k * (1 - j) + 0.32 * j;
      o[1] = tone[1] * k * (1 - j) + 0.3 * j;
      o[2] = tone[2] * k * (1 - j) + 0.28 * j;
    },
  };
}

/** Sea: darker, larger swell than pool water. */
export const sea = () => water({ body: [0.03, 0.11, 0.15], ripple: 0.018, scale: 0.8 });
