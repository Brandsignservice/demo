/**
 * Dev-only render studio. `npm run render:stills` drives this page with
 * Playwright to bake the photography in /public/images from the procedural car.
 */
import '@fontsource/barlow-condensed/600.css';
import '@fontsource/barlow-condensed/700-italic.css';
import '@fontsource/barlow-condensed/800-italic.css';
import '@fontsource/barlow-condensed/500.css';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { createCar, type PaintId } from '../lib/car/createCar';
import { createCockpit } from '../lib/car/createCockpit';
import { createEngine } from '../lib/car/createEngine';
import { createEnvironment } from '../lib/car/environment';
import { SHOTS } from './shots';

const q = new URLSearchParams(location.search);
const W = Number(q.get('w') ?? 1600);
const H = Number(q.get('h') ?? 900);
const shot = SHOTS[q.get('shot') ?? 'debug'] ?? SHOTS.debug;

await Promise.all(
  ['500 20px "Barlow Condensed"', '600 20px "Barlow Condensed"', 'italic 700 20px "Barlow Condensed"', 'italic 800 20px "Barlow Condensed"'].map((f) =>
    document.fonts.load(f),
  ),
);

const canvas = document.createElement('canvas');
document.body.appendChild(canvas);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = shot.exposure ?? 1;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, W / H, 0.05, 300);
const env = createEnvironment(renderer, shot.env ?? 'studio');
scene.environment = env.texture;

const paint = (q.get('paint') as PaintId) ?? shot.paint ?? 'argento';
const car = shot.subject && shot.subject !== 'car' ? null : createCar(paint);
if (car) scene.add(car.group);
if (shot.subject === 'cockpit') scene.add(createCockpit().group);
if (shot.subject === 'engine') scene.add(createEngine());

const active = shot.build({ scene, camera, car, renderer, q, THREE, W, H }) ?? camera;

if (q.get('alpha') === '1') {
  document.documentElement.style.background = document.body.style.background = 'transparent';
  renderer.render(scene, active);
} else {
  // supersampled target so bloom + fine lines stay clean
  const ss = Number(q.get('ss') ?? 2);
  const target = new THREE.WebGLRenderTarget(W * ss, H * ss, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, target);
  composer.setSize(W, H);
  composer.setPixelRatio(ss);
  composer.addPass(new RenderPass(scene, active));
  const bloom = q.get('bloom') === '0' ? { strength: 0, radius: 0, threshold: 9 } : (shot.bloom ?? { strength: 0.32, radius: 0.6, threshold: 1.6 });
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), bloom.strength, bloom.radius, bloom.threshold));
  composer.addPass(new OutputPass());
  composer.render();
}
(window as unknown as { __done: boolean }).__done = true;
