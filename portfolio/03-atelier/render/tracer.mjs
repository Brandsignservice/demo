/**
 * ATELIER — a small architectural path tracer.
 *
 * Purpose-built for the kind of images an architecture studio publishes:
 * orthogonal volumes, soft sun, bounced daylight, glass and water. Scenes are
 * described with boxes, rotated boxes, ellipsoids and cylinders; light is a
 * sun (with soft shadows) plus an analytic sky; everything else is unbiased
 * path tracing with next-event estimation for the sun.
 */

const EPS = 1e-4;
const BOX = 0;
const RBOX = 1;
const ELL = 2;
const CYL = 3;

export class Scene {
  constructor() {
    this.prims = [];
    this.mats = [];
    this.sky = {
      zenith: [0.25, 0.45, 0.85],
      horizon: [0.9, 0.9, 0.95],
      ground: [0.3, 0.28, 0.25],
      sunDir: norm([0.4, 0.6, 0.3]),
      sunColor: [4, 3.6, 3],
      sunSize: 0.02,
      glow: [1, 0.8, 0.5],
      glowPow: 24,
      glowAmt: 0.4,
      horizonPow: 0.45,
    };
    this.cam = { pos: [0, 1.6, 8], target: [0, 1.4, 0], fov: 40, keepVertical: true };
    this.exposure = 1;
    this.maxDepth = 6;
    this.clamp = 12;
  }
  mat(m) {
    this.mats.push(m);
    return this.mats.length - 1;
  }
  /** axis-aligned box from two corners */
  box(a, b, mat) {
    const mn = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2])];
    const mx = [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2])];
    this.prims.push({ type: BOX, d: [...mn, ...mx], mat, bounds: [...mn, ...mx] });
  }
  /** box rotated about Y: centre, full size, yaw (radians) */
  rbox(c, size, yaw, mat) {
    const h = [size[0] / 2, size[1] / 2, size[2] / 2];
    const cs = Math.cos(yaw);
    const sn = Math.sin(yaw);
    const ex = Math.abs(h[0] * cs) + Math.abs(h[2] * sn);
    const ez = Math.abs(h[0] * sn) + Math.abs(h[2] * cs);
    this.prims.push({
      type: RBOX,
      d: [c[0], c[1], c[2], h[0], h[1], h[2], cs, sn],
      mat,
      bounds: [c[0] - ex, c[1] - h[1], c[2] - ez, c[0] + ex, c[1] + h[1], c[2] + ez],
    });
  }
  /** ellipsoid: centre + radii (number or [rx, ry, rz]) */
  ell(c, r, mat) {
    const rr = typeof r === 'number' ? [r, r, r] : r;
    this.prims.push({
      type: ELL,
      d: [c[0], c[1], c[2], rr[0], rr[1], rr[2]],
      mat,
      bounds: [c[0] - rr[0], c[1] - rr[1], c[2] - rr[2], c[0] + rr[0], c[1] + rr[1], c[2] + rr[2]],
    });
  }
  /** vertical capped cylinder: base centre, radius, height */
  cyl(base, r, h, mat) {
    this.prims.push({
      type: CYL,
      d: [base[0], base[1], base[2], r, h],
      mat,
      bounds: [base[0] - r, base[1], base[2] - r, base[0] + r, base[1] + h, base[2] + r],
    });
  }
}

