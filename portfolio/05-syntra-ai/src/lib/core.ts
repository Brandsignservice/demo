/**
 * The SYNTRA intelligence core.
 *
 * A neural sphere drawn on a 2D canvas: nodes on two shells, edges between near neighbours,
 * signals that travel from node to node, ribbons of light that thread through the middle and
 * a field of drifting particles. Everything is projected by hand, so no 3D library is needed.
 * The scene leans toward the pointer and brightens the nodes near it.
 */

export interface CoreOptions {
  /** draw the neural sphere (off for the ribbons-only variant) */
  sphere: boolean;
  /** nodes on the outer shell */
  nodes: number;
  /** drifting particles */
  dust: number;
  /** lines per ribbon bundle; 0 turns ribbons off */
  ribbonLines: number;
  /** centre of the scene as a fraction of the canvas */
  anchor: [number, number];
  /** sphere radius as a fraction of the shorter canvas side */
  radius: number;
}

interface Node {
  x: number;
  y: number;
  z: number;
  /** 0 = violet … 1 = cyan */
  hue: number;
  hub: boolean;
  inner: boolean;
  // projected, updated every frame
  px: number;
  py: number;
  depth: number;
  scale: number;
}

interface Pulse {
  from: number;
  to: number;
  t: number;
  speed: number;
}

interface Dust {
  x: number;
  y: number;
  z: number;
  size: number;
  phase: number;
}

const VIOLET = [150, 110, 255] as const;
const CYAN = [60, 215, 245] as const;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const rgba = (hue: number, alpha: number) => `rgba(${Math.round(mix(VIOLET[0], CYAN[0], hue))},${Math.round(mix(VIOLET[1], CYAN[1], hue))},${Math.round(mix(VIOLET[2], CYAN[2], hue))},${alpha})`;

/** Soft round glow, pre-rendered once so nodes are a single drawImage each. */
function sprite(r: number, g: number, b: number) {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, `rgba(255,255,255,1)`);
  grad.addColorStop(0.12, `rgba(${r},${g},${b},0.95)`);
  grad.addColorStop(0.4, `rgba(${r},${g},${b},0.28)`);
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return c;
}

