import type * as THREE_NS from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import type { Car, PaintId } from '../lib/car/createCar';
import type { EnvId } from '../lib/car/environment';

export interface ShotContext {
  scene: THREE_NS.Scene;
  camera: THREE_NS.PerspectiveCamera;
  car: Car | null;
  renderer: THREE_NS.WebGLRenderer;
  q: URLSearchParams;
  THREE: typeof THREE_NS;
  W: number;
  H: number;
}

export interface Shot {
  paint?: PaintId;
  env?: EnvId;
  exposure?: number;
  subject?: 'car' | 'cockpit' | 'engine';
  bloom?: { strength: number; radius: number; threshold: number };
  build: (ctx: ShotContext) => THREE_NS.Camera | void;
}

type V3 = [number, number, number];

function look(ctx: ShotContext, from: V3, to: V3, fov = 30) {
  ctx.camera.fov = fov;
  ctx.camera.position.set(...from);
  ctx.camera.lookAt(...to);
  ctx.camera.updateProjectionMatrix();
}

/** Polished studio floor: planar reflection that falls away into black. */
function floor(ctx: ShotContext, strength = 0.42, y = 0, falloff = 9) {
  const { THREE, scene, W, H } = ctx;
  const g = Math.round(strength * 255);
  const mirror = new Reflector(new THREE.PlaneGeometry(300, 300), {
    textureWidth: Math.min(4096, W * 2),
    textureHeight: Math.min(4096, H * 2),
    color: (g << 16) | (g << 8) | g,
    clipBias: 0.002,
    multisample: 4,
  });
  mirror.rotation.x = -Math.PI / 2;
  mirror.position.y = y;
  scene.add(mirror);

  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const cx = c.getContext('2d')!;
  const grad = cx.createRadialGradient(256, 256, 0, 256, 256, 256);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(0.45, 'rgba(0,0,0,0.25)');
  grad.addColorStop(1, 'rgba(0,0,0,1)');
  cx.fillStyle = grad;
  cx.fillRect(0, 0, 512, 512);
  const fade = new THREE.Mesh(
    new THREE.PlaneGeometry(falloff * 2, falloff * 2),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }),
  );
  fade.rotation.x = -Math.PI / 2;
  fade.position.y = y + 0.003;
  scene.add(fade);
  const rest = new THREE.Mesh(new THREE.RingGeometry(falloff * 0.99, 200, 64), new THREE.MeshBasicMaterial({ color: 0x000000 }));
  rest.rotation.x = -Math.PI / 2;
  rest.position.y = y + 0.003;
  scene.add(rest);
}

/** Long emissive bars — the red light streaks behind the car. They bloom. */
function streaks(ctx: ShotContext, list: Array<{ at: V3; len: number; color?: 'red' | 'white'; power?: number; thick?: number; yaw?: number }>) {
  const { THREE, scene } = ctx;
  for (const s of list) {
    const m = new THREE.MeshBasicMaterial();
    const p = s.power ?? 5;
    if ((s.color ?? 'red') === 'red') m.color.setRGB(1 * p, 0.012 * p, 0.004 * p);
    else m.color.setRGB(p, 0.97 * p, 0.94 * p);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(s.len, s.thick ?? 0.03, s.thick ?? 0.03), m);
    mesh.position.set(...s.at);
    mesh.rotation.y = s.yaw ?? 0;
    scene.add(mesh);
  }
}

function rim(ctx: ShotContext, color: number, intensity: number, at: V3) {
  const l = new ctx.THREE.PointLight(color, intensity, 60);
  l.position.set(...at);
  ctx.scene.add(l);
}

const BACK_STREAKS = (z: number, sign = 1) => [
  { at: [0.5, 0.9, z] as V3, len: 40, power: 7 },
  { at: [-2, 1.55, z - 1.5 * sign] as V3, len: 40, power: 4, thick: 0.02 },
  { at: [3, 0.35, z + 0.6 * sign] as V3, len: 40, power: 5, thick: 0.02 },
  { at: [0, 2.6, z - 3 * sign] as V3, len: 40, color: 'white' as const, power: 2.2, thick: 0.015 },
];

