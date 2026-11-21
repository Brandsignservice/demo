/**
 * Scene kit: sky presets, a lazily-registered material palette and the
 * recurring building blocks (glazing, pools, trees, furniture).
 */
import * as mt from './materials.mjs';
import { norm } from './tracer.mjs';

export const SKIES = {
  golden: { zenith: [0.28, 0.46, 0.86], horizon: [1.75, 1.25, 0.82], ground: [0.5, 0.4, 0.3], sunColor: [5.6, 3.6, 1.9], sunSize: 0.03, glow: [1.6, 0.9, 0.4], glowPow: 8, glowAmt: 1.2, horizonPow: 0.5 },
  noon: { zenith: [0.26, 0.5, 1.05], horizon: [0.95, 1.05, 1.18], ground: [0.45, 0.42, 0.38], sunColor: [5.4, 5.0, 4.4], sunSize: 0.02, glow: [1, 0.95, 0.85], glowPow: 40, glowAmt: 0.3, horizonPow: 0.42 },
  morning: { zenith: [0.4, 0.62, 1.05], horizon: [1.35, 1.2, 1.0], ground: [0.45, 0.42, 0.36], sunColor: [4.6, 3.9, 3.0], sunSize: 0.035, glow: [1.1, 0.9, 0.6], glowPow: 14, glowAmt: 0.5, horizonPow: 0.45 },
  dusk: { zenith: [0.13, 0.2, 0.42], horizon: [1.0, 0.56, 0.38], ground: [0.14, 0.12, 0.12], sunColor: [0, 0, 0], sunSize: 0.03, glow: [1.4, 0.55, 0.25], glowPow: 5, glowAmt: 0.6, horizonPow: 0.55 },
  overcast: { zenith: [1.25, 1.27, 1.3], horizon: [1.0, 1.02, 1.06], ground: [0.4, 0.4, 0.4], sunColor: [0.9, 0.86, 0.8], sunSize: 0.25, glow: [1, 1, 1], glowPow: 2, glowAmt: 0.2, horizonPow: 0.6 },
};

export function setSky(S, preset, sunDir, tweak = {}) {
  S.sky = { ...SKIES[preset], sunDir: norm(sunDir), ...tweak };
}

