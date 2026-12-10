// Three ways to get the same robot into a Three.js scene.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// ------------------------------------------------------------------
// A) What a vague prompt ("make a robot in three.js") usually returns.
// ------------------------------------------------------------------
export function naiveRobot() {
  const robot = new THREE.Group();
  const grey = new THREE.MeshLambertMaterial({ color: 0x888888 });
  const red = new THREE.MeshLambertMaterial({ color: 0xff0000 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.7, 0.6), grey);
  body.position.y = 0.8;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.5), grey);
  head.position.y = 1.45;
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.06), red);
  eyeL.position.set(-0.13, 1.5, 0.26);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.13;
  robot.add(body, head, eyeL, eyeR);

  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.6, 0.15), grey);
    arm.position.set(0.5 * s, 0.8, 0);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 0.2), grey);
    leg.position.set(0.2 * s, 0.25, 0);
    robot.add(arm, leg);
  }
  return { object: robot, update() {} };
}

// ------------------------------------------------------------------
// B) A very specific prompt, still code only: same design and sizes as the
//    Blender model, rounded geometry, PBR materials, glowing parts, idle bob.
//    What it can NOT easily do: boolean cuts (recessed screen, vents),
//    subdivision-smoothed shapes, or reuse as a file across teams.
// ------------------------------------------------------------------
export function detailedCodeRobot() {
  const robot = new THREE.Group();
  const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.45, ...o });
  const teal = M(0x3fa8a2, { metalness: 0.2, roughness: 0.35 });
  const cream = M(0xeee6d8);
  const dark = M(0x111418, { roughness: 0.12 });
  const steel = M(0xc4c8cc, { metalness: 0.9, roughness: 0.3 });
  const orange = M(0xf6a46a, { roughness: 0.4 });
  const glow = M(0x7ff0ff, { emissive: 0x33e6ff, emissiveIntensity: 2.5 });
  const glowO = M(0xffc080, { emissive: 0xff8a20, emissiveIntensity: 2.5 });

  const rbox = (w, h, d, r, mat) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, r), mat);
  const cyl = (r, h, mat, seg = 24) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat);
  const sph = (r, mat) => new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), mat);
  const at = (mesh, x, y, z) => { mesh.position.set(x, y, z); return mesh; };

  for (const s of [-1, 1]) {
    robot.add(at(cyl(0.09, 0.35, steel, 20), 0.22 * s, 0.32, 0));
    robot.add(at(rbox(0.26, 0.14, 0.36, 0.06, orange), 0.22 * s, 0.08, 0.04));
    robot.add(at(sph(0.11, steel), 0.45 * s, 0.98, 0));
    const arm = at(cyl(0.065, 0.34, steel), 0.47 * s, 0.80, 0);
    arm.rotation.z = THREE.MathUtils.degToRad(6 * s);
    robot.add(arm);
    robot.add(at(rbox(0.16, 0.14, 0.16, 0.07, orange), 0.49 * s, 0.60, 0));
  }

  robot.add(at(rbox(0.78, 0.62, 0.56, 0.16, teal), 0, 0.80, 0));
  robot.add(at(rbox(0.36, 0.22, 0.04, 0.03, dark), 0, 0.84, 0.29)); // screen sits ON the body, not in it
  [0.10, 0.16, 0.07, 0.13].forEach((h, i) =>
    robot.add(at(rbox(0.045, h, 0.02, 0.008, glow), -0.105 + i * 0.07, 0.76 + h / 2, 0.315)));

  const head = new THREE.Group();
  head.position.y = 1.18;
  head.add(at(cyl(0.09, 0.16, steel, 20), 0, 0, 0));
  head.add(at(rbox(0.80, 0.52, 0.58, 0.17, cream), 0, 0.32, 0));
  head.add(at(rbox(0.60, 0.30, 0.14, 0.07, dark), 0, 0.33, 0.25));
  for (const s of [-1, 1]) {
    const eye = at(sph(0.065, glow), 0.13 * s, 0.34, 0.31);
    eye.scale.set(1, 1.25, 0.5);
    head.add(eye);
    const ear = at(cyl(0.11, 0.08, orange), 0.41 * s, 0.32, 0);
    ear.rotation.z = Math.PI / 2;
    head.add(ear);
  }
  head.add(at(cyl(0.018, 0.28, steel, 12), 0, 0.70, 0));
  head.add(at(sph(0.055, glowO), 0, 0.86, 0));
  robot.add(head);

  return {
    object: robot,
    update(t) {
      const k = Math.sin((t / 2) * Math.PI * 2); // same 2 s loop as the Blender "Idle" action
      head.position.y = 1.18 + 0.015 * (1 - Math.cos((t / 1) * Math.PI * 2));
      head.rotation.z = THREE.MathUtils.degToRad(4 * k);
    },
  };
}

// ------------------------------------------------------------------
// C) The Blender asset: one loader call. The model, its materials and its
//    "Idle" animation all come from robot.glb.
// ------------------------------------------------------------------
// The build embeds robot.glb into the page, so it also works when opened with a
// double-click (file://) and with no internet. In a normal game you would write:
//   const gltf = await new GLTFLoader().loadAsync('assets/robot.glb');
import robotGlb from '../assets/robot.glb';

export async function blenderRobot() {
  const gltf = await new GLTFLoader().parseAsync(robotGlb.buffer.slice(robotGlb.byteOffset, robotGlb.byteOffset + robotGlb.byteLength), '');
  const mixer = new THREE.AnimationMixer(gltf.scene);
  const idle = THREE.AnimationClip.findByName(gltf.animations, 'Idle') ?? gltf.animations[0];
  if (idle) mixer.clipAction(idle).play();
  gltf.scene.traverse((o) => {
    if (o.isMesh && o.material.emissive && o.material.emissiveIntensity) o.material.emissiveIntensity *= 0.5;
  });
  return { object: gltf.scene, update(_t, dt) { mixer.update(dt); } };
}
