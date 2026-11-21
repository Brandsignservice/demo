import * as THREE from 'three';
import gsap from 'gsap';
import { createWatch, type AnchorId, type Watch } from './createWatch';
import { createStudioEnvironment } from './environment';
import type { FinishId } from './finishes';

/**
 * WatchStage renders ONE watch on a fixed, full-viewport canvas and flies it
 * between "slots" — ordinary DOM elements placed in the page layout. Each slot
 * describes how the watch should sit inside it (rotation + fit). As the page
 * scrolls, the stage blends between the nearest slots, so the product travels
 * through the story without ever duplicating WebGL contexts.
 */

export interface SlotPose {
  rx: number;
  ry: number;
  rz: number;
  /** case diameter as a fraction of the slot width / height (the smaller wins) */
  fitW: number;
  fitH: number;
  /** multiplier for pointer parallax and idle float */
  parallax: number;
  float: number;
}

export interface SlotHandle {
  el: HTMLElement;
  pose: SlotPose;
  remove: () => void;
}

export interface ProjectedAnchor {
  x: number;
  y: number;
  visible: boolean;
}

const CASE_DIAMETER = 2.08;
const FOV = 24;
const CAMERA_Z = 14;

export class WatchStage {
  readonly watch: Watch;
  /** 0 → 1, driven by the hero entrance timeline */
  readonly intro = { value: 0 };
  /** user rotation, driven by the showcase drag handler */
  readonly drag = { yaw: 0, pitch: 0 };
  /** additive yaw used for the finish-change flourish */
  readonly spin = { value: 0 };

  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  private envTarget: THREE.WebGLRenderTarget;
  private slots: SlotHandle[] = [];
  private frameCallbacks = new Set<() => void>();
  private width = 1;
  private height = 1;
  private pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  private cur = { x: 0, y: 0, size: 0, rx: 0, ry: 0, rz: 0 };
  private hasPose = false;
  private rendered = false;
  private finish: FinishId;
  private finishTween = { t: 1 };
  private lastMinute = -1;
  private elapsed = 0;
  private disposed = false;
  private v = new THREE.Vector3();
  private n = new THREE.Vector3();

  constructor(
    private canvas: HTMLCanvasElement,
    finish: FinishId = 'ember',
  ) {
    this.finish = finish;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setClearColor(0x000000, 0);

    this.envTarget = createStudioEnvironment(this.renderer, 'ember');
    this.scene.environment = this.envTarget.texture;

    const key = new THREE.DirectionalLight(0xfff0de, 1.7);
    key.position.set(-4, 6, 9);
    this.scene.add(key);
    const rim = new THREE.PointLight(0xff5a1f, 70, 40);
    rim.position.set(6, 1.5, -3);
    this.scene.add(rim);
    const fill = new THREE.PointLight(0x9db8ff, 14, 40);
    fill.position.set(-7, -2, 2);
    this.scene.add(fill);

    this.camera.position.set(0, 0, CAMERA_Z);

    this.watch = createWatch(finish);
    this.watch.group.rotation.order = 'YXZ';
    this.watch.group.visible = false;
    this.scene.add(this.watch.group);

    this.resize();
    this.renderer.compile(this.scene, this.camera);

    window.addEventListener('resize', this.resize);
    window.addEventListener('pointermove', this.onPointer, { passive: true });
    gsap.ticker.add(this.tick);
  }

  /* ---------------------------------------------------------------- */

  registerSlot(el: HTMLElement, pose: SlotPose): SlotHandle {
    const handle: SlotHandle = {
      el,
      pose,
      remove: () => {
        this.slots = this.slots.filter((s) => s !== handle);
      },
    };
    this.slots.push(handle);
    return handle;
  }

  onFrame(cb: () => void) {
    this.frameCallbacks.add(cb);
    return () => {
      this.frameCallbacks.delete(cb);
    };
  }

  get currentFinish() {
    return this.finish;
  }

  setFinish(id: FinishId, flourish = true) {
    if (id === this.finish) return;
    const from = this.finish;
    this.finish = id;
    gsap.killTweensOf(this.finishTween);
    this.finishTween.t = 0;
    gsap.to(this.finishTween, {
      t: 1,
      duration: 0.9,
      ease: 'power2.inOut',
      onUpdate: () => this.watch.blendFinish(from, id, this.finishTween.t),
    });
    if (flourish) {
      gsap.to(this.spin, {
        value: Math.round(this.spin.value / (Math.PI * 2)) * Math.PI * 2 + Math.PI * 2,
        duration: 1.5,
        ease: 'power3.inOut',
        overwrite: true,
      });
    }
  }