/** Lazily registered materials: `M.concrete`, `M.oak` … each resolves to a material id. */
export function palette(S) {
  const defs = {
    concrete: () => mt.concrete(),
    concreteWarm: () => mt.concrete({ tone: [0.66, 0.62, 0.56] }),
    concreteDark: () => mt.concrete({ tone: [0.4, 0.39, 0.38], contrast: 1.2 }),
    concreteSmooth: () => mt.concrete({ tone: [0.6, 0.58, 0.55], plank: 9, ties: false }),
    plaster: () => mt.plaster(),
    plasterWhite: () => mt.plaster([0.9, 0.88, 0.84], 0.06),
    plasterWarm: () => mt.plaster([0.8, 0.72, 0.6], 0.12),
    plasterClay: () => mt.plaster([0.7, 0.55, 0.42], 0.14),
    ceiling: () => mt.plaster([0.88, 0.85, 0.8], 0.04),
    travertine: () => mt.travertine(),
    travertineFloor: () => mt.travertine({ slabW: 1.2, slabH: 1.2, gloss: true }),
    limestone: () => mt.paving({ tone: [0.78, 0.74, 0.66], w: 1.6, d: 0.8 }),
    pavingGrey: () => mt.paving({ tone: [0.6, 0.59, 0.56], w: 1.2, d: 1.2, vary: 0.08 }),
    oak: () => mt.wood({ tone: [0.6, 0.44, 0.27] }),
    oakFloor: () => mt.wood({ tone: [0.56, 0.4, 0.25], board: 0.18, dir: 'z', gloss: true }),
    oakFloorX: () => mt.wood({ tone: [0.56, 0.4, 0.25], board: 0.18, dir: 'x', gloss: true }),
    oakV: () => mt.wood({ tone: [0.58, 0.42, 0.26], board: 0.11, dir: 'y' }),
    walnut: () => mt.wood({ tone: [0.3, 0.2, 0.13], board: 0.16 }),
    walnutV: () => mt.wood({ tone: [0.3, 0.2, 0.13], board: 0.12, dir: 'y' }),
    cedar: () => mt.wood({ tone: [0.5, 0.33, 0.2], board: 0.09, dir: 'y', vary: 1.3 }),
    charred: () => mt.wood({ tone: [0.07, 0.065, 0.06], board: 0.12, dir: 'y', vary: 0.8 }),
    marble: () => mt.marble(),
    marbleGreen: () => mt.marble({ tone: [0.2, 0.27, 0.22], vein: [0.75, 0.78, 0.7], scale: 1.4 }),
    terracotta: () => mt.terracotta(),
    brick: () => mt.brick(),
    gravel: () => mt.gravel(),
    sand: () => mt.gravel([0.8, 0.72, 0.58]),
    grass: () => mt.grass([0.24, 0.3, 0.15]),
    grassDry: () => mt.grass([0.36, 0.36, 0.2]),
    olive: () => mt.foliage([0.34, 0.39, 0.27], 0.6),
    foliage: () => mt.foliage([0.15, 0.22, 0.1], 0.6),
    cypress: () => mt.foliage([0.15, 0.22, 0.12], 0.5),
    bark: () => mt.flat([0.22, 0.17, 0.13]),
    water: () => mt.water(),
    sea: () => mt.sea(),
    poolTile: () => mt.flat([0.1, 0.36, 0.36]),
    glass: () => mt.glass(),
    glassClear: () => mt.glass([0.96, 0.98, 0.97], 0.05),
    steel: () => mt.flat([0.035, 0.035, 0.04]),
    bronze: () => mt.metal([0.66, 0.48, 0.27], 0.22),
    brass: () => mt.metal([0.8, 0.62, 0.32], 0.12),
    chrome: () => mt.metal([0.8, 0.8, 0.82], 0.05),
    boucle: () => mt.fabric([0.84, 0.8, 0.72], 0.16),
    linen: () => mt.fabric([0.74, 0.69, 0.6], 0.1),
    oliveVelvet: () => mt.fabric([0.36, 0.36, 0.22], 0.08),
    leather: () => mt.flat([0.42, 0.22, 0.11]),
    charcoal: () => mt.fabric([0.13, 0.13, 0.13], 0.1),
    white: () => mt.flat([0.86, 0.85, 0.82]),
    black: () => mt.flat([0.03, 0.03, 0.03]),
    paper: () => mt.flat([0.78, 0.74, 0.66]),
    ceramic: () => mt.polished([0.78, 0.72, 0.62], 0.2),
    darkStone: () => mt.polished([0.09, 0.09, 0.09], 0.1, 0.05),
    warm: () => mt.emit([1, 0.7, 0.4], 9),
    warmSoft: () => mt.emit([1, 0.74, 0.46], 3),
    warmBright: () => mt.emit([1, 0.68, 0.36], 28),
    daylight: () => mt.emit([1, 0.97, 0.92], 6),
  };
  const cache = {};
  return new Proxy(
    {},
    {
      get(_, key) {
        if (!(key in cache)) {
          if (!defs[key]) throw new Error(`unknown material: ${String(key)}`);
          cache[key] = S.mat(defs[key]());
        }
        return cache[key];
      },
    },
  );
}

