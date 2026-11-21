import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import gsap from 'gsap';
import { createCar, type Car } from './createCar';
import type { HotspotId, PaintId } from './paints';
import { createEnvironment } from './environment';

/**
 * Real-time turntable for the VELOX V12. One instance drives the hero film
 * loop, another the interactive showcase. Camera is an orbit described by
 * azimuth / elevation / distance that always eases toward a goal.
 */

export type ViewId = 'hero' | 'front' | 'quarter' | 'profile' | 'rear' | 'top';

interface View {
  az: number;
  el: number;
  dist: number;
  /** metres of scene that must stay visible horizontally — keeps the car framed on portrait screens */
  fit: number;
  target: [number, number, number];
  /** slide the car right / down in frame on wide screens to leave room for titles (metres) */
  pan?: [number, number];
}

const deg = THREE.MathUtils.degToRad;

export const VIEWS: Record<ViewId, View> = {
  hero: { az: deg(35), el: deg(1.6), dist: 6.3, fit: 5.3, target: [0.3, 0.52, -0.05], pan: [0.42, 0.16] },
  front: { az: deg(0), el: deg(2.5), dist: 8.6, fit: 3.3, target: [0, 0.56, 0] },
  quarter: { az: deg(39), el: deg(10), dist: 8.2, fit: 6.0, target: [0, 0.5, 0] },
  profile: { az: deg(90), el: deg(2.5), dist: 10.6, fit: 5.9, target: [0, 0.52, 0] },
  rear: { az: deg(147), el: deg(10), dist: 8.2, fit: 6.0, target: [0, 0.52, 0] },
  top: { az: deg(90), el: deg(88.5), dist: 12.5, fit: 6.0, target: [0, 0, 0] },
};

export interface ViewerOptions {
  paint?: PaintId;
  view?: ViewId;
  /** moving light streaks + slow camera drift (hero) */
  cinematic?: boolean;
  reflections?: boolean;
}

export class CarViewer {
  readonly car: Car;
  /** 0 → 1 fade-up used by the hero entrance */
  readonly reveal = { value: 1 };
  /** extra orbit applied on top of the goal (scroll choreography, pointer parallax) */
  readonly offset = { az: 0, el: 0, dist: 0 };

  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  // a generous near plane keeps depth precision high, even on 16-bit depth buffers
  private camera = new THREE.PerspectiveCamera(27, 1, 1, 150);
  private env: THREE.WebGLRenderTarget;
  private goal = { az: 0, el: 0, dist: 8, fit: 6, tx: 0, ty: 0.5, tz: 0, px: 0, py: 0 };
  private cur = { az: 0, el: 0, dist: 8, fit: 6, tx: 0, ty: 0.5, tz: 0, px: 0, py: 0 };
  private drag = { az: 0, el: 0 };
  private pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  private bars: THREE.Mesh[] = [];
  private glows: THREE.Sprite[] = [];
  private paint: PaintId;
  private paintTween = { t: 1 };
  private running = false;
  private halted = false;
  private disposed = false;
  private elapsed = 0;
  private width = 1;
  private height = 1;
  private frameCallbacks = new Set<() => void>();
  private v = new THREE.Vector3();
  private n = new THREE.Vector3();
  private ro: ResizeObserver;
  private mirror: THREE.Object3D | null = null;
  private shadow: THREE.Object3D | null = null;
  private perf = { frames: 0, total: 0, level: 0, warmup: 3, terrible: 0 };
  /** while held, nothing is drawn (the hero waits behind the preloader) */
  hold = false;
  private slowCallbacks = new Set<() => void>();
  readonly cinematic: boolean;