/** Small deterministic generator, so the network looks the same on every visit. */
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class NeuralCore {
  private ctx: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private nodes: Node[] = [];
  private edges: Array<[number, number]> = [];
  private links: number[][] = [];
  private pulses: Pulse[] = [];
  private dust: Dust[] = [];
  private pointer = { x: 0, y: 0, px: -9999, py: -9999, active: false };
  private lean = { x: 0, y: 0 };
  private raf = 0;
  private running = false;
  private last = 0;
  private time = 0;
  private slow = 0;
  private lite = false;
  private glowV = sprite(...VIOLET);
  private glowC = sprite(...CYAN);
  private rand = seeded(64);

  constructor(
    private canvas: HTMLCanvasElement,
    private opts: CoreOptions,
  ) {
    this.ctx = canvas.getContext('2d')!;
    this.build();
    this.resize();
  }

  /** Change the layout without rebuilding the network (used when the breakpoint changes). */
  configure(patch: Partial<Pick<CoreOptions, 'anchor' | 'radius'>>) {
    Object.assign(this.opts, patch);
    if (!this.running) this.draw();
  }

  private build() {
    const { nodes: count, dust, sphere } = this.opts;
    const rand = this.rand;
    if (sphere) {
      // outer shell on a Fibonacci lattice, slightly roughened
      const golden = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < count; i++) {
        const y = 1 - (i / (count - 1)) * 2;
        const r = Math.sqrt(1 - y * y);
        const a = golden * i;
        const k = 0.93 + rand() * 0.14;
        this.nodes.push(this.node(Math.cos(a) * r * k, y * k, Math.sin(a) * r * k, false, rand() < 0.045));
      }
      // inner shell
      const inner = Math.round(count * 0.3);
      for (let i = 0; i < inner; i++) {
        const u = rand() * 2 - 1;
        const a = rand() * Math.PI * 2;
        const r = Math.sqrt(1 - u * u);
        const k = 0.42 + rand() * 0.2;
        this.nodes.push(this.node(Math.cos(a) * r * k, u * k, Math.sin(a) * r * k, true, false));
      }
      this.wire();
      const pulses = Math.round(count * 0.2);
      for (let i = 0; i < pulses; i++) this.pulses.push(this.spawn());
    }
    for (let i = 0; i < dust; i++) {
      this.dust.push({ x: rand() * 2 - 1, y: rand() * 2 - 1, z: rand(), size: 0.5 + rand() * 1.6, phase: rand() * Math.PI * 2 });
    }
  }

  private node(x: number, y: number, z: number, inner: boolean, hub: boolean): Node {
    // cyan gathers toward one pole so the sphere reads as lit from a side
    const hue = Math.min(1, Math.max(0, 0.5 + x * 0.45 - y * 0.35 + (this.rand() - 0.5) * 0.5));
    return { x, y, z, hue, hub, inner, px: 0, py: 0, depth: 0, scale: 1 };
  }

  /** Connect every node to its nearest neighbours; hubs reach further, like dendrites. */
  private wire() {
    const n = this.nodes.length;
    const seen = new Set<number>();
    this.links = Array.from({ length: n }, () => []);
    for (let i = 0; i < n; i++) {
      const a = this.nodes[i];
      const near: Array<[number, number]> = [];
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const b = this.nodes[j];
        near.push([(a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2, j]);
      }
      near.sort((p, q) => p[0] - q[0]);
      const reach = a.hub ? 9 : a.inner ? 3 : 3;
      for (let k = 0; k < reach; k++) {
        const j = near[k][1];
        const key = i < j ? i * n + j : j * n + i;
        if (seen.has(key)) continue;
        seen.add(key);
        this.edges.push([i, j]);
        this.links[i].push(j);
        this.links[j].push(i);
      }
    }
  }

  private spawn(): Pulse {
    const from = Math.floor(this.rand() * this.nodes.length);
    const options = this.links[from];
    const to = options.length ? options[Math.floor(this.rand() * options.length)] : from;
    return { from, to, t: this.rand(), speed: 0.5 + this.rand() * 0.9 };
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const small = rect.width < 720;
    this.dpr = Math.min(window.devicePixelRatio || 1, this.lite ? 1 : small ? 1.5 : 1.75);
    this.w = Math.max(1, Math.round(rect.width));
    this.h = Math.max(1, Math.round(rect.height));
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    if (!this.running) this.draw();
  }

  /** Pointer position in canvas pixels, or null when it has left. */
  setPointer(x: number | null, y = 0) {
    if (x === null) {
      this.pointer.active = false;
      this.pointer.x = 0;
      this.pointer.y = 0;
      this.pointer.px = -9999;
      return;
    }
    this.pointer.active = true;
    this.pointer.px = x;
    this.pointer.py = y;
    this.pointer.x = (x / this.w) * 2 - 1;
    this.pointer.y = (y / this.h) * 2 - 1;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    const loop = (now: number) => {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - this.last) / 1000);
      // if the device cannot keep up, drop to a lighter scene instead of stuttering
      if (now - this.last > 34) this.slow++;
      else this.slow = Math.max(0, this.slow - 1);
      if (!this.lite && this.slow > 45) {
        this.lite = true;
        this.resize();
      }
      this.last = now;
      this.time += dt;
      this.lean.x += (this.pointer.x - this.lean.x) * Math.min(1, dt * 2.4);
      this.lean.y += (this.pointer.y - this.lean.y) * Math.min(1, dt * 2.4);
      this.step(dt);
      this.draw();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  destroy() {
    this.stop();
  }

  private step(dt: number) {
    for (const p of this.pulses) {
      p.t += dt * p.speed;
      if (p.t >= 1) {
        const options = this.links[p.to];
        const next = options[Math.floor(Math.random() * options.length)] ?? p.from;
        p.from = p.to;
        p.to = next === p.from && options.length > 1 ? options[(options.indexOf(next) + 1) % options.length] : next;
        p.t = 0;
        p.speed = 0.5 + Math.random() * 0.9;
      }
    }
    for (const d of this.dust) {
      d.y -= dt * (0.012 + d.z * 0.03);
      if (d.y < -1.05) d.y = 1.05;
    }
  }

  /** Paint one frame. Also used on its own for the reduced-motion still. */
  draw() {
    const { ctx, w, h, dpr } = this;
    const t = this.time;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';

    const cx = w * this.opts.anchor[0] + this.lean.x * w * 0.012;
    const cy = h * this.opts.anchor[1] + this.lean.y * h * 0.012;
    const R = Math.min(w, h) * this.opts.radius;

    this.drawDust(t);
    if (this.opts.ribbonLines) this.drawRibbons(cx, cy, R, t, 0);
    if (this.opts.sphere) this.drawSphere(cx, cy, R, t);
    if (this.opts.ribbonLines && !this.lite) this.drawRibbons(cx, cy, R, t, 1);
    ctx.globalCompositeOperation = 'source-over';
  }

  private drawDust(t: number) {
    const { ctx, w, h } = this;
    for (const d of this.dust) {
      const depth = 0.3 + d.z * 0.7;
      const x = (d.x * 0.5 + 0.5) * w - this.lean.x * 26 * depth;
      const y = (d.y * 0.5 + 0.5) * h - this.lean.y * 18 * depth;
      const a = (0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.9 + d.phase))) * depth;
      const s = d.size * (2 + depth * 5);
      ctx.globalAlpha = a * 0.55;
      ctx.drawImage(d.z > 0.55 ? this.glowC : this.glowV, x - s / 2, y - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
  }

  private drawRibbons(cx: number, cy: number, R: number, t: number, layer: 0 | 1) {
    const { ctx, w } = this;
    const lines = this.lite ? Math.ceil(this.opts.ribbonLines * 0.6) : this.opts.ribbonLines;
    const span = Math.max(w * 0.62, R * 3.4);
    const steps = 56;
    const amp = R * (this.opts.sphere ? 0.62 : 0.9);
    const bundles = layer === 0 ? [0, 1] : [2];
    ctx.lineWidth = 1.15;
    for (const b of bundles) {
      const phase = b * 2.1 + (layer ? 1.3 : 0);
      const speed = 0.22 + b * 0.07;
      const grad = ctx.createLinearGradient(cx - span, 0, cx + span, 0);
      const hueA = b === 1 ? 0.75 : 0.1;
      const peak = layer ? 0.34 : 0.46;
      grad.addColorStop(0, rgba(hueA, 0));
      grad.addColorStop(0.22, rgba(hueA, peak * 0.7));
      grad.addColorStop(0.5, rgba(b === 1 ? 1 : 0.55, peak));
      grad.addColorStop(0.78, rgba(hueA, peak * 0.7));
      grad.addColorStop(1, rgba(hueA, 0));
      ctx.strokeStyle = grad;
      for (let l = 0; l < lines; l++) {
        const o = l / lines - 0.5;
        ctx.beginPath();
        for (let s = 0; s <= steps; s++) {
          const u = (s / steps) * 2 - 1; // -1 … 1 across the ribbon
          const x = cx + u * span;
          // the bundle pinches where it passes through the core and fans out toward the edges
          const fan = 0.16 + 0.84 * Math.pow(Math.abs(u), 1.25);
          const wave = Math.sin(u * 3.1 + phase + t * speed + o * 1.5) + 0.45 * Math.sin(u * 6.4 - t * speed * 1.6 + phase * 1.7 + o * 3);
          const y = cy + wave * amp * fan * (0.55 + 0.45 * Math.cos(o * 3)) + o * amp * 0.5 * fan + (this.lean.y * 14 - this.lean.x * 10 * u) * (layer ? 1.6 : 0.8);
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }
  }

  private drawSphere(cx: number, cy: number, R: number, t: number) {
    const { ctx } = this;
    const yaw = t * 0.11 + this.lean.x * 0.55;
    const pitch = 0.28 + this.lean.y * 0.38;
    const sy = Math.sin(yaw);
    const cyw = Math.cos(yaw);
    const sp = Math.sin(pitch);
    const cp = Math.cos(pitch);
    const cam = 3.4;
    const breathe = 1 + 0.018 * Math.sin(t * 0.8);
    const near = this.pointer.active ? 150 : 0;

    for (const n of this.nodes) {
      const x1 = n.x * cyw + n.z * sy;
      const z1 = -n.x * sy + n.z * cyw;
      const y2 = n.y * cp - z1 * sp;
      const z2 = n.y * sp + z1 * cp;
      const s = cam / (cam - z2);
      n.px = cx + x1 * R * s * breathe;
      n.py = cy + y2 * R * s * breathe;
      n.depth = (z2 + 1.1) / 2.2; // 0 back … 1 front
      n.scale = s;
    }

    // the heart of the core
    const pulse = 0.5 + 0.5 * Math.sin(t * 1.3);
    const heart = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.72);
    heart.addColorStop(0, `rgba(215,250,255,${0.85 + pulse * 0.12})`);
    heart.addColorStop(0.09, `rgba(80,215,250,${0.55 + pulse * 0.1})`);
    heart.addColorStop(0.36, 'rgba(120,90,250,0.26)');
    heart.addColorStop(1, 'rgba(90,60,240,0)');
    ctx.fillStyle = heart;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.72, 0, Math.PI * 2);
    ctx.fill();
    // a halo just outside the shell
    const halo = ctx.createRadialGradient(cx, cy, R * 0.8, cx, cy, R * 1.55);
    halo.addColorStop(0, 'rgba(120,90,255,0.2)');
    halo.addColorStop(1, 'rgba(120,90,255,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.55, 0, Math.PI * 2);
    ctx.fill();

    // edges
    for (const [i, j] of this.edges) {
      const a = this.nodes[i];
      const b = this.nodes[j];
      const depth = (a.depth + b.depth) / 2;
      let alpha = 0.07 + depth * depth * 0.5;
      if (a.inner || b.inner) alpha *= 0.75;
      if (near) {
        const mx = (a.px + b.px) / 2 - this.pointer.px;
        const my = (a.py + b.py) / 2 - this.pointer.py;
        const d = Math.hypot(mx, my);
        if (d < near) alpha += (1 - d / near) * 0.4;
      }
      ctx.strokeStyle = rgba((a.hue + b.hue) / 2, Math.min(0.8, alpha));
      ctx.lineWidth = 0.6 + depth * 1.1;
      ctx.beginPath();
      ctx.moveTo(a.px, a.py);
      ctx.lineTo(b.px, b.py);
      ctx.stroke();
    }

    // nodes
    for (const n of this.nodes) {
      let boost = 0;
      if (near) {
        const d = Math.hypot(n.px - this.pointer.px, n.py - this.pointer.py);
        if (d < near) boost = 1 - d / near;
      }
      const base = (n.hub ? 34 : n.inner ? 10 : 14) * n.scale * (0.55 + n.depth * 0.9) * (1 + boost * 0.9) * (R / 260 + 0.45);
      ctx.globalAlpha = Math.min(1, 0.3 + n.depth * 0.7 + boost * 0.5);
      ctx.drawImage(n.hue > 0.55 ? this.glowC : this.glowV, n.px - base / 2, n.py - base / 2, base, base);
    }

    // signals moving along the edges
    for (const p of this.pulses) {
      const a = this.nodes[p.from];
      const b = this.nodes[p.to];
      const depth = mix(a.depth, b.depth, p.t);
      for (let k = 0; k < 3; k++) {
        const tt = Math.max(0, p.t - k * 0.09);
        const x = mix(a.px, b.px, tt);
        const y = mix(a.py, b.py, tt);
        const size = (16 - k * 4) * (0.5 + depth) * (R / 260 + 0.45);
        ctx.globalAlpha = (0.9 - k * 0.3) * (0.25 + depth * 0.75);
        ctx.drawImage(this.glowC, x - size / 2, y - size / 2, size, size);
      }
    }
    ctx.globalAlpha = 1;
  }
}