export function norm(v) {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

/* ------------------------------------------------------------------ */
/* compile a Scene into flat arrays + BVH and return a row renderer    */
/* ------------------------------------------------------------------ */

export function compile(scene) {
  const N = scene.prims.length;
  const pType = new Uint8Array(N);
  const pMat = new Int32Array(N);
  const pD = new Float64Array(N * 8);
  const order = scene.prims.map((_, i) => i);

  // ---- BVH (median split) ----
  const nodes = [];
  const build = (start, end) => {
    const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    for (let i = start; i < end; i++) {
      const pb = scene.prims[order[i]].bounds;
      for (let k = 0; k < 3; k++) {
        if (pb[k] < b[k]) b[k] = pb[k];
        if (pb[k + 3] > b[k + 3]) b[k + 3] = pb[k + 3];
      }
    }
    const node = { b, left: -1, right: -1, start, count: end - start };
    const id = nodes.length;
    nodes.push(node);
    if (end - start > 2) {
      const ext = [b[3] - b[0], b[4] - b[1], b[5] - b[2]];
      const axis = ext[0] > ext[1] ? (ext[0] > ext[2] ? 0 : 2) : ext[1] > ext[2] ? 1 : 2;
      const slice = order.slice(start, end).sort((p, q) => {
        const bp = scene.prims[p].bounds;
        const bq = scene.prims[q].bounds;
        return bp[axis] + bp[axis + 3] - (bq[axis] + bq[axis + 3]);
      });
      for (let i = 0; i < slice.length; i++) order[start + i] = slice[i];
      const mid = (start + end) >> 1;
      node.count = 0;
      node.left = build(start, mid);
      node.right = build(mid, end);
    }
    return id;
  };
  if (N) build(0, N);
  for (let i = 0; i < N; i++) {
    const p = scene.prims[order[i]];
    pType[i] = p.type;
    pMat[i] = p.mat;
    for (let k = 0; k < p.d.length; k++) pD[i * 8 + k] = p.d[k];
  }
  const NN = nodes.length;
  const nB = new Float64Array(NN * 6);
  const nL = new Int32Array(NN);
  const nR = new Int32Array(NN);
  const nS = new Int32Array(NN);
  const nC = new Int32Array(NN);
  nodes.forEach((n, i) => {
    nB.set(n.b, i * 6);
    nL[i] = n.left;
    nR[i] = n.right;
    nS[i] = n.start;
    nC[i] = n.count;
  });
  const stack = new Int32Array(96);
  const mats = scene.mats;

  // box-shaped emitters get explicit light sampling (next-event estimation)
  const lights = [];
  for (let i = 0; i < N; i++) {
    const m = mats[pMat[i]];
    if (pType[i] !== BOX || m.type !== 'emit' || m.noSample) continue;
    const q = i * 8;
    const size = [pD[q + 3] - pD[q], pD[q + 4] - pD[q + 1], pD[q + 5] - pD[q + 2]];
    const thin = size[0] <= size[1] && size[0] <= size[2] ? 0 : size[1] <= size[2] ? 1 : 2;
    const u = (thin + 1) % 3;
    const v = (thin + 2) % 3;
    lights.push({ min: [pD[q], pD[q + 1], pD[q + 2]], size, thin, u, v, area: size[u] * size[v], emit: m.emit });
  }
  const NL = lights.length;
  const lp = [0, 0, 0];

  // ---- hit record (module-level scalars: no allocation in the hot loop) ----
  let hT = 0;
  let hP = -1;
  let hNx = 0;
  let hNy = 0;
  let hNz = 0;

  function intersect(ox, oy, oz, dx, dy, dz, tmax) {
    const ix = 1 / dx;
    const iy = 1 / dy;
    const iz = 1 / dz;
    let best = tmax;
    hP = -1;
    let sp = 0;
    stack[sp++] = 0;
    while (sp > 0) {
      const n = stack[--sp];
      const o = n * 6;
      let t0 = (nB[o] - ox) * ix;
      let t1 = (nB[o + 3] - ox) * ix;
      let tn = t0 < t1 ? t0 : t1;
      let tf = t0 < t1 ? t1 : t0;
      t0 = (nB[o + 1] - oy) * iy;
      t1 = (nB[o + 4] - oy) * iy;
      let a = t0 < t1 ? t0 : t1;
      let b = t0 < t1 ? t1 : t0;
      if (a > tn) tn = a;
      if (b < tf) tf = b;
      t0 = (nB[o + 2] - oz) * iz;
      t1 = (nB[o + 5] - oz) * iz;
      a = t0 < t1 ? t0 : t1;
      b = t0 < t1 ? t1 : t0;
      if (a > tn) tn = a;
      if (b < tf) tf = b;
      if (tn > tf || tf < 0 || tn > best) continue;
      const cnt = nC[n];
      if (cnt === 0) {
        stack[sp++] = nL[n];
        stack[sp++] = nR[n];
        continue;
      }
      const s = nS[n];
      for (let i = s; i < s + cnt; i++) {
        const q = i * 8;
        const type = pType[i];
        if (type === BOX) {
          let u0 = (pD[q] - ox) * ix;
          let u1 = (pD[q + 3] - ox) * ix;
          let near = u0 < u1 ? u0 : u1;
          let far = u0 < u1 ? u1 : u0;
          let axis = 0;
          u0 = (pD[q + 1] - oy) * iy;
          u1 = (pD[q + 4] - oy) * iy;
          let c = u0 < u1 ? u0 : u1;
          let d = u0 < u1 ? u1 : u0;
          if (c > near) {
            near = c;
            axis = 1;
          }
          if (d < far) far = d;
          u0 = (pD[q + 2] - oz) * iz;
          u1 = (pD[q + 5] - oz) * iz;
          c = u0 < u1 ? u0 : u1;
          d = u0 < u1 ? u1 : u0;
          if (c > near) {
            near = c;
            axis = 2;
          }
          if (d < far) far = d;
          if (near <= far && near > EPS && near < best) {
            best = near;
            hP = i;
            hNx = axis === 0 ? (dx > 0 ? -1 : 1) : 0;
            hNy = axis === 1 ? (dy > 0 ? -1 : 1) : 0;
            hNz = axis === 2 ? (dz > 0 ? -1 : 1) : 0;
          }
        } else if (type === RBOX) {
          const cs = pD[q + 6];
          const sn = pD[q + 7];
          const px = ox - pD[q];
          const py = oy - pD[q + 1];
          const pz = oz - pD[q + 2];
          const lox = px * cs + pz * sn;
          const loz = -px * sn + pz * cs;
          const ldx = dx * cs + dz * sn;
          const ldz = -dx * sn + dz * cs;
          const hx = pD[q + 3];
          const hy = pD[q + 4];
          const hz = pD[q + 5];
          const jx = 1 / ldx;
          const jz = 1 / ldz;
          let u0 = (-hx - lox) * jx;
          let u1 = (hx - lox) * jx;
          let near = u0 < u1 ? u0 : u1;
          let far = u0 < u1 ? u1 : u0;
          let axis = 0;
          u0 = (-hy - py) * iy;
          u1 = (hy - py) * iy;
          let c = u0 < u1 ? u0 : u1;
          let d = u0 < u1 ? u1 : u0;
          if (c > near) {
            near = c;
            axis = 1;
          }
          if (d < far) far = d;
          u0 = (-hz - loz) * jz;
          u1 = (hz - loz) * jz;
          c = u0 < u1 ? u0 : u1;
          d = u0 < u1 ? u1 : u0;
          if (c > near) {
            near = c;
            axis = 2;
          }
          if (d < far) far = d;
          if (near <= far && near > EPS && near < best) {
            best = near;
            hP = i;
            const lnx = axis === 0 ? (ldx > 0 ? -1 : 1) : 0;
            const lnz = axis === 2 ? (ldz > 0 ? -1 : 1) : 0;
            hNx = lnx * cs - lnz * sn;
            hNy = axis === 1 ? (dy > 0 ? -1 : 1) : 0;
            hNz = lnx * sn + lnz * cs;
          }
        } else if (type === ELL) {
          const rx = 1 / pD[q + 3];
          const ry = 1 / pD[q + 4];
          const rz = 1 / pD[q + 5];
          const px = (ox - pD[q]) * rx;
          const py = (oy - pD[q + 1]) * ry;
          const pz = (oz - pD[q + 2]) * rz;
          const ex = dx * rx;
          const ey = dy * ry;
          const ez = dz * rz;
          const A = ex * ex + ey * ey + ez * ez;
          const B = px * ex + py * ey + pz * ez;
          const C = px * px + py * py + pz * pz - 1;
          const disc = B * B - A * C;
          if (disc > 0) {
            const t = (-B - Math.sqrt(disc)) / A;
            if (t > EPS && t < best) {
              best = t;
              hP = i;
              const nx = (px + ex * t) * rx;
              const ny = (py + ey * t) * ry;
              const nz = (pz + ez * t) * rz;
              const l = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);
              hNx = nx * l;
              hNy = ny * l;
              hNz = nz * l;
            }
          }
        } else {
          const r = pD[q + 3];
          const h = pD[q + 4];
          const px = ox - pD[q];
          const pz = oz - pD[q + 2];
          const y0 = pD[q + 1];
          const A = dx * dx + dz * dz;
          if (A > 1e-12) {
            const B = px * dx + pz * dz;
            const C = px * px + pz * pz - r * r;
            const disc = B * B - A * C;
            if (disc > 0) {
              const t = (-B - Math.sqrt(disc)) / A;
              const y = oy + dy * t;
              if (t > EPS && t < best && y >= y0 && y <= y0 + h) {
                best = t;
                hP = i;
                hNx = (px + dx * t) / r;
                hNy = 0;
                hNz = (pz + dz * t) / r;
              }
            }
          }
          if (dy !== 0) {
            const cap = dy < 0 ? y0 + h : y0;
            const t = (cap - oy) * iy;
            if (t > EPS && t < best) {
              const qx = px + dx * t;
              const qz = pz + dz * t;
              if (qx * qx + qz * qz <= r * r) {
                best = t;
                hP = i;
                hNx = 0;
                hNy = dy < 0 ? 1 : -1;
                hNz = 0;
              }
            }
          }
        }
      }
    }
    hT = best;
    return hP >= 0;
  }

  // ---- lighting ----
  const sky = scene.sky;
  const sun = norm(sky.sunDir);
  const sunUp = Math.abs(sun[1]) < 0.99 ? [0, 1, 0] : [1, 0, 0];
  const sT = norm([sunUp[1] * sun[2] - sunUp[2] * sun[1], sunUp[2] * sun[0] - sunUp[0] * sun[2], sunUp[0] * sun[1] - sunUp[1] * sun[0]]);
  const sB = [sun[1] * sT[2] - sun[2] * sT[1], sun[2] * sT[0] - sun[0] * sT[2], sun[0] * sT[1] - sun[1] * sT[0]];
  const cosSun = Math.cos(Math.max(sky.sunSize, 0.004) * 1.6);
  const sunOn = sky.sunColor[0] + sky.sunColor[1] + sky.sunColor[2] > 0;
  const skyOut = [0, 0, 0];

  function skyColor(dx, dy, dz) {
    if (dy < 0) {
      const k = Math.min(1, -dy * 6);
      skyOut[0] = sky.horizon[0] + (sky.ground[0] - sky.horizon[0]) * k;
      skyOut[1] = sky.horizon[1] + (sky.ground[1] - sky.horizon[1]) * k;
      skyOut[2] = sky.horizon[2] + (sky.ground[2] - sky.horizon[2]) * k;
    } else {
      const k = Math.pow(dy, sky.horizonPow);
      skyOut[0] = sky.horizon[0] + (sky.zenith[0] - sky.horizon[0]) * k;
      skyOut[1] = sky.horizon[1] + (sky.zenith[1] - sky.horizon[1]) * k;
      skyOut[2] = sky.horizon[2] + (sky.zenith[2] - sky.horizon[2]) * k;
    }
    const c = dx * sun[0] + dy * sun[1] + dz * sun[2];
    if (c > 0 && sky.glowAmt > 0) {
      const g = Math.pow(c, sky.glowPow) * sky.glowAmt;
      skyOut[0] += sky.glow[0] * g;
      skyOut[1] += sky.glow[1] * g;
      skyOut[2] += sky.glow[2] * g;
    }
  }

  // ---- rng ----
  let seed = 1;
  const rnd = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  };

  const alb = [0, 0, 0];
  const nrm = [0, 0, 0];
  const tr = [1, 1, 1];

  /** transmittance toward the sun: glass lets light through, everything else blocks */
  function sunVisibility(ox, oy, oz, dx, dy, dz, tmax = 1e9) {
    tr[0] = tr[1] = tr[2] = 1;
    for (let k = 0; k < 8; k++) {
      if (!intersect(ox, oy, oz, dx, dy, dz, tmax)) return true;
      const m = mats[pMat[hP]];
      if (m.type !== 'glass') return false;
      tr[0] *= m.tint[0] * 0.94;
      tr[1] *= m.tint[1] * 0.94;
      tr[2] *= m.tint[2] * 0.94;
      ox += dx * (hT + 2e-4);
      oy += dy * (hT + 2e-4);
      oz += dz * (hT + 2e-4);
      tmax -= hT + 2e-4;
    }
    return false;
  }

  // ---- camera ----
  const cam = scene.cam;
  let fw = [cam.target[0] - cam.pos[0], cam.target[1] - cam.pos[1], cam.target[2] - cam.pos[2]];
  let shiftY = cam.shift ?? 0;
  if (cam.keepVertical !== false) {
    // two-point perspective: keep the film plane vertical and shift the lens instead of tilting
    const hd = Math.hypot(fw[0], fw[2]);
    shiftY += fw[1] / hd;
    fw = [fw[0], 0, fw[2]];
  }
  fw = norm(fw);
  const rt = norm([-fw[2], 0, fw[0]]);
  const up = [rt[1] * fw[2] - rt[2] * fw[1], rt[2] * fw[0] - rt[0] * fw[2], rt[0] * fw[1] - rt[1] * fw[0]];
  const tanH = Math.tan(((cam.fov ?? 40) * Math.PI) / 360);

  const maxDepth = scene.maxDepth;
  const clampL = scene.clamp;
  const L = [0, 0, 0];

  function trace(ox, oy, oz, dx, dy, dz, feat) {
    let tx = 1;
    let ty = 1;
    let tz = 1;
    L[0] = L[1] = L[2] = 0;
    let specular = true;
    let haveFeat = false;
    let dist = 0;
    // The first mirror-like surface a camera ray meets (glass, water, polished stone) is split
    // deterministically into "through" and "reflected" paths instead of flipping a coin —
    // far less noise on windows and pools. The reflected half is traced as a second pass.
    let pending = false;
    let canSplit = true;
    let qox = 0, qoy = 0, qoz = 0, qdx = 0, qdy = 0, qdz = 0, qtx = 0, qty = 0, qtz = 0;
    for (let pass = 0; pass < 2; pass++) {
    if (pass === 1) {
      if (!pending) break;
      ox = qox; oy = qoy; oz = qoz; dx = qdx; dy = qdy; dz = qdz; tx = qtx; ty = qty; tz = qtz;
      specular = true;
      haveFeat = true;
      canSplit = false;
    }
    path: for (let depth = 0; depth < maxDepth; depth++) {
      if (!intersect(ox, oy, oz, dx, dy, dz, 1e9)) {
        skyColor(dx, dy, dz);
        let sr = skyOut[0];
        let sg = skyOut[1];
        let sb = skyOut[2];
        if (specular && sunOn && dx * sun[0] + dy * sun[1] + dz * sun[2] > cosSun) {
          sr += sky.sunColor[0] * 40;
          sg += sky.sunColor[1] * 40;
          sb += sky.sunColor[2] * 40;
        }
        L[0] += tx * sr;
        L[1] += ty * sg;
        L[2] += tz * sb;
        if (!haveFeat) {
          feat[0] = feat[1] = feat[2] = 1;
          feat[3] = feat[4] = feat[5] = 0;
          feat[6] = 1e6;
        }
        break path;
      }
      const m = mats[pMat[hP]];
      const t = hT;
      dist += t;
      const px = ox + dx * t;
      const py = oy + dy * t;
      const pz = oz + dz * t;
      let nx = hNx;
      let ny = hNy;
      let nz = hNz;
      if (nx * dx + ny * dy + nz * dz > 0) {
        nx = -nx;
        ny = -ny;
        nz = -nz;
      }
      const type = m.type;

      if (type === 'emit') {
        if (specular || m.noSample || pType[hP] !== BOX) {
          L[0] += tx * m.emit[0];
          L[1] += ty * m.emit[1];
          L[2] += tz * m.emit[2];
        }
        if (!haveFeat) {
          feat[0] = feat[1] = feat[2] = 1;
          feat[3] = nx;
          feat[4] = ny;
          feat[5] = nz;
          feat[6] = dist;
        }
        break path;
      }

      const cosI = -(nx * dx + ny * dy + nz * dz);

      if (type === 'glass') {
        const f0 = m.f0 ?? 0.06;
        const fr = f0 + (1 - f0) * Math.pow(1 - cosI, 5);
        if (canSplit) {
          canSplit = false;
          pending = true;
          const k = 2 * cosI;
          qdx = dx + nx * k; qdy = dy + ny * k; qdz = dz + nz * k;
          qox = px + nx * 2e-4; qoy = py + ny * 2e-4; qoz = pz + nz * 2e-4;
          qtx = tx * fr; qty = ty * fr; qtz = tz * fr;
          tx *= (1 - fr) * m.tint[0];
          ty *= (1 - fr) * m.tint[1];
          tz *= (1 - fr) * m.tint[2];
          ox = px - nx * 2e-4;
          oy = py - ny * 2e-4;
          oz = pz - nz * 2e-4;
          continue;
        }
        if (rnd() < fr) {
          const k = 2 * cosI;
          dx += nx * k;
          dy += ny * k;
          dz += nz * k;
          ox = px + nx * 2e-4;
          oy = py + ny * 2e-4;
          oz = pz + nz * 2e-4;
        } else {
          tx *= m.tint[0];
          ty *= m.tint[1];
          tz *= m.tint[2];
          ox = px - nx * 2e-4;
          oy = py - ny * 2e-4;
          oz = pz - nz * 2e-4;
        }
        continue;
      }

      // surface colour (and optional bump)
      if (m.albedo) {
        m.albedo(px, py, pz, nx, ny, nz, alb);
      } else {
        alb[0] = m.color[0];
        alb[1] = m.color[1];
        alb[2] = m.color[2];
      }
      if (m.bump) {
        nrm[0] = nx;
        nrm[1] = ny;
        nrm[2] = nz;
        m.bump(px, py, pz, nrm);
        nx = nrm[0];
        ny = nrm[1];
        nz = nrm[2];
      }

      if (!haveFeat && type !== 'metal') {
        feat[0] = alb[0];
        feat[1] = alb[1];
        feat[2] = alb[2];
        feat[3] = nx;
        feat[4] = ny;
        feat[5] = nz;
        feat[6] = dist;
        haveFeat = true;
      }

      let doSpecular = false;
      let rough = m.rough ?? 0;
      if (type === 'metal') {
        doSpecular = true;
        tx *= alb[0];
        ty *= alb[1];
        tz *= alb[2];
      } else if (type === 'glossy' || type === 'water') {
        const f0 = m.f0 ?? 0.04;
        const fr = f0 + (1 - f0) * Math.pow(1 - Math.max(0, cosI), 5);
        if (canSplit && rough < 0.25) {
          // queue the mirror reflection, carry on with the diffuse part
          canSplit = false;
          pending = true;
          const kk = 2 * -(nx * dx + ny * dy + nz * dz);
          qdx = dx + nx * kk; qdy = dy + ny * kk; qdz = dz + nz * kk;
          qox = px + nx * 2e-4; qoy = py + ny * 2e-4; qoz = pz + nz * 2e-4;
          qtx = tx * fr; qty = ty * fr; qtz = tz * fr;
          tx *= 1 - fr;
          ty *= 1 - fr;
          tz *= 1 - fr;
        } else if (rnd() < fr) doSpecular = true;
      }

      if (doSpecular) {
        const k = 2 * -(nx * dx + ny * dy + nz * dz);
        dx += nx * k;
        dy += ny * k;
        dz += nz * k;
        if (rough > 0) {
          // jitter the mirror direction inside a small lobe
          let ux, uy, uz, l2;
          do {
            ux = rnd() * 2 - 1;
            uy = rnd() * 2 - 1;
            uz = rnd() * 2 - 1;
            l2 = ux * ux + uy * uy + uz * uz;
          } while (l2 > 1);
          dx += ux * rough;
          dy += uy * rough;
          dz += uz * rough;
          const l = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);
          dx *= l;
          dy *= l;
          dz *= l;
          const below = dx * nx + dy * ny + dz * nz;
          if (below < 0) {
            // jittered under the surface: mirror it back out
            dx -= nx * 2 * below;
            dy -= ny * 2 * below;
            dz -= nz * 2 * below;
          }
        }
        ox = px + nx * 2e-4;
        oy = py + ny * 2e-4;
        oz = pz + nz * 2e-4;
        specular = rough < 0.25;
        if (!haveFeat) {
          feat[0] = feat[1] = feat[2] = 1;
          feat[3] = nx;
          feat[4] = ny;
          feat[5] = nz;
          feat[6] = dist;
          haveFeat = true;
        }
        continue;
      }

      // ---- diffuse ----
      const sx = px + nx * 2e-4;
      const sy = py + ny * 2e-4;
      const sz = pz + nz * 2e-4;
      if (sunOn) {
        // sample the sun disc for soft shadows
        const a = rnd() * 6.2831853;
        const r = Math.sqrt(rnd()) * sky.sunSize;
        const jx = Math.cos(a) * r;
        const jy = Math.sin(a) * r;
        let lx = sun[0] + sT[0] * jx + sB[0] * jy;
        let ly = sun[1] + sT[1] * jx + sB[1] * jy;
        let lz = sun[2] + sT[2] * jx + sB[2] * jy;
        const ll = 1 / Math.sqrt(lx * lx + ly * ly + lz * lz);
        lx *= ll;
        ly *= ll;
        lz *= ll;
        const c = nx * lx + ny * ly + nz * lz;
        if (c > 0 && sunVisibility(sx, sy, sz, lx, ly, lz)) {
          const k = c * 0.3183;
          L[0] += tx * alb[0] * sky.sunColor[0] * tr[0] * k;
          L[1] += ty * alb[1] * sky.sunColor[1] * tr[1] * k;
          L[2] += tz * alb[2] * sky.sunColor[2] * tr[2] * k;
        }
      }
      if (NL > 0) {
        // one light, chosen uniformly; a point on its broad face nearest the surface
        const lt = lights[Math.min(NL - 1, Math.floor(rnd() * NL))];
        lp[lt.u] = lt.min[lt.u] + rnd() * lt.size[lt.u];
        lp[lt.v] = lt.min[lt.v] + rnd() * lt.size[lt.v];
        const pc = lt.thin === 0 ? sx : lt.thin === 1 ? sy : sz;
        const near = pc < lt.min[lt.thin] + lt.size[lt.thin] * 0.5;
        lp[lt.thin] = near ? lt.min[lt.thin] : lt.min[lt.thin] + lt.size[lt.thin];
        let lx = lp[0] - sx;
        let ly = lp[1] - sy;
        let lz = lp[2] - sz;
        const d2 = lx * lx + ly * ly + lz * lz;
        const d = Math.sqrt(d2);
        lx /= d;
        ly /= d;
        lz /= d;
        const cs = nx * lx + ny * ly + nz * lz;
        const cl = Math.abs(lt.thin === 0 ? lx : lt.thin === 1 ? ly : lz);
        if (cs > 0 && cl > 1e-3 && sunVisibility(sx, sy, sz, lx, ly, lz, d - 2e-3)) {
          const k = (cs * cl * lt.area * NL * 0.3183) / Math.max(d2, 0.02);
          L[0] += tx * alb[0] * lt.emit[0] * tr[0] * k;
          L[1] += ty * alb[1] * lt.emit[1] * tr[1] * k;
          L[2] += tz * alb[2] * lt.emit[2] * tr[2] * k;
        }
      }
      tx *= alb[0];
      ty *= alb[1];
      tz *= alb[2];
      if (depth > 2) {
        const p = Math.max(tx, ty, tz, 0.05);
        if (rnd() > p) break path;
        tx /= p;
        ty /= p;
        tz /= p;
      }
      // cosine-weighted bounce
      const r1 = rnd() * 6.2831853;
      const r2 = rnd();
      const rs = Math.sqrt(r2);
      const ax = Math.abs(nx) > 0.9 ? 0 : 1;
      const ay = Math.abs(nx) > 0.9 ? 1 : 0;
      let ux = ay * nz;
      let uy = -ax * nz;
      let uz = ax * ny - ay * nx;
      const ul = 1 / Math.sqrt(ux * ux + uy * uy + uz * uz);
      ux *= ul;
      uy *= ul;
      uz *= ul;
      const vx = ny * uz - nz * uy;
      const vy = nz * ux - nx * uz;
      const vz = nx * uy - ny * ux;
      const cu = Math.cos(r1) * rs;
      const cv = Math.sin(r1) * rs;
      const cn = Math.sqrt(1 - r2);
      dx = ux * cu + vx * cv + nx * cn;
      dy = uy * cu + vy * cv + ny * cn;
      dz = uz * cu + vz * cv + nz * cn;
      ox = sx;
      oy = sy;
      oz = sz;
      specular = false;
    }
    canSplit = false;
    }
  }

  /**
   * Render rows [y0, y1). Returns Float32Arrays: colour (3), albedo (3), normal (3), depth (1).
   */
  function renderRows(W, H, y0, y1, spp, rowSeed) {
    const rows = y1 - y0;
    const color = new Float32Array(W * rows * 3);
    const albedo = new Float32Array(W * rows * 3);
    const normal = new Float32Array(W * rows * 3);
    const depth = new Float32Array(W * rows);
    const feat = new Float64Array(7);
    const aspect = W / H;
    const grid = Math.max(1, Math.round(Math.sqrt(spp)));
    const total = grid * grid;
    for (let y = y0; y < y1; y++) {
      for (let x = 0; x < W; x++) {
        seed = (Math.imul(x + 1, 73856093) ^ Math.imul(y + 1, 19349663) ^ Math.imul(rowSeed + 1, 83492791)) | 1;
        let cr = 0, cg = 0, cb = 0, ar = 0, ag = 0, ab = 0, n0 = 0, n1 = 0, n2 = 0, dd = 0;
        for (let s = 0; s < total; s++) {
          const jx = ((s % grid) + rnd()) / grid;
          const jy = (Math.floor(s / grid) + rnd()) / grid;
          const sx = ((2 * (x + jx)) / W - 1) * aspect * tanH;
          const sy = (1 - (2 * (y + jy)) / H) * tanH + shiftY;
          let dx = fw[0] + rt[0] * sx + up[0] * sy;
          let dy = fw[1] + rt[1] * sx + up[1] * sy;
          let dz = fw[2] + rt[2] * sx + up[2] * sy;
          const l = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);
          dx *= l;
          dy *= l;
          dz *= l;
          trace(cam.pos[0], cam.pos[1], cam.pos[2], dx, dy, dz, feat);
          let r = L[0], g = L[1], b = L[2];
          const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
          if (lum > clampL) {
            const k = clampL / lum;
            r *= k;
            g *= k;
            b *= k;
          }
          if (r === r && g === g && b === b) {
            cr += r;
            cg += g;
            cb += b;
          }
          ar += feat[0];
          ag += feat[1];
          ab += feat[2];
          n0 += feat[3];
          n1 += feat[4];
          n2 += feat[5];
          dd += feat[6];
        }
        const i = (y - y0) * W + x;
        const inv = 1 / total;
        color[i * 3] = cr * inv;
        color[i * 3 + 1] = cg * inv;
        color[i * 3 + 2] = cb * inv;
        albedo[i * 3] = ar * inv;
        albedo[i * 3 + 1] = ag * inv;
        albedo[i * 3 + 2] = ab * inv;
        normal[i * 3] = n0 * inv;
        normal[i * 3 + 1] = n1 * inv;
        normal[i * 3 + 2] = n2 * inv;
        depth[i] = dd * inv;
      }
    }
    return { color, albedo, normal, depth };
  }

  return { renderRows, primCount: N };
}