  constructor(
    private canvas: HTMLCanvasElement,
    options: ViewerOptions = {},
  ) {
    this.cinematic = options.cinematic ?? false;
    this.paint = options.paint ?? 'argento';
    // ?forcegl keeps full quality regardless of frame rate (useful when testing on software renderers)
    if (new URLSearchParams(location.search).has('forcegl')) this.perf.level = 3;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.6;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setClearColor(0x030303, 1);

    this.env = createEnvironment(this.renderer, 'studio');
    this.scene.environment = this.env.texture;
    this.scene.background = new THREE.Color(0x030303);

    const key = new THREE.PointLight(0xffffff, 14, 60);
    key.position.set(4.5, 2.5, 4.5);
    this.scene.add(key);

    this.car = createCar(this.paint);
    this.scene.add(this.car.group);

    this.buildFloor(options.reflections ?? true);
    this.buildGlows();
    if (this.cinematic) this.buildStreaks();

    this.setView(options.view ?? 'quarter', true);
    this.resize();
    this.renderer.compile(this.scene, this.camera);

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas);
    window.addEventListener('pointermove', this.onPointer, { passive: true });
    gsap.ticker.add(this.tick);
  }

  /* ---------------- public api ---------------- */

  start() {
    if (!this.halted) this.running = true;
  }
  /** Stop for good (used when a device is too slow for the hero film loop). */
  halt() {
    this.halted = true;
    this.running = false;
  }
  stop() {
    this.running = false;
  }
  get currentPaint() {
    return this.paint;
  }

  setView(id: ViewId, immediate = false) {
    const v = VIEWS[id];
    // travel the short way round, and release any manual orbit
    let az = v.az;
    const base = immediate ? az : this.cur.az + this.drag.az;
    while (az - base > Math.PI) az -= Math.PI * 2;
    while (az - base < -Math.PI) az += Math.PI * 2;
    const next = { az, el: v.el, dist: v.dist, fit: v.fit, tx: v.target[0], ty: v.target[1], tz: v.target[2], px: v.pan?.[0] ?? 0, py: v.pan?.[1] ?? 0 };
    if (immediate) {
      Object.assign(this.goal, next);
      Object.assign(this.cur, next);
      this.drag.az = 0;
      this.drag.el = 0;
      return;
    }
    this.cur.az += this.drag.az;
    this.cur.el += this.drag.el;
    this.drag.az = 0;
    this.drag.el = 0;
    Object.assign(this.goal, { ...this.cur });
    gsap.to(this.goal, { ...next, duration: 1.6, ease: 'power3.inOut', overwrite: true });
  }

  orbit(dx: number, dy: number) {
    this.drag.az -= dx * 0.006;
    this.drag.el = THREE.MathUtils.clamp(this.drag.el + dy * 0.004, -0.25 - this.goal.el, 1.3 - this.goal.el);
  }

  setPaint(id: PaintId) {
    if (id === this.paint) return;
    const from = this.paint;
    this.paint = id;
    gsap.killTweensOf(this.paintTween);
    this.paintTween.t = 0;
    gsap.to(this.paintTween, { t: 1, duration: 1.1, ease: 'power2.inOut', onUpdate: () => this.car.blendPaint(from, id, this.paintTween.t) });
  }

  /** Fires once if the device cannot hold a usable frame rate even at reduced quality. */
  onSlow(cb: () => void) {
    this.slowCallbacks.add(cb);
    return () => {
      this.slowCallbacks.delete(cb);
    };
  }

  onFrame(cb: () => void) {
    this.frameCallbacks.add(cb);
    return () => {
      this.frameCallbacks.delete(cb);
    };
  }

  /** Canvas-space pixel position of a named point on the car. */
  project(id: HotspotId, out: { x: number; y: number; visible: boolean }) {
    const h = this.car.hotspots[id];
    this.v.copy(h.position);
    this.n.copy(this.camera.position).sub(this.v).normalize();
    const facing = this.n.dot(h.normal);
    this.v.project(this.camera);
    out.x = (this.v.x * 0.5 + 0.5) * this.width;
    out.y = (-this.v.y * 0.5 + 0.5) * this.height;
    out.visible = facing > 0.12 && this.v.z < 1;
    return out;
  }

  dispose() {
    this.disposed = true;
    gsap.ticker.remove(this.tick);
    this.ro.disconnect();
    window.removeEventListener('pointermove', this.onPointer);
    this.car.dispose();
    this.env.dispose();
    this.renderer.dispose();
  }

  /* ---------------- scene ---------------- */

  private buildFloor(reflect: boolean) {
    if (reflect) {
      const mirror = new Reflector(new THREE.PlaneGeometry(120, 120), {
        textureWidth: 1024,
        textureHeight: 1024,
        color: 0x7a7a7a,
        clipBias: 0.002,
      });
      mirror.rotation.x = -Math.PI / 2;
      this.scene.add(mirror);
      this.mirror = mirror;
    } else {
      const base = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshBasicMaterial({ color: 0x050505, toneMapped: false }));
      base.rotation.x = -Math.PI / 2;
      this.scene.add(base);
    }
    // radial fall-off into black, computed in the shader (a texture here shimmers at grazing angles)
    const fade = new THREE.Mesh(
      new THREE.PlaneGeometry(22, 22),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4,
        uniforms: { uPool: { value: reflect ? 0 : 1 } },
        vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: /* glsl */ `
          varying vec2 vUv;
          uniform float uPool;
          void main() {
            float d = clamp(length(vUv - 0.5) * 2.0, 0.0, 1.0);
            float veil = d < 0.5 ? mix(0.05, 0.4, d * 2.0) : mix(0.4, 1.0, (d - 0.5) * 2.0);
            vec3 pool = mix(vec3(0.085), vec3(0.0118), smoothstep(0.0, 0.75, d));
            gl_FragColor = mix(vec4(vec3(0.0118), veil), vec4(pool, 1.0), uPool);
          }`,
      }),
    );
    fade.rotation.x = -Math.PI / 2;
    fade.position.y = 0.012;
    // layer 1 = "main camera only": keeps these overlays out of the mirror pass
    fade.layers.set(1);
    this.camera.layers.enable(1);
    this.scene.add(fade);
    const rest = new THREE.Mesh(new THREE.RingGeometry(10.9, 100, 48), new THREE.MeshBasicMaterial({ color: 0x030303, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    rest.rotation.x = -Math.PI / 2;
    rest.position.y = 0.012;
    rest.layers.set(1);
    this.scene.add(rest);
    {
      // contact shadow (stands in for the mirror when reflections are off)
      const s = document.createElement('canvas');
      s.width = s.height = 128;
      const sx = s.getContext('2d')!;
      const sg = sx.createRadialGradient(64, 64, 0, 64, 64, 64);
      sg.addColorStop(0, 'rgba(0,0,0,0.95)');
      sg.addColorStop(0.6, 'rgba(0,0,0,0.6)');
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      sx.fillStyle = sg;
      sx.fillRect(0, 0, 128, 128);
      const shadow = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(s), transparent: true, depthWrite: false }));
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.016;
      shadow.visible = !reflect;
      this.scene.add(shadow);
      this.shadow = shadow;
    }
  }

  private sprite(rgb: string) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, `rgba(${rgb},0.9)`);
    g.addColorStop(0.2, `rgba(${rgb},0.35)`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  /** cheap stand-in for bloom on the lamps */
  private buildGlows() {
    const white = this.sprite('255,246,236');
    const red = this.sprite('255,30,14');
    const add = (map: THREE.Texture, x: number, y: number, z: number, sx: number, sy: number) => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.85 }));
      s.position.set(x, y, z);
      s.scale.set(sx, sy, 1);
      this.scene.add(s);
      this.glows.push(s);
    };
    for (const side of [1, -1]) {
      add(white, 1.95, 0.6, side * 0.62, 1.5, 0.5);
      add(red, -2.2, 0.66, side * 0.55, 1.6, 0.5);
    }
    add(red, -2.36, 0.66, 0, 2.2, 0.45);
  }

  private buildStreaks() {
    const glow = (() => {
      const c = document.createElement('canvas');
      c.width = 4;
      c.height = 64;
      const ctx = c.getContext('2d')!;
      const g = ctx.createLinearGradient(0, 0, 0, 64);
      g.addColorStop(0, 'rgba(255,30,14,0)');
      g.addColorStop(0.5, 'rgba(255,30,14,0.55)');
      g.addColorStop(1, 'rgba(255,30,14,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 4, 64);
      return new THREE.CanvasTexture(c);
    })();
    const defs: Array<[number, number, number, boolean]> = [
      [0.9, -7, 1, false],
      [1.55, -8.5, 0.7, false],
      [0.35, -6.4, 0.8, false],
      [2.6, -10, 0.5, true],
      [0.62, 6.5, 0.9, false],
      [1.9, 8, 0.5, true],
    ];
    for (const [y, z, power, white] of defs) {
      const m = new THREE.MeshBasicMaterial();
      if (white) m.color.setRGB(2.2 * power, 2.1 * power, 2 * power);
      else m.color.setRGB(6 * power, 0.07 * power, 0.02 * power);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(26, 0.022, 0.022), m);
      bar.position.set(0, y, z);
      bar.userData.speed = 5 + Math.random() * 6;
      bar.userData.offset = Math.random() * 80;
      this.scene.add(bar);
      this.bars.push(bar);
      if (!white) {
        const halo = new THREE.Mesh(
          new THREE.PlaneGeometry(26, 0.5),
          new THREE.MeshBasicMaterial({ map: glow, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.8 * power }),
        );
        halo.rotation.y = z > 0 ? Math.PI : 0;
        bar.add(halo);
      }
    }
  }

  /* ---------------- loop ---------------- */

  private resize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.width = w;
    this.height = h;
    let dpr = this.perf.level > 0 ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    if (w * h * dpr * dpr > 4_200_000) dpr = Math.max(1, Math.sqrt(4_200_000 / (w * h)));
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  /** Adaptive quality: shed the mirror pass and retina pixels before giving up on live rendering. */
  private watchPerformance(deltaMs: number) {
    const p = this.perf;
    if (p.level >= 2) return;
    if (p.warmup > 0) {
      p.warmup--; // first frames include shader warm-up
      return;
    }
    if (deltaMs > 250) {
      // clearly not a device for real-time 3D: bail out fast
      if (++p.terrible >= 3) {
        p.level = 2;
        for (const cb of this.slowCallbacks) cb();
      }
      return;
    }
    p.frames++;
    p.total += deltaMs;
    if (p.frames < 24) return;
    const avg = p.total / p.frames;
    p.frames = 0;
    p.total = 0;
    if (avg < 48) return;
    p.level++;
    if (p.level === 1) {
      if (this.mirror) this.mirror.visible = false;
      if (this.shadow) this.shadow.visible = true;
      this.resize();
    } else {
      for (const cb of this.slowCallbacks) cb();
    }
  }

  private onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    this.pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    this.pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  };

  private tick = (_t: number, deltaMs: number) => {
    if (this.disposed || !this.running || this.hold || document.hidden) return;
    const dt = Math.min(0.05, deltaMs / 1000);
    this.elapsed += dt;
    const t = this.elapsed;
    this.watchPerformance(deltaMs);

    const k = 1 - Math.exp(-dt * 6);
    const c = this.cur;
    const g = this.goal;
    c.az += (g.az - c.az) * k;
    c.el += (g.el - c.el) * k;
    c.dist += (g.dist - c.dist) * k;
    c.fit += (g.fit - c.fit) * k;
    c.tx += (g.tx - c.tx) * k;
    c.ty += (g.ty - c.ty) * k;
    c.tz += (g.tz - c.tz) * k;
    c.px += (g.px - c.px) * k;
    c.py += (g.py - c.py) * k;
    const kp = 1 - Math.exp(-dt * 3);
    this.pointer.x += (this.pointer.tx - this.pointer.x) * kp;
    this.pointer.y += (this.pointer.ty - this.pointer.y) * kp;

    const drift = this.cinematic ? 1 : 0.35;
    const az = c.az + this.drag.az + this.offset.az + Math.sin(t * 0.21) * 0.035 * drift + this.pointer.x * 0.05;
    const el = Math.max(0.012, c.el + this.drag.el + this.offset.el - this.pointer.y * 0.012);
    // widen the shot on narrow screens so the whole car stays in frame
    const halfH = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const need = c.fit / 2 / (halfH * this.camera.aspect);
    const dist = Math.max(c.dist, need) + this.offset.dist + Math.sin(t * 0.17) * 0.12 * drift + (1 - this.reveal.value) * 2.2;

    this.camera.position.set(c.tx + dist * Math.cos(el) * Math.cos(az), c.ty + dist * Math.sin(el), c.tz + dist * Math.cos(el) * Math.sin(az));
    this.camera.lookAt(c.tx, c.ty, c.tz);
    // pan in screen space (only when the frame is wide enough to spare the room)
    const wide = THREE.MathUtils.clamp((this.camera.aspect - 1.1) / 0.5, 0, 1);
    if (wide > 0 && (c.px || c.py)) {
      this.camera.translateX(-c.px * wide);
      this.camera.translateY(c.py * wide);
    }

    // sweep the studio lights along the body
    this.scene.environmentRotation.y = Math.sin(t * 0.13) * 0.5 * drift;

    const lamps = THREE.MathUtils.smoothstep(this.reveal.value, 0.35, 0.6) * (this.reveal.value < 0.75 && Math.sin(t * 40) > 0.6 ? 0.4 : 1);
    this.car.setLamps(lamps);
    for (const s of this.glows) (s.material as THREE.SpriteMaterial).opacity = 0.85 * lamps;
    this.renderer.toneMappingExposure = 1.6 * Math.min(1, this.reveal.value * 1.4);

    for (const bar of this.bars) {
      const span = 90;
      const x = ((t * bar.userData.speed + bar.userData.offset) % span) - span / 2;
      bar.position.x = -x;
    }

    this.renderer.render(this.scene, this.camera);
    for (const cb of this.frameCallbacks) cb();
  };
}
