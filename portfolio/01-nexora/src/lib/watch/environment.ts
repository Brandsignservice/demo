import * as THREE from 'three';

/**
 * A procedural photo-studio: softboxes and coloured strip lights rendered into
 * a PMREM cube so every metal surface on the watch has something beautiful to
 * reflect. No HDRI download required.
 */
export function createStudioEnvironment(renderer: THREE.WebGLRenderer, variant: 'ember' | 'chrome' = 'ember') {
  const scene = new THREE.Scene();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const room = new THREE.BoxGeometry(60, 60, 60);
  const roomMat = new THREE.MeshBasicMaterial({ color: variant === 'ember' ? 0x070708 : 0x0a0b0d, side: THREE.BackSide });
  geometries.push(room);
  materials.push(roomMat);
  scene.add(new THREE.Mesh(room, roomMat));

  const panel = (
    w: number,
    h: number,
    color: [number, number, number],
    intensity: number,
    position: [number, number, number],
  ) => {
    const g = new THREE.PlaneGeometry(w, h);
    const m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    m.color.setRGB(color[0] * intensity, color[1] * intensity, color[2] * intensity);
    geometries.push(g);
    materials.push(m);
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(...position);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
  };

  const warm: [number, number, number] = [1, 0.96, 0.9];
  const white: [number, number, number] = [1, 1, 1];
  const orange: [number, number, number] = [1, 0.3, 0.04];
  const cool: [number, number, number] = [0.6, 0.74, 1];

  // key softbox, top-front-left
  panel(11, 7, warm, 7, [-7, 13, 9]);
  // overhead strip for long, clean highlights on the bezel
  panel(22, 1.6, white, 9, [0, 16, -1]);
  // rim strips
  if (variant === 'ember') {
    panel(1.3, 18, orange, 8, [15, 2, -7]);
    panel(9, 3, orange, 1.6, [9, -12, 2]);
    panel(1.6, 16, cool, 5, [-15, 3, -8]);
  } else {
    panel(2.2, 20, white, 10, [15, 2, -6]);
    panel(1.6, 16, cool, 7, [-15, 3, -8]);
    panel(12, 3, white, 3, [0, -12, 6]);
  }
  // low front kicker
  panel(14, 0.7, warm, 4, [3, -7, 13]);
  // small specular "eye lights"
  panel(1.4, 1.4, white, 14, [8, 9, 12]);
  panel(1, 5, white, 5, [-12, -2, 10]);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(scene, 0.03);
  pmrem.dispose();
  geometries.forEach((g) => g.dispose());
  materials.forEach((m) => m.dispose());
  return target;
}
