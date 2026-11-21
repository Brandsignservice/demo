/**
 * VELOX V12 — the analytic surface description.
 *
 * Everything about the body is a pure function of position along the car, so the
 * mesh, the shader masks (glass, intakes, lamps) and the bolt-on parts all agree.
 *
 * Axes (metres):  +X = nose,  +Y = up,  ±Z = left / right.  Ground is y = 0.
 */

export const XF = 2.36; // nose tip
export const XR = -2.34; // tail
export const FLOOR = 0.125; // underside of the tub
export const ROLL = 0.06; // how far the shoulder rolls over before the flank starts

export const WHEEL = {
  front: { x: 1.37, r: 0.352, width: 0.27 },
  rear: { x: -1.33, r: 0.372, width: 0.335 },
  /** centre of the tyre from the car centreline */
  track: 0.842,
  archGap: 0.046,
};

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const bell = (x: number, c: number, w: number) => Math.exp(-(((x - c) / w) ** 2));

/** Smooth interpolation through (x, y) key points — monotone cubic Hermite. */
function spline(points: Array<[number, number]>) {
  const pts = [...points].sort((a, b) => a[0] - b[0]);
  const n = pts.length;
  const d: number[] = [];
  const m: number[] = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]));
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
    } else {
      const a = m[i] / d[i];
      const b = m[i + 1] / d[i];
      const s = a * a + b * b;
      if (s > 9) {
        const k = 3 / Math.sqrt(s);
        m[i] = k * a * d[i];
        m[i + 1] = k * b * d[i];
      }
    }
  }
  return (x: number) => {
    if (x <= pts[0][0]) return pts[0][1];
    if (x >= pts[n - 1][0]) return pts[n - 1][1];
    let i = 0;
    while (x > pts[i + 1][0]) i++;
    const h = pts[i + 1][0] - pts[i][0];
    const t = (x - pts[i][0]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * pts[i][1] +
      (t3 - 2 * t2 + t) * h * m[i] +
      (-2 * t3 + 3 * t2) * pts[i + 1][1] +
      (t3 - t2) * h * m[i + 1]
    );
  };
}

/* ------------------------------------------------------------------ */
/* plan view                                                           */
/* ------------------------------------------------------------------ */

/** Half-width of the body at station x. */
export function halfWidth(x: number) {
  let w = 1;
  if (x > 1.1) {
    const k = clamp01((x - 1.1) / (XF - 1.1));
    w *= Math.pow(Math.max(0, 1 - Math.pow(k, 2.3)), 1 / 2.3);
  }
  if (x < -1.6) {
    const k = clamp01((-1.6 - x) / (-1.6 - XR));
    w *= Math.pow(Math.max(0, 1 - Math.pow(k, 3.6)), 1 / 2.8);
  }
  w *= 0.955 + 0.045 * smooth(0.7, -1.2, x); // rear haunches are the widest point
  w *= 1 - 0.05 * bell(x, 0.05, 0.7); // waist at the doors
  return w;
}

/* ------------------------------------------------------------------ */
/* side view                                                           */
/* ------------------------------------------------------------------ */

/** Centreline of the bodywork (bonnet → scuttle → engine deck), without the canopy. */
export const deckHeight = spline([
  [XF, 0.385],
  [2.15, 0.5],
  [1.8, 0.6],
  [1.37, 0.665],
  [0.95, 0.73],
  [0.0, 0.775],
  [-1.0, 0.815],
  [-1.8, 0.8],
  [XR, 0.775],
]);

/** Fender line: the crest that runs along each edge of the car. */
export const shoulderHeight = spline([
  [XF, 0.385],
  [2.2, 0.5],
  [1.9, 0.69],
  [1.37, 0.845],
  [0.75, 0.8],
  [0.0, 0.775],
  [-0.65, 0.83],
  [-1.33, 0.935],
  [-1.9, 0.875],
  [XR, 0.8],
]);

const canopyHeightRaw = spline([
  [1.12, 0],
  [0.85, 0.13],
  [0.45, 0.27],
  [0.0, 0.325],
  [-0.45, 0.3],
  [-1.0, 0.19],
  [-1.55, 0.075],
  [-1.95, 0],
]);
const canopyWidth = spline([
  [1.12, 0.5],
  [0.5, 0.64],
  [0.0, 0.66],
  [-0.6, 0.58],
  [-1.2, 0.43],
  [-1.95, 0.22],
]);

/** Height of the canopy above the deck at (x, z). Zero outside its footprint. */
export function canopy(x: number, z: number) {
  const rz = Math.abs(z) / canopyWidth(x);
  if (rz >= 1) return 0;
  // the screen base sweeps rearward toward the A-pillars
  const xe = x + 0.3 * rz * rz;
  let h = canopyHeightRaw(xe);
  h = (h * h) / (h + 0.035); // ease in from the scuttle, no hard crease
  return h * Math.pow(1 - Math.pow(rz, 2.5), 1.55);
}

/** Height of the upper surface. `t` is the lateral position, 0 = centreline, 1 = edge. */
export function topHeight(x: number, t: number) {
  const w = halfWidth(x);
  const a = Math.abs(t);
  let y = mix(deckHeight(x), shoulderHeight(x), smooth(0.34, 0.86, a));
  // bonnet spine + engine-deck spine
  y += 0.018 * smooth(0.22, 0, a) * smooth(2.1, 1.3, x);
  const t0 = 0.875;
  if (a > t0) {
    const s = Math.min(1, (a - t0) / (1 - t0));
    y -= ROLL * (1 - Math.sqrt(Math.max(0, 1 - s * s)));
  }
  return y + canopy(x, a * w);
}

/* ------------------------------------------------------------------ */
/* flanks                                                              */
/* ------------------------------------------------------------------ */

export const flankTop = (x: number) => shoulderHeight(x) - ROLL;

/** How far the flank is pulled in from the plan outline. `s`: 0 = shoulder, 1 = floor. */
export function flankInset(x: number, s: number) {
  const w = halfWidth(x);
  const tuck = 0.15 * Math.pow(s, 2.3);
  // the scallop that feeds the side intake: grows along the door, stops dead at the intake mouth
  const along = smooth(0.92, -0.45, x) * (1 - smooth(-0.9, -1.03, x));
  const across = Math.pow(Math.sin(Math.PI * clamp01((s - 0.1) / 0.78)), 1.5);
  const scallop = 0.125 * along * across;
  return (tuck + scallop) * Math.min(1, w / 0.6);
}

export function flankZ(x: number, y: number) {
  const top = flankTop(x);
  const s = clamp01((top - y) / Math.max(1e-4, top - FLOOR));
  return halfWidth(x) - flankInset(x, s);
}