  /** Project a named point on the watch to viewport pixels. */
  project(id: AnchorId, out: ProjectedAnchor) {
    const anchor = this.watch.anchors[id];
    const group = this.watch.group;
    this.v.copy(anchor.position);
    group.localToWorld(this.v);
    this.n.copy(anchor.normal).applyQuaternion(group.quaternion);
    const facing = this.n.dot(this.camera.position.clone().sub(this.v).normalize());
    this.v.project(this.camera);
    out.x = (this.v.x * 0.5 + 0.5) * this.width;
    out.y = (-this.v.y * 0.5 + 0.5) * this.height;
    out.visible = this.rendered && facing > 0.08;
    return out;
  }

  dispose() {
    this.disposed = true;
    gsap.ticker.remove(this.tick);
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('pointermove', this.onPointer);
    this.watch.dispose();
    this.envTarget.dispose();
    this.renderer.dispose();
  }

  /* ---------------------------------------------------------------- */

  private resize = () => {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.width = w;
    this.height = h;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    // keep the fill-rate sane on very large displays
    if (w * h * dpr * dpr > 5_500_000) dpr = Math.max(1, Math.sqrt(5_500_000 / (w * h)));
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  };

  private onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    this.pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    this.pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  };

  private tick = (_time: number, deltaMs: number) => {
    if (this.disposed || document.hidden) return;
    const dt = Math.min(0.05, deltaMs / 1000);
    this.elapsed += dt;
    const viewH = window.innerHeight;

    let W = 0;
    let x = 0;
    let y = 0;
    let size = 0;
    let rx = 0;
    let ry = 0;
    let rz = 0;
    let par = 0;
    let flt = 0;

    for (const slot of this.slots) {
      const r = slot.el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const cy = r.top + r.height / 2;
      const d = Math.abs(cy - viewH / 2) / viewH;
      const fall = Math.max(0, 1 - d / 1.2);
      if (fall <= 0) continue;
      const w = (fall * fall) / (d * d + 0.004);
      const p = slot.pose;
      W += w;
      x += w * (r.left + r.width / 2);
      y += w * cy;
      size += w * Math.min(r.width * p.fitW, r.height * p.fitH);
      rx += w * p.rx;
      ry += w * p.ry;
      rz += w * p.rz;
      par += w * p.parallax;
      flt += w * p.float;
    }

    const group = this.watch.group;
    if (W < 1e-6) {
      if (this.rendered) {
        this.renderer.clear();
        this.rendered = false;
        group.visible = false;
        this.hasPose = false;
        for (const cb of this.frameCallbacks) cb();
      }
      return;
    }
    x /= W;
    y /= W;
    size /= W;
    rx /= W;
    ry /= W;
    rz /= W;
    par /= W;
    flt /= W;

    const c = this.cur;
    if (!this.hasPose) {
      c.x = x;
      c.y = y;
      c.size = size;
      c.rx = rx;
      c.ry = ry;
      c.rz = rz;
      this.hasPose = true;
    } else {
      const kp = 1 - Math.exp(-dt * 16);
      const kr = 1 - Math.exp(-dt * 7);
      c.x += (x - c.x) * kp;
      c.y += (y - c.y) * kp;
      c.size += (size - c.size) * kp;
      c.rx += (rx - c.rx) * kr;
      c.ry += (ry - c.ry) * kr;
      c.rz += (rz - c.rz) * kr;
    }

    const ptr = this.pointer;
    const kPtr = 1 - Math.exp(-dt * 4);
    ptr.x += (ptr.tx - ptr.x) * kPtr;
    ptr.y += (ptr.ty - ptr.y) * kPtr;

    // screen px -> world units on the z = 0 plane
    const k = (2 * CAMERA_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2))) / this.height;
    const intro = this.intro.value;
    const inv = 1 - intro;
    const t = this.elapsed;

    group.visible = true;
    group.position.set(
      (c.x - this.width / 2) * k,
      -(c.y - this.height / 2) * k + Math.sin(t * 0.9) * 0.06 * flt - inv * 0.9,
      0,
    );
    group.scale.setScalar(((c.size * k) / CASE_DIAMETER) * (0.86 + 0.14 * intro));
    group.rotation.set(
      c.rx + ptr.y * 0.1 * par + Math.sin(t * 0.7) * 0.025 * flt + this.drag.pitch + inv * 0.55,
      c.ry + ptr.x * 0.22 * par + Math.sin(t * 0.5) * 0.05 * flt + this.drag.yaw + this.spin.value - inv * 1.9,
      c.rz + Math.sin(t * 0.6 + 1) * 0.012 * flt,
    );

    this.renderer.toneMappingExposure = 1.05 * Math.min(1, intro * 1.6);
    this.watch.setScreenPower(THREE.MathUtils.smoothstep(intro, 0.45, 0.95));

    const now = new Date();
    if (now.getMinutes() !== this.lastMinute) {
      this.lastMinute = now.getMinutes();
      this.watch.setTime(now);
    }
    this.watch.setSeconds(now.getSeconds() + now.getMilliseconds() / 1000);

    this.renderer.render(this.scene, this.camera);
    this.rendered = true;
    for (const cb of this.frameCallbacks) cb();
  };
}
