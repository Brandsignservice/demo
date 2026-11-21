import * as THREE from 'three';

export type EnvId = 'studio' | 'red' | 'tunnel' | 'cockpit';

/**
 * Automotive light studios, rendered to a PMREM cube. Long overhead strip
 * lights are what give a car body its sweeping highlight lines.
 */
export function createEnvironment(renderer: THREE.WebGLRenderer, id: EnvId = 'studio') {
  const scene = new THREE.Scene();
  const bin: Array<{ dispose: () => void }> = [];

  const room = new THREE.Mesh(new THREE.BoxGeometry(80, 80, 80), new THREE.MeshBasicMaterial({ color: 0x030304, side: THREE.BackSide }));
  bin.push(room.geometry, room.material as THREE.Material);
  scene.add(room);

  /** a rectangular light: centre, size (along x, along z or y), colour × intensity, facing the origin by default */
  const strip = (pos: [number, number, number], size: [number, number], rgb: [number, number, number], intensity: number, look: [number, number, number] = [0, 0, 0]) => {
    const g = new THREE.PlaneGeometry(size[0], size[1]);
    const m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    m.color.setRGB(rgb[0] * intensity, rgb[1] * intensity, rgb[2] * intensity);
    bin.push(g, m);
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(...pos);
    mesh.lookAt(...look);
    scene.add(mesh);
    return mesh;
  };

  const white: [number, number, number] = [1, 0.98, 0.96];
  const cool: [number, number, number] = [0.75, 0.85, 1];
  const red: [number, number, number] = [1, 0.05, 0.02];

  if (id === 'studio') {
    // three long overhead strips running the length of the car
    strip([0, 14, 0], [34, 2.2], white, 3.74, [0, 0, 0.001]);
    strip([0, 12, 9], [30, 1.3], white, 2.38);
    strip([0, 12, -9], [30, 1.3], white, 2.38);
    // low side blades for the flank highlight
    strip([0, 3.5, 20], [26, 0.9], cool, 1.70);
    strip([0, 3.5, -20], [26, 0.9], cool, 1.70);
    // red accents, front-left and rear-right
    strip([22, 2, -8], [1.2, 9], red, 4.76);
    strip([-22, 4, 10], [1.2, 12], red, 3.06);
    strip([24, 9, 6], [6, 6], white, 1.02);
    // broad, dim side fill so the flanks and wheel faces read
    strip([4, 5, 24], [34, 7], white, 0.42);
    strip([-4, 5, -24], [34, 7], white, 0.42);
  } else if (id === 'red') {
    strip([0, 14, 0], [30, 1.6], white, 3.06, [0, 0, 0.001]);
    strip([0, 10, 12], [30, 1], red, 3.40);
    strip([0, 10, -12], [30, 1], red, 3.40);
    strip([-22, 3, 0], [10, 8], red, 2.04);
    strip([22, 5, 0], [8, 3], white, 1.36);
    strip([0, 2.5, 22], [24, 0.7], red, 2.72);
  } else if (id === 'tunnel') {
    // transverse bars rushing overhead
    for (let i = -6; i <= 6; i++) {
      strip([i * 5, 11, 0], [0.7, 22], i % 3 === 0 ? red : white, i % 3 === 0 ? 4.1 : 2.7, [i * 5, 0, 0.001]);
    }
    strip([0, 3, 18], [50, 0.5], red, 2.04);
    strip([0, 3, -18], [50, 0.5], white, 1.36);
  } else {
    // cockpit: soft top light, warm screens, red ambient strips
    strip([0, 10, 2], [10, 8], white, 1.36, [0, 0, 0.001]);
    strip([6, 4, 10], [8, 5], cool, 0.85);
    strip([-8, 2, -6], [1, 8], red, 1.6);
    strip([10, 2, -10], [1, 8], red, 1.1);
    strip([-6, 8, 6], [8, 6], white, 1.6);
    strip([0, 3, -14], [12, 0.6], white, 1.36);
  }

  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(scene, id === 'cockpit' ? 0.06 : 0.025);
  pmrem.dispose();
  bin.forEach((d) => d.dispose());
  return target;
}