export const SHOTS: Record<string, Shot> = {
  debug: {
    build: (ctx) => {
      const { q } = ctx;
      const from = (q.get('from') ?? '5.5,1.6,5').split(',').map(Number) as V3;
      const to = (q.get('to') ?? '0,0.5,0').split(',').map(Number) as V3;
      look(ctx, from, to, Number(q.get('fov') ?? 30));
      floor(ctx);
    },
  },

  /* ---------------- hero ---------------- */
  hero: {
    exposure: 1.7,
    build: (ctx) => {
      look(ctx, [5.0, 0.66, 3.5], [0.3, 0.52, -0.05], 27);
      floor(ctx, 0.5);
      streaks(ctx, BACK_STREAKS(-7));
      rim(ctx, 0xffffff, 14, [4.5, 2.5, 4.5]);
    },
  },
  'hero-mobile': {
    exposure: 1.7,
    build: (ctx) => {
      look(ctx, [13.6, 1.5, 3.1], [0, -0.3, 0], 27);
      floor(ctx, 0.5);
      streaks(ctx, BACK_STREAKS(-7));
      rim(ctx, 0xffffff, 14, [6, 2.5, 4]);
    },
  },

  /* ---------------- the machine ---------------- */
  machine: {
    exposure: 1.3,
    build: (ctx) => {
      look(ctx, [0.05, 0.62, 10.2], [0.05, 0.52, 0], 24);
      floor(ctx, 0.5, 0, 11);
      streaks(ctx, [
        { at: [0, 1.5, -6], len: 60, power: 6 },
        { at: [0, 0.45, -5], len: 60, power: 3, thick: 0.02 },
      ]);
      rim(ctx, 0xff1a0a, 40, [-5, 1.5, -3]);
    },
  },

  /* ---------------- showcase fallback views ---------------- */
  'view-front': { exposure: 1.3, build: (ctx) => (look(ctx, [9.2, 0.7, 0.001], [0, 0.55, 0], 22), floor(ctx, 0.4)) },
  'view-quarter': { exposure: 1.3, build: (ctx) => (look(ctx, [6.2, 1.5, 5.0], [0, 0.48, 0], 26), floor(ctx, 0.4)) },
  'view-profile': { exposure: 1.3, build: (ctx) => (look(ctx, [0, 0.75, 11], [0, 0.5, 0], 24), floor(ctx, 0.4)) },
  'view-rear': { exposure: 1.3, build: (ctx) => (look(ctx, [-6.6, 1.5, 4.4], [0, 0.5, 0], 26), floor(ctx, 0.4)) },
  'view-top': {
    exposure: 1.2,
    build: (ctx) => {
      ctx.camera.up.set(0, 0, -1);
      look(ctx, [0, 13, 0.001], [0, 0, 0], 24);
      floor(ctx, 0.2);
    },
  },

  /* ---------------- aerodynamics ---------------- */
  'aero-top': {
    exposure: 1.2,
    bloom: { strength: 0.2, radius: 0.5, threshold: 1.8 },
    build: (ctx) => {
      // orthographic plan view: 6.6 m × (6.6 / aspect) m, nose to the right
      const { THREE, W, H } = ctx;
      const halfW = 3.3;
      const halfH = (halfW * H) / W;
      const cam = new THREE.OrthographicCamera(-halfW, halfW, halfH, -halfH, 0.1, 50);
      cam.up.set(0, 0, -1);
      cam.position.set(0, 12, 0);
      cam.lookAt(0, 0, 0);
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0x050506, roughness: 0.75, metalness: 0.2 }));
      ground.rotation.x = -Math.PI / 2;
      ctx.scene.add(ground);
      return cam;
    },
  },
  'detail-tail': {
    exposure: 1.2,
    bloom: { strength: 0.6, radius: 0.75, threshold: 1.3 },
    build: (ctx) => {
      look(ctx, [-4.9, 1.05, 2.5], [-1.75, 0.68, 0.15], 21);
      floor(ctx, 0.5);
      rim(ctx, 0xff1a0a, 30, [-3, 0.6, -4]);
    },
  },
  'detail-wheel': {
    exposure: 1.25,
    build: (ctx) => {
      look(ctx, [3.1, 0.48, 2.9], [1.32, 0.4, 0.8], 19);
      floor(ctx, 0.5);
      rim(ctx, 0xffffff, 1.4, [2.6, 0.5, 2.6]);
    },
  },
  'detail-nose': {
    exposure: 1.0,
    bloom: { strength: 0.45, radius: 0.7, threshold: 1.5 },
    build: (ctx) => {
      look(ctx, [4.7, 0.36, 1.75], [1.85, 0.47, 0.2], 22);
      floor(ctx, 0.55);
      streaks(ctx, [{ at: [-4, 0.8, -6], len: 40, power: 6 }]);
    },
  },
  'detail-intake': {
    exposure: 1.4,
    build: (ctx) => {
      look(ctx, [1.5, 1.05, 3.6], [-0.75, 0.56, 0.7], 22);
      floor(ctx, 0.4);
      rim(ctx, 0xff1a0a, 5, [-2.5, 0.5, 3]);
    },
  },
  'detail-deck': {
    exposure: 1.3,
    build: (ctx) => {
      look(ctx, [-3.6, 2.5, 1.9], [-0.9, 0.8, 0], 24);
      floor(ctx, 0.3);
    },
  },

  /* ---------------- invitation / philosophy ---------------- */
  invitation: {
    exposure: 1.55,
    bloom: { strength: 0.6, radius: 0.8, threshold: 1.3 },
    build: (ctx) => {
      look(ctx, [-5.6, 0.85, -2.9], [0.6, 0.55, 0.5], 30);
      floor(ctx, 0.55, 0, 13);
      streaks(ctx, [
        { at: [8, 0.75, 6], len: 60, power: 7, yaw: 0.08 },
        { at: [8, 1.6, 7], len: 60, power: 4, thick: 0.02, yaw: 0.08 },
        { at: [8, 0.3, -7], len: 60, power: 5, thick: 0.02, yaw: -0.06 },
        { at: [8, 2.4, -9], len: 60, color: 'white', power: 2, thick: 0.015, yaw: -0.06 },
      ]);
    },
  },
  philosophy: {
    paint: 'nero',
    exposure: 1.35,
    bloom: { strength: 0.5, radius: 0.7, threshold: 1.4 },
    build: (ctx) => {
      look(ctx, [10.5, 0.5, 0.001], [0, 0.56, 0], 17);
      floor(ctx, 0.5);
    },
  },

  /* ---------------- gallery ---------------- */
  'gallery-1': {
    env: 'red',
    paint: 'rosso',
    exposure: 1.7,
    bloom: { strength: 0.55, radius: 0.75, threshold: 1.3 },
    build: (ctx) => {
      look(ctx, [-5.6, 1.25, 3.7], [-0.3, 0.55, 0], 27);
      floor(ctx, 0.5);
    },
  },
  'gallery-2': {
    env: 'tunnel',
    paint: 'nero',
    exposure: 1.5,
    build: (ctx) => {
      look(ctx, [0.4, 0.5, 8.6], [0.4, 0.55, 0], 28);
      floor(ctx, 0.6, 0, 14);
      streaks(ctx, [
        { at: [0, 0.9, -4], len: 80, power: 7 },
        { at: [0, 1.7, -4.5], len: 80, color: 'white', power: 3, thick: 0.02 },
        { at: [0, 0.3, -3.6], len: 80, power: 4, thick: 0.02 },
      ]);
    },
  },
  'gallery-3': {
    exposure: 1.3,
    bloom: { strength: 0.5, radius: 0.7, threshold: 1.4 },
    build: (ctx) => {
      look(ctx, [8.6, 0.42, 0.001], [0, 0.62, 0], 24);
      floor(ctx, 0.55);
      streaks(ctx, [
        { at: [-8, 1.3, 0], len: 30, power: 6, yaw: Math.PI / 2 },
        { at: [-9, 2.4, 0], len: 30, power: 3, thick: 0.02, yaw: Math.PI / 2 },
      ]);
    },
  },
  'gallery-4': {
    paint: 'rosso',
    exposure: 1.25,
    build: (ctx) => {
      look(ctx, [3.7, 5.2, 2.9], [0.0, 0.4, 0], 30);
      floor(ctx, 0.35);
    },
  },
  'gallery-5': {
    paint: 'nero',
    env: 'red',
    exposure: 1.35,
    bloom: { strength: 0.75, radius: 0.85, threshold: 1.15 },
    build: (ctx) => {
      look(ctx, [-8.4, 0.75, 0.001], [0, 0.62, 0], 24);
      floor(ctx, 0.6);
    },
  },
  'gallery-6': {
    env: 'tunnel',
    exposure: 1.45,
    bloom: { strength: 0.5, radius: 0.7, threshold: 1.4 },
    build: (ctx) => {
      look(ctx, [4.3, 0.3, -2.1], [1.2, 0.55, 0.1], 30);
      floor(ctx, 0.6);
      streaks(ctx, [{ at: [0, 1.1, 5], len: 80, power: 6 }]);
    },
  },
  'gallery-7': {
    paint: 'rosso',
    exposure: 1.3,
    build: (ctx) => {
      look(ctx, [-3.0, 0.5, 3.0], [-1.3, 0.42, 0.8], 20);
      floor(ctx, 0.5);
      rim(ctx, 0xffffff, 1.4, [-2.6, 0.5, 2.6]);
    },
  },
  'gallery-8': {
    exposure: 1.3,
    bloom: { strength: 0.5, radius: 0.7, threshold: 1.35 },
    build: (ctx) => {
      look(ctx, [-6.3, 2.3, -3.2], [-0.4, 0.5, 0], 26);
      floor(ctx, 0.45);
      streaks(ctx, [{ at: [6, 0.8, 6], len: 60, power: 6 }]);
    },
  },

  /* ---------------- engine ---------------- */
  engine: {
    subject: 'engine',
    exposure: 1.8,
    bloom: { strength: 0.25, radius: 0.5, threshold: 1.7 },
    build: (ctx) => {
      look(ctx, [1.3, 1.0, 1.55], [-0.14, 0.52, 0], 31);
      floor(ctx, 0.45, -0.06, 3);
      rim(ctx, 0xff1a0a, 4, [-1.5, 0.5, -1.2]);
      rim(ctx, 0xffffff, 3, [1.5, 1.6, 1.2]);
    },
  },

  /* ---------------- interior ---------------- */
  cockpit: {
    subject: 'cockpit',
    env: 'cockpit',
    exposure: 1.5,
    bloom: { strength: 0.35, radius: 0.6, threshold: 1.1 },
    build: (ctx) => {
      look(ctx, [-0.8, 1.05, 0.34], [0.1, 0.82, 0.24], 64);
      rim(ctx, 0xffffff, 2.0, [-0.6, 1.5, 0.4]);
    },
  },
  seats: {
    subject: 'cockpit',
    env: 'cockpit',
    exposure: 1.6,
    build: (ctx) => {
      look(ctx, [-0.02, 1.2, -0.95], [-0.82, 0.7, 0.22], 52);
      rim(ctx, 0xffffff, 3.2, [-0.3, 1.6, -0.2]);
      rim(ctx, 0xff1a0a, 0.5, [-1.4, 0.9, 0.9]);
    },
  },
  wheel: {
    subject: 'cockpit',
    env: 'cockpit',
    exposure: 1.6,
    bloom: { strength: 0.35, radius: 0.6, threshold: 1.1 },
    build: (ctx) => {
      look(ctx, [-0.68, 0.95, 0.56], [-0.16, 0.8, 0.34], 34);
      rim(ctx, 0xffffff, 0.8, [-0.6, 1.3, 0.7]);
    },
  },
  console: {
    subject: 'cockpit',
    env: 'cockpit',
    exposure: 1.7,
    bloom: { strength: 0.4, radius: 0.6, threshold: 1.1 },
    build: (ctx) => {
      look(ctx, [-0.62, 0.78, 0.2], [-0.36, 0.56, -0.01], 32);
      rim(ctx, 0xffffff, 0.5, [-0.4, 1.0, 0.3]);
    },
  },
};
