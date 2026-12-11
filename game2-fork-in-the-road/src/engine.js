// Fork in the Road engine: the binary search tree, the rules, the HUD and the camera.
// Everything you can SEE comes from a theme (see themes/*.js), so every variant plays the same game.
import * as THREE from 'three';
export { THREE };

// ===================================================================
// Helpers shared with the themes
// ===================================================================
export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const easeOutBack = (x) => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const easeOutBounce = (x) => {
  const n = 7.5625, d = 2.75;
  if (x < 1 / d) return n * x * x;
  if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75;
  if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375;
  return n * (x -= 2.625 / d) * x + 0.984375;
};
// a strip (road, track, flight path) stretched between two points
export function placeStrip(mesh, a, b, width, y = 0, tile = 6) {
  const dx = b.x - a.x, dz = b.z - a.z, len = Math.max(0.01, Math.hypot(dx, dz));
  mesh.position.set((a.x + b.x) / 2, y, (a.z + b.z) / 2);
  mesh.rotation.y = Math.atan2(dx, dz);
  mesh.scale.set(width, 1, len);
  const map = mesh.material.map;
  if (map) map.repeat.set(1, len / tile);
  return len;
}

export function startGame(theme) {
  // ===================================================================
  // Settings
  // ===================================================================
  const DZ = 16;              // distance between tree levels (forward, -z)
  const DX = 7;               // distance between neighbouring junctions (sideways)
  const ROAD_W = theme.roadWidth ?? 3.4;
  const SPEED = theme.speed ?? 16;
  const PARCELS = 10;         // parcels to deliver after the root
  const SIGN_Z = -7;          // the sign stands in the gap between the two exits
  const SIGN_Y = theme.signY ?? 4.6;

  document.title = theme.title;
  if (theme.css) { const st = document.createElement('style'); st.textContent = theme.css; document.head.appendChild(st); }
  const $ = (id) => document.getElementById(id);
  $('startTitle').innerHTML = theme.startTitle ?? theme.title;
  for (const id of ['intro', 'rule0', 'rule3']) if (theme.words?.[id]) $(id).innerHTML = theme.words[id];
  if (theme.words?.junction) $('w-nodes').textContent = theme.words.junction === 'node' ? 'nodes' : `${theme.words.junction}s (nodes)`;

  // ===================================================================
  // The binary search tree (the algorithm)
  // ===================================================================
  class Node {
    constructor(key) {
      this.key = key; this.left = null; this.right = null; this.depth = 0;
      this.pos = new THREE.Vector3(); this.target = new THREE.Vector3();
      this.view = null; this.bornAt = -1;
    }
  }
  let root = null;
  function inOrder() {                          // left subtree, node, right subtree
    const out = [];
    (function walk(n, d) { if (!n) return; walk(n.left, d + 1); n.depth = d; out.push(n); walk(n.right, d + 1); })(root, 0);
    return out;
  }
  // height = hops (edges) from the root down to the deepest node: one node has height 0, an empty tree -1
  const height = (n = root) => (n ? 1 + Math.max(height(n.left), height(n.right)) : -1);
  // the lowest height any tree with n nodes can have: a full tree of height h holds up to 2^(h+1) - 1 nodes
  const minHeight = (n) => Math.ceil(Math.log2(n + 1)) - 1;
  // In-order layout: junctions appear sorted from left to right when seen from above.
  function layout() {
    const list = inOrder(), rootIdx = list.indexOf(root);
    list.forEach((n, k) => n.target.set((k - rootIdx) * DX, 0, -n.depth * DZ));
  }
  const spotOffset = (side) => new THREE.Vector3(side === 'left' ? -DX * 0.5 : DX * 0.5, 0, -DZ * 0.62);
  const emptySpot = (n, side) => n.target.clone().add(spotOffset(side));

  // ===================================================================
  // Three.js world (built by the theme)
  // ===================================================================
  const canvas = $('world');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  if (theme.shadows !== false) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 600);
  const ctx = { THREE, scene, renderer, camera, canvasTexture, placeStrip, ROAD_W, SIGN_Z, SIGN_Y };
  const world = theme.setupWorld(ctx);            // sky, fog, lights, ground, scenery; may return { sun, update, render, resize }
  const fogBase = scene.fog ? { near: scene.fog.near, far: scene.fog.far } : null;

  const signCache = new Map();
  function signTexture(key, state = 'normal') {
    const id = `${key}-${state}`;
    if (!signCache.has(id)) signCache.set(id, canvasTexture(512, 288, (g, w, h) => theme.drawSign(g, w, h, key, state)));
    return signCache.get(id);
  }
  const L = theme.label ?? { bg: '#c98a4b', fg: '#fff' };
  function labelTexture(text, bg = L.bg, fg = L.fg) {
    return canvasTexture(256, 128, (g, w, h) => {
      g.fillStyle = bg; g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 26); g.fill();
      g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(8, h - 26, w - 16, 10);
      g.fillStyle = fg; g.font = `bold 76px ${L.font ?? 'system-ui, sans-serif'}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(text, w / 2, h / 2 + 2);
    });
  }

  // ---------------------------------------------------------------- roads, junctions, dead ends
  const makeRoad = () => { const m = theme.makeRoad(ctx); scene.add(m); return m; };
  const placeRoad = (m, a, b, w = ROAD_W) => (theme.placeRoad ? theme.placeRoad(m, a, b, w) : placeStrip(m, a, b, w, theme.roadY ?? 0, theme.roadTile ?? 6));
  const disposeRoad = (m) => { scene.remove(m); m.traverse?.(o => { if (o.material && !o.material.userData?.shared) { o.material.map?.dispose(); o.material.dispose(); } }); };

  function makeJunctionView(n) {
    const v = theme.makeJunction(ctx, n, signTexture(n.key));   // { group, base, ring, sign, board }
    scene.add(v.group);
    return Object.assign(v, { active: false, shake: 0, flash: 0, pulse: 0 });
  }
  let stubs = new Map();
  function makeStub() {
    const road = makeRoad(), end = theme.makeStubEnd(ctx);
    scene.add(end);
    return { road, end };
  }
  function removeStub(s) { disposeRoad(s.road); scene.remove(s.end); }

  let roads = new Map();            // "parentKey-childKey" -> mesh
  const rampRoad = makeRoad();      // on-ramp before the root
  function syncWorld() {
    for (const n of inOrder()) if (!n.view) n.view = makeJunctionView(n);
    const wantRoads = new Set(), wantStubs = new Set();
    (function walk(n) {
      if (!n) return;
      for (const side of ['left', 'right']) {
        const c = n[side];
        if (c) { const id = `${n.key}-${c.key}`; wantRoads.add(id); if (!roads.has(id)) roads.set(id, makeRoad()); walk(c); }
        else { const id = `${n.key}${side}`; wantStubs.add(id); if (!stubs.has(id)) stubs.set(id, makeStub()); }
      }
    })(root);
    for (const [id, m] of roads) if (!wantRoads.has(id)) { disposeRoad(m); roads.delete(id); }
    for (const [id, s] of stubs) if (!wantStubs.has(id)) { removeStub(s); stubs.delete(id); }
  }

  const growth = (n, now) => (n.bornAt < 0 ? 1 : clamp01((now - n.bornAt) / 900));
  function updateWorld(dt, now) {
    const list = inOrder();
    for (const n of list) {
      n.pos.lerp(n.target, 1 - Math.pow(0.02, dt));        // slide smoothly to the new layout
      const v = n.view, gr = growth(n, now);
      v.group.position.copy(n.pos);
      // build animation: the base pops out, then the sign drops in and bounces
      const base = gr <= 0 ? 0.001 : easeOutBack(clamp01(gr / 0.5));
      v.base.scale.set(base, theme.baseScalesY ? base : 1, base);
      const drop = easeOutBounce(clamp01((gr - 0.25) / 0.75));
      v.sign.visible = gr > 0.25;
      v.sign.position.y = (1 - drop) * 9;
      let sx = 0;
      if (v.shake > 0) { sx = Math.sin(now / 28) * 0.4 * v.shake; v.shake = Math.max(0, v.shake - dt * 1.6); }
      v.sign.position.x = sx;
      if (v.flash > 0) { v.flash -= dt; if (v.flash <= 0) v.board.material.map = signTexture(n.key, v.active ? 'active' : 'normal'); }
      if (v.pulse > 0) { v.pulse = Math.max(0, v.pulse - dt * 2.5); v.sign.position.y += Math.sin((1 - v.pulse) * Math.PI) * 0.6; }
      v.board.scale.setScalar(v.active ? 1.06 + Math.sin(now / 170) * 0.04 : 1);
      if (v.ring) v.ring.material.opacity += ((v.active ? 0.55 + Math.sin(now / 150) * 0.3 : 0) - v.ring.material.opacity) * Math.min(1, dt * 6);
      theme.animateJunction?.(v, dt, now, gr);
    }
    (function walk(n) {
      if (!n) return;
      const gr = growth(n, now);
      for (const side of ['left', 'right']) {
        const c = n[side];
        if (c) { placeRoad(roads.get(`${n.key}-${c.key}`), n.pos, c.pos); walk(c); }
        else {
          const s = stubs.get(`${n.key}${side}`);
          const k = easeOutBack(clamp01((gr - 0.35) / 0.65));          // dead ends unroll after the junction appears
          const end = n.pos.clone().addScaledVector(spotOffset(side), Math.max(0.001, k));
          placeRoad(s.road, n.pos, end, ROAD_W * 0.9);
          s.road.visible = s.end.visible = k > 0.02;
          s.end.position.set(end.x, s.end.position.y, end.z);
          s.end.rotation.y = Math.atan2(end.x - n.pos.x, end.z - n.pos.z);
        }
      }
    })(root);
    rampRoad.visible = !!root;
    if (root) placeRoad(rampRoad, startPoint(), root.pos);
  }
  const startPoint = () => new THREE.Vector3(root.pos.x, 0, root.pos.z + DZ * 1.6);

  // ===================================================================
  // The vehicle (built by the theme)
  // ===================================================================
  const veh = theme.makeVehicle(ctx);   // { car, rig, wheels, tailMats, blinkMats, exhaust, labelY, altitude, setNumber, animate }
  const car = veh.car, rig = veh.rig;
  const LABEL_Y = veh.labelY ?? 3.7, ALT = veh.altitude ?? 0;
  const parcelLabel = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTexture('50'), depthTest: false }));
  parcelLabel.scale.set(1.8, 0.9, 1); parcelLabel.position.set(0, LABEL_Y, 0.7);
  car.add(parcelLabel);
  const B = theme.blinker ?? { left: '#2b59c3', right: '#c0392b' };
  const blinker = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTexture('◀'), depthTest: false }));
  blinker.scale.set(1.6, 0.8, 1); blinker.position.set(0, LABEL_Y + 1.1, 0.7); blinker.visible = false;
  car.add(blinker);
  scene.add(car);
  const blinkLeft = labelTexture('◀ left', B.left), blinkRight = labelTexture('right ▶', B.right);
  const flyer = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTexture('50'), depthTest: false }));
  flyer.scale.set(1.8, 0.9, 1); flyer.visible = false; scene.add(flyer);

  // ---------------------------------------------------------------- particles
  const fx = [];
  const confettiGeo = new THREE.PlaneGeometry(0.32, 0.2);
  const P = { color: 0xe8ecf2, size: 0.16, life: 0.6, grow: 1.4, opacity: 0.4, rise: 0.9, interval: 0.14, ...(theme.puff ?? {}) };
  const puffGeo = new THREE.SphereGeometry(P.size, 8, 6);
  const FLOOR = theme.particleFloor ?? 0.05;
  function burst(pos, count, colors, power = 7) {
    for (let k = 0; k < count; k++) {
      const m = new THREE.Mesh(confettiGeo, new THREE.MeshBasicMaterial({ color: colors[k % colors.length], side: THREE.DoubleSide, transparent: true }));
      m.position.copy(pos);
      const a = Math.random() * Math.PI * 2, up = 0.6 + Math.random() * 0.8;
      m.userData = { v: new THREE.Vector3(Math.cos(a) * power * 0.5 * Math.random(), power * up, Math.sin(a) * power * 0.5 * Math.random()),
        spin: new THREE.Vector3(Math.random() * 10, Math.random() * 10, Math.random() * 10), life: 1.6, max: 1.6, gravity: 11, grow: 0, alpha: 1 };
      scene.add(m); fx.push(m);
    }
  }
  function puff(pos) {
    const color = Array.isArray(P.color) ? P.color[Math.floor(Math.random() * P.color.length)] : P.color;
    const m = new THREE.Mesh(puffGeo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: P.opacity, blending: P.additive ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: !P.additive }));
    m.position.copy(pos);
    m.userData = { v: new THREE.Vector3((Math.random() - 0.5) * 0.6, P.rise, (Math.random() - 0.5) * 0.6), spin: new THREE.Vector3(), life: P.life, max: P.life, gravity: 0, grow: P.grow, alpha: P.opacity };
    scene.add(m); fx.push(m);
  }
  function updateFx(dt) {
    for (let k = fx.length - 1; k >= 0; k--) {
      const m = fx[k], u = m.userData;
      u.v.y -= u.gravity * dt;
      if (u.gravity) u.v.multiplyScalar(1 - dt * 0.8);
      m.position.addScaledVector(u.v, dt);
      if (u.gravity && m.position.y < FLOOR) { m.position.y = FLOOR; u.v.set(0, 0, 0); }
      m.rotation.x += u.spin.x * dt; m.rotation.y += u.spin.y * dt; m.rotation.z += u.spin.z * dt;
      if (u.grow) m.scale.multiplyScalar(1 + u.grow * dt);
      u.life -= dt;
      m.material.opacity = Math.min(1, u.life / u.max * 1.5) * u.alpha;
      if (u.life <= 0) { scene.remove(m); m.material.dispose(); fx.splice(k, 1); }
    }
  }
  const CONFETTI = theme.confetti ?? [0xffd23f, 0xe8453c, 0x2b59c3, 0x0f8a4c, 0xffffff, 0xff7a1a];
  const SPARK = theme.spark ?? [0x0f8a4c, 0xffffff, 0xffd23f];

  // ===================================================================
  // Game state
  // ===================================================================
  let mode = 'random';
  let arr = [], i = 0;
  let parcel = 0, cur = null, comparisons = 0, totalComparisons = 0, mistakes = 0, delivered = 0;
  let route = [];
  let state = 'intro';               // intro | rootBuild | drive | fork | toEmpty | build | overview | end
  let pending = null;
  let target = new THREE.Vector3(), emptySide = null, timer = 0, buildT = 0, confettiDone = false;
  let lines = [];
  let heading = 0, speedNow = 0, accel = 0, turnRate = 0, wheelSpin = 0;
  let wobble = 0, camShake = 0, blinkSide = null, blinkTime = 0, puffTimer = 0;
  const W = { junction: 'junction', ...(theme.words ?? {}) };

  const CODE = [
    'root = arr[0]',
    'for i = 1 to n-1:',
    '  parcel = arr[i]',
    '  node = root',
    '  while node is not empty:',
    '    if parcel < node.key:',
    '      node = node.left',
    '    else:',
    '      node = node.right',
    `  build ${/^[aeiou]/i.test(W.junction) ? 'an' : 'a'} ${W.junction} for parcel here`,
  ];

  function makeArray(m) {
    const a = [];
    if (m === 'sorted') {
      let v = 8 + Math.floor(Math.random() * 6);
      while (a.length < PARCELS + 1) { a.push(v); v += 4 + Math.floor(Math.random() * 5); }
    } else {
      a.push(40 + Math.floor(Math.random() * 21));          // keep the first junction near the middle
      while (a.length < PARCELS + 1) { const v = 1 + Math.floor(Math.random() * 99); if (!a.includes(v)) a.push(v); }
    }
    return a;
  }
  function clearTree() {
    for (const n of inOrder()) scene.remove(n.view.group);
    for (const [, r] of roads) disposeRoad(r);
    for (const [, s] of stubs) removeStub(s);
    roads = new Map(); stubs = new Map(); root = null;
  }
  function newGame(m) {
    mode = m;
    clearTree();
    arr = makeArray(m); i = 0;
    totalComparisons = 0; mistakes = 0; delivered = 0; route = []; comparisons = 0; cur = null;
    root = new Node(arr[0]); root.bornAt = performance.now() + 500;
    layout(); root.pos.copy(root.target); syncWorld();
    parcel = arr[0];
    car.position.copy(startPoint()); heading = 0; car.rotation.y = 0; speedNow = 0;
    parcelLabel.visible = false;
    state = 'rootBuild'; timer = 2.3; confettiDone = false; lines = [0];
    $('parcel').textContent = arr[0];
    $('startScreen').classList.add('hidden');
    $('endScreen').classList.add('hidden');
    say(`arr[0] = ${arr[0]} becomes the root: the first ${W.junction}.`, 'info');
  }
  function startRound() {
    i++;
    parcel = arr[i];
    cur = root; comparisons = 0; route = []; pending = null; blinkSide = null;
    car.position.copy(startPoint()).add(new THREE.Vector3(0, 0, 6));
    heading = 0; car.rotation.y = 0; speedNow = 0;
    target.copy(root.pos);
    parcelLabel.material.map = labelTexture(String(parcel));
    parcelLabel.visible = true;
    veh.setNumber?.(parcel);
    $('parcel').textContent = parcel;
    state = 'drive'; lines = [2, 3];
    say(`i = ${i}: parcel ${parcel}. Head for the root ${W.junction}.`, 'info');
  }
  function choose(side) {
    if (state === 'drive' && cur) { pending = side; showBlinker(side); return; }
    if (state === 'fork') decide(side);
  }
  function decide(side) {
    const correct = parcel < cur.key ? 'left' : 'right';
    if (side !== correct) {
      mistakes++; pending = null; showBlinker(null);
      cur.view.shake = 1; cur.view.flash = 0.7;
      cur.view.board.material.map = signTexture(cur.key, 'wrong');
      wobble = 1; camShake = 0.6;
      theme.onWrong?.(cur.view);
      say(correct === 'left' ? `${parcel} < ${cur.key}, so go LEFT (smaller).` : `${parcel} > ${cur.key}, so go RIGHT (bigger).`, 'bad');
      return;
    }
    comparisons++; totalComparisons++;
    route.push({ key: cur.key, side });
    setActive(cur, false);
    cur.view.pulse = 1;
    theme.onCorrect?.(cur.view, side);
    burst(cur.pos.clone().add(new THREE.Vector3(0, SIGN_Y + 0.9, SIGN_Z)), 14, SPARK, 5);
    showBlinker(null); pending = null;
    blinkSide = side; blinkTime = 1.4;
    lines = side === 'left' ? [6] : [7, 8];
    say(side === 'left' ? `${parcel} < ${cur.key}: left` : `${parcel} > ${cur.key}: right`, 'good');
    const next = cur[side];
    if (next) { cur = next; target.copy(next.pos); state = 'drive'; }
    else { emptySide = side; target.copy(emptySpot(cur, side)); state = 'toEmpty'; }
  }
  function setActive(n, on) {
    if (!n || n.view.active === on) return;
    n.view.active = on;
    if (n.view.flash <= 0) n.view.board.material.map = signTexture(n.key, on ? 'active' : 'normal');
  }
  function showBlinker(side) {
    blinker.visible = !!side;
    if (side) { blinker.material.map = side === 'left' ? blinkLeft : blinkRight; blinkSide = side; blinkTime = 99; }
    else if (blinkTime > 50) blinkSide = null;
  }

  // ===================================================================
  // Update loop
  // ===================================================================
  function driveTowards(dt, dest) {
    const d = new THREE.Vector3().subVectors(dest, car.position); d.y = 0;
    const dist = d.length();
    const want = dist < 7 ? Math.max(3, SPEED * dist / 7) : SPEED;
    const before = speedNow;
    speedNow += Math.max(-34 * dt, Math.min(14 * dt, want - speedNow));
    accel = (speedNow - before) / Math.max(dt, 1e-3);
    const step = Math.min(dist, speedNow * dt);
    const oldHeading = heading;
    if (dist > 0.01) {
      const wantH = Math.atan2(-d.x, -d.z);
      let diff = wantH - heading; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      heading += diff * Math.min(1, dt * 7);
      car.position.addScaledVector(d.normalize(), step);
    }
    turnRate = (heading - oldHeading) / Math.max(dt, 1e-3);
    wheelSpin -= step / (veh.wheelRadius ?? 0.47);
    return dist - step < 0.05;
  }
  function idle(dt) { accel = -speedNow / Math.max(dt, 1e-3) * 0.2; speedNow = 0; turnRate = 0; }

  function update(dt, now) {
    car.position.y = 0;                                   // logic runs on the ground plane
    if (cur && state === 'drive') target.copy(cur.pos);
    if (state === 'rootBuild') {
      idle(dt);
      if (!confettiDone && now > root.bornAt + 450) { confettiDone = true; burst(root.pos.clone().add(new THREE.Vector3(0, SIGN_Y + 0.4, SIGN_Z)), 60, CONFETTI, 9); }
      if ((timer -= dt) <= 0) startRound();
    } else if (state === 'drive') {
      if (car.position.distanceTo(cur.pos) < 14) setActive(cur, true);
      lines = comparisons === 0 && car.position.distanceTo(cur.pos) > 12 ? [3] : [4];
      if (driveTowards(dt, target)) {
        state = 'fork'; lines = [5];
        setActive(cur, true);
        if (pending) decide(pending);
        else say(`${W.junction[0].toUpperCase() + W.junction.slice(1)} ${cur.key}: is ${parcel} smaller or bigger?`, 'info');
      }
    } else if (state === 'fork') {
      idle(dt);
    } else if (state === 'toEmpty') {
      lines = [4];
      if (driveTowards(dt, target)) {
        const n = new Node(parcel);
        cur[emptySide] = n;
        n.pos.copy(target); n.bornAt = now + 550;
        layout(); syncWorld();
        route.push({ key: parcel, side: 'new' });
        delivered++;
        state = 'build'; timer = 2.0; buildT = 0; confettiDone = false; lines = [9];
        flyer.material.map = parcelLabel.material.map; flyer.visible = true; parcelLabel.visible = false;
        say(`Empty spot! ${W.junction[0].toUpperCase() + W.junction.slice(1)} ${parcel} is built here.`, 'good');
      }
    } else if (state === 'build') {
      idle(dt);
      buildT += dt;
      const n = cur[emptySide];
      car.position.lerp(new THREE.Vector3(n.pos.x, 0, n.pos.z + 4), 1 - Math.pow(0.05, dt));
      const t = clamp01(buildT / 0.55);
      const from = car.localToWorld(new THREE.Vector3(0, LABEL_Y, 0.7)).setY(LABEL_Y + ALT);
      const to = n.pos.clone().add(new THREE.Vector3(0, SIGN_Y, SIGN_Z));
      flyer.position.lerpVectors(from, to, t); flyer.position.y += Math.sin(t * Math.PI) * 4;
      flyer.scale.set(1.8 * (1 + t), 0.9 * (1 + t), 1);
      if (t >= 1) flyer.visible = false;
      if (!confettiDone && now > n.bornAt + 450) { confettiDone = true; burst(to, 60, CONFETTI, 9); }
      if ((timer -= dt) <= 0) { state = 'overview'; timer = 2.4; lines = [1]; }
    } else if (state === 'overview') {
      if ((timer -= dt) <= 0) { if (i < arr.length - 1) startRound(); else endGame(); }
    }
    animateVehicle(dt, now);
    updateWorld(dt, now);
    updateFx(dt);
    world.update?.(dt, now, { car, state });
    updateCamera(dt, now);
  }

  // springs, lean, wheels, lights, exhaust
  const lean = { roll: 0, pitch: 0 };
  const ROLL = veh.roll ?? { k: 0.05, max: 0.12 };
  function animateVehicle(dt, now) {
    car.rotation.y = heading;
    const k = 1 - Math.pow(0.002, dt);
    lean.roll += (THREE.MathUtils.clamp(-turnRate * ROLL.k, -ROLL.max, ROLL.max) * Math.min(1, speedNow / 6) - lean.roll) * k;
    lean.pitch += (THREE.MathUtils.clamp(accel * 0.004, -0.07, 0.05) - lean.pitch) * k;
    rig.rotation.z = lean.roll;
    rig.rotation.x = lean.pitch * (veh.pitchSign ?? 1);
    rig.position.y = Math.sin(now / 90) * 0.025 * Math.min(1, speedNow / 8) + Math.sin(now / 700) * (veh.hover ?? 0.01);
    if (wobble > 0) { rig.rotation.y = Math.sin(now / 35) * 0.09 * wobble; wobble = Math.max(0, wobble - dt * 1.5); } else rig.rotation.y = 0;
    const steerAngle = THREE.MathUtils.clamp(turnRate * 0.35, -0.5, 0.5);
    for (const w of veh.wheels ?? []) { w.spin.rotation.x = wheelSpin; if (w.front) w.steer.rotation.y = steerAngle; }
    const braking = accel < -4 || state === 'fork';
    for (const m of veh.tailMats ?? []) m.emissiveIntensity += ((braking ? 1.6 : 0.3) - m.emissiveIntensity) * Math.min(1, dt * 12);
    if (blinkTime > 0 && blinkTime < 50) { blinkTime -= dt; if (blinkTime <= 0) blinkSide = null; }
    const on = Math.floor(now / 280) % 2 === 0;
    for (const s of ['left', 'right']) for (const m of [].concat(veh.blinkMats?.[s] ?? [])) m.emissiveIntensity = blinkSide === s && on ? 2.2 : 0;
    if (veh.exhaust && speedNow > 1 && (puffTimer -= dt) <= 0) {
      puffTimer = P.interval + 0.2 * (1 - speedNow / SPEED);
      for (const e of [].concat(veh.exhaust)) puff(car.localToWorld(e.clone()));
    }
    parcelLabel.position.y = LABEL_Y + Math.sin(now / 260) * 0.08;
    veh.animate?.(dt, now, { speed: speedNow / SPEED, braking, state, blinkSide, roll: lean.roll });
    car.position.y = ALT;
    if (world.sun) { world.sun.position.copy(car.position).add(new THREE.Vector3(18, 34, 14)); world.sun.target.position.copy(car.position); }
  }

  const camPos = new THREE.Vector3(0, 20, 40), camLook = new THREE.Vector3();
  function updateCamera(dt, now) {
    let wantPos, wantLook, fov = 55;
    const wide = state === 'overview' || state === 'end' || state === 'intro' || state === 'rootBuild';
    if (wide && root) {
      const list = inOrder();
      const xs = list.map(n => n.target.x), zs = list.map(n => n.target.z);
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2;
      const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs), 26);
      wantLook = new THREE.Vector3(cx, 0, cz - 2);
      wantPos = new THREE.Vector3(cx, span * 0.95 + 9, cz + span * 0.55 + 14);
    } else {
      const f = new THREE.Vector3(-Math.sin(heading), 0, -Math.cos(heading));
      const up = state === 'build' ? 1 : 0;              // rise above the last sign to watch the new junction appear
      wantPos = car.position.clone().addScaledVector(f, -11 - 3 * up).add(new THREE.Vector3(0, 7 + 7 * up, 0));
      wantLook = car.position.clone().addScaledVector(f, 8 - 4 * up).add(new THREE.Vector3(0, 1.8, 0));
      fov = 55 + 6 * (speedNow / SPEED);
    }
    const k = 1 - Math.pow(0.03, dt);
    camPos.lerp(wantPos, k); camLook.lerp(wantLook, k);
    camera.position.copy(camPos);
    if (camShake > 0) { camera.position.x += Math.sin(now / 23) * camShake * 0.5; camera.position.y += Math.cos(now / 31) * camShake * 0.3; camShake = Math.max(0, camShake - dt * 1.5); }
    camera.lookAt(camLook);
    const dist = camPos.distanceTo(camLook);                   // keep far-away overviews out of the fog
    if (fogBase) { scene.fog.near = Math.max(fogBase.near, dist * 0.9); scene.fog.far = Math.max(fogBase.far, dist * 2.4); }
    camera.far = Math.max(600, dist * 4);
    camera.fov += (fov - camera.fov) * Math.min(1, dt * 3); camera.updateProjectionMatrix();
  }

  function endGame() {
    state = 'end'; lines = [];
    const h = height(), n = inOrder().length, best = minHeight(n);
    $('s-height').textContent = h;
    $('s-min').textContent = best;
    $('s-minf').textContent = `⌈log₂(${n} + 1)⌉ − 1`;
    $('s-err').textContent = mistakes;
    const J = W.junction + 's';
    $('s-insight').innerHTML = h >= best + 4
      ? `This tree is <b>lopsided</b>: height ${h}, but ${n} ${J} could fit in a tree of height ${best}. ${mode === 'sorted' ? 'The array was already sorted, so every parcel was bigger than every ' + W.junction + ' and went right at every fork. The tree became one long line, so ' : 'Many parcels went the same way, so '}the deepest parcel needed ${h} forks instead of ${best}.`
      : h <= best + 1
      ? `This tree is <b>bushy</b>: height ${h}, close to the minimum of ${best} for ${n} ${J}. The parcels spread out to both sides, so every parcel needs only a few forks. Now try parcels in order!`
      : `This tree is <b>a bit uneven</b>: height ${h}, where the minimum for ${n} ${J} is ${best}. Some parcels piled up on one side. Now try parcels in order to see the worst case!`;
    $('endScreen').classList.remove('hidden');
  }

  // ===================================================================
  // HUD
  // ===================================================================
  let msgTimer = 0;
  function say(text, mood) { const m = $('message'); m.textContent = text; m.className = `hud show ${mood}`; msgTimer = 3; }
  let queueKey = '';
  function updateHud(dt) {
    if ((msgTimer -= dt) <= 0) $('message').classList.remove('show');
    const atNode = cur && (state === 'drive' || state === 'fork');
    const show = (n) => (n ? n.key : 'empty');
    const playing = state !== 'intro';
    $('v-i').textContent = playing ? i : '-';
    $('v-parcel').textContent = playing ? parcel : '-';
    $('v-key').textContent = atNode ? cur.key : state === 'toEmpty' ? 'empty' : '-';
    $('v-left').textContent = atNode ? show(cur.left) : '-';
    $('v-right').textContent = atNode ? show(cur.right) : '-';
    $('v-cmp').textContent = comparisons;
    $('v-done').textContent = `${delivered} / ${PARCELS}`;
    $('v-nodes').textContent = root ? inOrder().length : 0;
    $('v-height').textContent = height();
    $('v-min').textContent = root ? minHeight(inOrder().length) : '-';
    $('v-err').textContent = mistakes;
    $('route').innerHTML = route.map(r => r.side === 'new' ? `<span class="new">new ${r.key}</span>`
      : `<span class="${r.side[0]}">${r.side === 'left' ? '&lt;' : '&gt;'}${r.key}</span>`).join(' → ') || '…';
    const key = `${state}|${i}|${delivered}|${arr.join(',')}`;
    if (key !== queueKey) {
      queueKey = key;
      const builtUpTo = state === 'end' ? arr.length : (state === 'build' || state === 'overview') ? i + 1 : i;
      $('queue').innerHTML = arr.length ? '<span class="br">arr = [</span>' + arr.map((v, k) => {
        const cls = k === 0 && builtUpTo > 0 ? 'root' : k < builtUpTo ? 'done' : (k === i && state !== 'end') ? 'cur' : '';
        return `<span class="chip ${cls}" title="arr[${k}]">${v}</span>`;
      }).join('') + '<span class="br">]</span>' : '';
    }
    [...$('code').children].forEach((d, k) => d.classList.toggle('on', lines.includes(k)));
    drawMinimap();
  }
  CODE.forEach(src => { const d = document.createElement('div'); d.textContent = src; $('code').appendChild(d); });

  const MAP = { edge: '#9aa3ad', route: '#ff9f1a', node: '#0b6e3b', nodeText: '#fff', routeNode: '#ffd27a', cur: '#ff9f1a', darkText: '#1b1f2a', car: '#e8453c', ...(theme.map ?? {}) };
  function drawMinimap() {
    const c = $('minimap'), g = c.getContext('2d'), Wd = c.width, H = c.height;
    g.clearRect(0, 0, Wd, H);
    if (!root) return;
    const list = inOrder();
    const xs = list.map(n => n.pos.x), zs = list.map(n => n.pos.z);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minZ = Math.min(...zs), maxZ = Math.max(...zs);
    const sx = (Wd - 60) / Math.max(1, maxX - minX), sz = (H - 50) / Math.max(1, maxZ - minZ);
    const s = Math.min(sx, sz, 9);
    const ox = Wd / 2 - ((minX + maxX) / 2) * s, oy = 26;
    const Pt = (v) => [ox + v.x * s, oy + (-v.z) * s];
    const onRoute = new Set(route.map(r => r.key));
    g.lineWidth = 4; g.lineCap = 'round';
    (function walk(n) {
      for (const side of ['left', 'right']) {
        const ch = n[side]; if (!ch) continue;
        const [x1, y1] = Pt(n.pos), [x2, y2] = Pt(ch.pos);
        g.strokeStyle = onRoute.has(n.key) && onRoute.has(ch.key) ? MAP.route : MAP.edge;
        g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
        walk(ch);
      }
    })(root);
    for (const n of list) {
      const [x, y] = Pt(n.pos);
      const isCur = n === cur && (state === 'drive' || state === 'fork');
      g.fillStyle = isCur ? MAP.cur : onRoute.has(n.key) ? MAP.routeNode : MAP.node;
      g.beginPath(); g.arc(x, y, 15, 0, Math.PI * 2); g.fill();
      g.fillStyle = isCur || onRoute.has(n.key) ? MAP.darkText : MAP.nodeText;
      g.font = 'bold 15px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(n.key, x, y + 1);
    }
    if (!['intro', 'end', 'rootBuild'].includes(state)) {
      const [x, y] = Pt(car.position);
      g.fillStyle = MAP.car; g.beginPath(); g.arc(x, y, 7, 0, Math.PI * 2); g.fill();
    }
  }

  // ===================================================================
  // Input and main loop
  // ===================================================================
  $('leftBtn').onclick = () => choose('left');
  $('rightBtn').onclick = () => choose('right');
  $('randomBtn').onclick = () => newGame('random');
  $('sortedBtn').onclick = () => newGame('sorted');
  $('againRandom').onclick = () => newGame('random');
  $('againSorted').onclick = () => newGame('sorted');
  addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a') choose('left');
    else if (k === 'arrowright' || k === 'd') choose('right');
  });
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    world.resize?.(innerWidth, innerHeight);
  }
  addEventListener('resize', resize);
  resize();

  root = new Node(50); layout(); root.pos.copy(root.target); syncWorld();
  car.position.copy(startPoint());
  parcelLabel.visible = false;

  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05), now = performance.now();
    update(dt, now);
    updateHud(dt);
    if (world.render) world.render(); else renderer.render(scene, camera);
  });

  window.__game = { get state() { return state; }, get parcel() { return parcel; }, get cur() { return cur; }, choose, newGame,
    get mistakes() { return mistakes; }, get delivered() { return delivered; }, get arr() { return arr; }, height, minHeight: () => minHeight(inOrder().length), inOrder: () => inOrder().map(n => n.key) };
}