/** Deterministic pseudo-random generator for scene dressing. */
export function rng(seed = 1) {
  let s = seed * 2654435761;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

/** Ground slab reaching the horizon, with an optional rectangular cut-out (pool, courtyard). */
export function ground(S, mat, hole, y = 0, extent = 400) {
  const e = extent;
  if (!hole) {
    S.box([-e, y - 2, -e], [e, y, e], mat);
    return;
  }
  const [x0, z0, x1, z1] = hole;
  S.box([-e, y - 2, -e], [e, y, z0], mat);
  S.box([-e, y - 2, z1], [e, y, e], mat);
  S.box([-e, y - 2, z0], [x0, y, z1], mat);
  S.box([x1, y - 2, z0], [e, y, z1], mat);
}

/** Pool basin + water. `level` is the water surface relative to the deck. */
export function pool(S, M, [x0, z0, x1, z1], { deck = 0, level = -0.07, depth = 1.4, water = 'water', tile = 'poolTile' } = {}) {
  const t = 0.25;
  S.box([x0 - t, deck - depth - 0.3, z0 - t], [x1 + t, deck - depth, z1 + t], M[tile]);
  S.box([x0 - t, deck - depth, z0 - t], [x0, deck, z1 + t], M[tile]);
  S.box([x1, deck - depth, z0 - t], [x1 + t, deck, z1 + t], M[tile]);
  S.box([x0, deck - depth, z0 - t], [x1, deck, z0], M[tile]);
  S.box([x0, deck - depth, z1], [x1, deck, z1 + t], M[tile]);
  S.box([x0, deck - depth, z0], [x1, deck + level, z1], M[water]);
}

/**
 * Floor-to-ceiling glazing in the XY plane at depth z (or the ZY plane when axis = 'z').
 * Thin steel frame with `bays` equal divisions.
 */
export function glazing(S, M, { a0, a1, y0, y1, at, axis = 'x', bays = 4, frame = 0.05, depth = 0.08, mat = 'glass', frameMat = 'steel', transom }) {
  const put = (u0, v0, u1, v1, d0, d1, m) => {
    if (axis === 'x') S.box([u0, v0, d0], [u1, v1, d1], m);
    else S.box([d0, v0, u0], [d1, v1, u1], m);
  };
  put(a0, y0, a1, y1, at - 0.012, at + 0.012, M[mat]);
  const d0 = at - depth / 2;
  const d1 = at + depth / 2;
  put(a0, y0, a1, y0 + frame, d0, d1, M[frameMat]);
  put(a0, y1 - frame, a1, y1, d0, d1, M[frameMat]);
  for (let i = 0; i <= bays; i++) {
    const u = a0 + ((a1 - a0) * i) / bays;
    put(u - frame / 2, y0, u + frame / 2, y1, d0, d1, M[frameMat]);
  }
  if (transom) put(a0, transom - frame / 2, a1, transom + frame / 2, d0, d1, M[frameMat]);
}

/** Vertical fins / slats along X (axis 'x') or Z. */
export function fins(S, mat, { a0, a1, y0, y1, at, axis = 'x', pitch = 0.16, width = 0.045, depth = 0.12 }) {
  const n = Math.floor((a1 - a0) / pitch);
  for (let i = 0; i <= n; i++) {
    const u = a0 + i * pitch;
    if (axis === 'x') S.box([u, y0, at - depth / 2], [u + width, y1, at + depth / 2], mat);
    else S.box([at - depth / 2, y0, u], [at + depth / 2, y1, u + width], mat);
  }
}

/** Olive tree: twisted trunk and a loose silver-green canopy of many small leaf masses. */
export function olive(S, M, x, z, h = 4, seed = 1, base = 0) {
  const r = rng(seed);
  S.cyl([x, base, z], 0.13, h * 0.42, M.bark);
  S.cyl([x + 0.08, base + h * 0.3, z - 0.05], 0.09, h * 0.28, M.bark);
  const lobes = [];
  for (let i = 0; i < 6; i++) {
    const a = r() * Math.PI * 2;
    const d = r() * h * 0.2;
    lobes.push([x + Math.cos(a) * d, base + h * (0.62 + r() * 0.2), z + Math.sin(a) * d, h * (0.14 + r() * 0.08)]);
  }
  for (const [lx, ly, lz, lr] of lobes) {
    S.ell([lx, ly, lz], [lr * 1.1, lr * 0.8, lr * 1.1], M.olive);
    for (let i = 0; i < 16; i++) {
      // scatter small clumps over the surface of each lobe for a ragged silhouette
      const u = r() * 2 - 1;
      const a = r() * Math.PI * 2;
      const q = Math.sqrt(1 - u * u);
      const k = h * (0.035 + r() * 0.045);
      S.ell([lx + Math.cos(a) * q * lr * 1.12, ly + u * lr * 0.82, lz + Math.sin(a) * q * lr * 1.12], [k * 1.3, k, k * 1.3], M.olive);
    }
  }
}

/** Italian cypress: a tall, tight flame. */
export function cypress(S, M, x, z, h = 7, base = 0) {
  S.cyl([x, base, z], 0.1, h * 0.12, M.bark);
  S.ell([x, base + h * 0.54, z], [h * 0.085, h * 0.48, h * 0.085], M.cypress);
  S.ell([x + 0.05, base + h * 0.34, z - 0.04], [h * 0.105, h * 0.3, h * 0.105], M.cypress);
}

/** Round broadleaf tree. */
export function tree(S, M, x, z, h = 6, seed = 1, base = 0, mat = 'foliage') {
  const r = rng(seed);
  S.cyl([x, base, z], h * 0.03, h * 0.45, M.bark);
  for (let i = 0; i < 7; i++) {
    const a = r() * Math.PI * 2;
    const d = r() * h * 0.2;
    const rr = h * (0.16 + r() * 0.09);
    const cx = x + Math.cos(a) * d;
    const cy = base + h * (0.6 + r() * 0.24);
    const cz = z + Math.sin(a) * d;
    S.ell([cx, cy, cz], [rr, rr * 0.85, rr], M[mat]);
    for (let j = 0; j < 14; j++) {
      const u = r() * 2 - 1;
      const b = r() * Math.PI * 2;
      const q = Math.sqrt(1 - u * u);
      const k = h * (0.03 + r() * 0.04);
      S.ell([cx + Math.cos(b) * q * rr, cy + u * rr * 0.85, cz + Math.sin(b) * q * rr], k, M[mat]);
    }
  }
}

export function shrub(S, M, x, z, r = 0.5, base = 0, mat = 'foliage') {
  S.ell([x, base + r * 0.7, z], [r, r * 0.75, r], M[mat]);
}

/** Low modular sofa built from blocks. Faces +Z before yaw. */
export function sofa(S, M, cx, cz, { w = 2.6, d = 0.95, yaw = 0, base = 0, mat = 'boucle', arms = true } = {}) {
  const put = (ox, oy, oz, sx, sy, sz, m) => {
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    S.rbox([cx + ox * c - oz * s, base + oy, cz + ox * s + oz * c], [sx, sy, sz], yaw, m);
  };
  put(0, 0.2, 0, w, 0.22, d, M[mat]); // plinth
  const seats = Math.max(1, Math.round(w / 0.9));
  for (let i = 0; i < seats; i++) {
    const sw = (w - 0.06) / seats;
    put(-w / 2 + 0.03 + sw * (i + 0.5), 0.4, 0.06, sw - 0.03, 0.2, d - 0.2, M[mat]);
    put(-w / 2 + 0.03 + sw * (i + 0.5), 0.62, -d / 2 + 0.16, sw - 0.03, 0.42, 0.22, M[mat]);
  }
  if (arms) {
    put(-w / 2 + 0.1, 0.48, 0, 0.2, 0.34, d, M[mat]);
    put(w / 2 - 0.1, 0.48, 0, 0.2, 0.34, d, M[mat]);
  }
}

/** Simple lounge chair: seat, back and sled base. */
export function lounge(S, M, cx, cz, { yaw = 0, base = 0, mat = 'leather', frame = 'steel' } = {}) {
  const put = (ox, oy, oz, sx, sy, sz, m) => {
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    S.rbox([cx + ox * c - oz * s, base + oy, cz + ox * s + oz * c], [sx, sy, sz], yaw, m);
  };
  put(0, 0.36, 0.02, 0.68, 0.1, 0.66, M[mat]);
  put(0, 0.62, -0.3, 0.68, 0.5, 0.1, M[mat]);
  put(-0.33, 0.17, 0, 0.03, 0.34, 0.6, M[frame]);
  put(0.33, 0.17, 0, 0.03, 0.34, 0.6, M[frame]);
}

/** Pendant: thin cord and a glowing globe. */
export function pendant(S, M, x, y, z, { r = 0.13, drop = 1.2, glow = 'warmBright', shade } = {}) {
  S.cyl([x, y, z], 0.006, drop, M.steel);
  if (shade) S.ell([x, y + 0.02, z], [r * 1.5, r * 0.5, r * 1.5], M[shade]);
  S.ell([x, y - r * 0.7, z], r, M[glow]);
}

/** A run of steps rising along +Z or -Z from (x0..x1). */
export function steps(S, mat, { x0, x1, z, y, n = 3, rise = 0.15, run = 0.34, dir = 1 }) {
  for (let i = 0; i < n; i++) {
    S.box([x0, y - rise * (i + 1), z + dir * run * i], [x1, y - rise * i, z + dir * run * (i + 1)], mat);
  }
}

/**
 * A wall slab with rectangular openings.
 * axis 'x': the wall runs along X at depth `at` (thickness t toward −Z from `at`).
 * axis 'z': runs along Z at x = `at`. openings: [[a0, y0, a1, y1], …] in wall coordinates.
 */
export function wall(S, mat, { axis = 'x', at, t = 0.3, a0, a1, y0, y1, openings = [] }) {
  const put = (u0, v0, u1, v1) => {
    if (u1 - u0 < 1e-4 || v1 - v0 < 1e-4) return;
    if (axis === 'x') S.box([u0, v0, at - t], [u1, v1, at], mat);
    else S.box([at - t, v0, u0], [at, v1, u1], mat);
  };
  const sorted = [...openings].sort((p, q) => p[0] - q[0]);
  let cursor = a0;
  for (const [u0, v0, u1, v1] of sorted) {
    put(cursor, y0, u0, y1); // pier
    put(u0, y0, u1, v0); // sill
    put(u0, v1, u1, y1); // lintel
    cursor = u1;
  }
  put(cursor, y0, a1, y1);
}

/**
 * Wall slab described as columns, for facades with stacked openings.
 * cols: [[a0, a1, [[y0, y1], …voids]], …] — gaps between columns are solid.
 */
export function wallCols(S, mat, { axis = 'x', at, t = 0.3, a0, a1, y0, y1, cols = [] }) {
  const put = (u0, v0, u1, v1) => {
    if (u1 - u0 < 1e-4 || v1 - v0 < 1e-4) return;
    if (axis === 'x') S.box([u0, v0, at - t], [u1, v1, at], mat);
    else S.box([at - t, v0, u0], [at, v1, u1], mat);
  };
  let cursor = a0;
  for (const [u0, u1, voids] of [...cols].sort((p, q) => p[0] - q[0])) {
    put(cursor, y0, u0, y1);
    let v = y0;
    for (const [v0, v1] of [...voids].sort((p, q) => p[0] - q[0])) {
      put(u0, v, u1, v0);
      v = v1;
    }
    put(u0, v, u1, y1);
    cursor = u1;
  }
  put(cursor, y0, a1, y1);
}
