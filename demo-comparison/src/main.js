import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { naiveRobot, detailedCodeRobot, blenderRobot } from './robots.js';

const views = [...document.querySelectorAll('.view')];
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
camera.position.set(3.2, 2.4, 5.2);

function makeStage(view) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  view.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xdfe3e8);
  // soft studio reflections so metal looks like metal (same for all three panels)
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.6;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f96, 1.4));
  const sun = new THREE.DirectionalLight(0xffffff, 2.4);
  sun.position.set(3, 5, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 3, bottom: -1 });
  sun.shadow.radius = 4;
  scene.add(sun);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(3, 64), new THREE.MeshStandardMaterial({ color: 0xc9ced4, roughness: 0.9 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  return { view, renderer, scene, robot: null };
}

const stages = views.map(makeStage);

function place(stage, robot) {
  robot.object.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  stage.scene.add(robot.object);
  stage.robot = robot;
}
place(stages[0], naiveRobot());
place(stages[1], detailedCodeRobot());
blenderRobot().then((r) => place(stages[2], r)).catch((e) => {
  stages[2].view.querySelector('.stats').textContent = 'Could not load robot.glb (see console)';
  console.error(e);
});

// Each panel has its own controls, but they all move the same camera,
// so dragging any panel orbits all three together.
const allControls = views.map((v, i) => {
  const c = new OrbitControls(camera, v);
  c.target.set(0, 1.0, 0);
  c.enableDamping = true;
  c.enablePan = false;
  c.minDistance = 3;
  c.maxDistance = 10;
  c.autoRotate = i === 0;          // only one drives the slow turntable
  c.autoRotateSpeed = 1.2;
  return c;
});
const controls = { update: () => allControls.forEach((c) => c.update()) };
controls.update();

function resize() {
  for (const s of stages) {
    const { width, height } = s.view.getBoundingClientRect();
    s.renderer.setSize(width, height, false);
  }
}
addEventListener('resize', resize);
resize();

const clock = new THREE.Clock();
renderer_loop();
function renderer_loop() {
  requestAnimationFrame(renderer_loop);
  const dt = clock.getDelta(), t = clock.elapsedTime;
  controls.update();
  for (const s of stages) {
    s.robot?.update(t, dt);
    s.renderer.render(s.scene, camera);
    const info = s.renderer.info.render;
    if (s.robot) s.view.querySelector('.stats').textContent = `${info.triangles.toLocaleString()} triangles · ${info.calls} draw calls`;
  }
}
