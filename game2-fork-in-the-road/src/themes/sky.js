// Sky Courier: a little propeller plane flies parcels between floating islands.
import { THREE } from '../engine.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.05, ...o });
const lam = (color, o = {}) => new THREE.MeshLambertMaterial({ color, ...o });

function cloud(mat, n = 4, r = 3) {
  const c = new THREE.Group();
  for (let b = 0; b < n; b++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r * (0.7 + Math.random() * 0.6), 12, 9), mat);
    s.position.set((b - (n - 1) / 2) * r * 1.1, Math.random() * r * 0.4, (Math.random() - 0.5) * r); s.scale.y = 0.65;
    c.add(s);
  }
  return c;
}
function islandBody(radius, grassMat, dirtMat, rockMat) {
  const g = new THREE.Group();
  const grass = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.97, 0.45, 28), grassMat);
  grass.position.y = -0.22; grass.receiveShadow = true;
  const dirt = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.97, radius * 0.8, 0.9, 28), dirtMat);
  dirt.position.y = -0.9;
  const rock = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.8, radius * 1.4, 9), rockMat);
  rock.rotation.x = Math.PI; rock.position.y = -1.35 - radius * 0.7;
  g.add(grass, dirt, rock);
  return g;
}

export default {
  title: 'Fork in the Road: Sky Courier',
  startTitle: '✈️ Sky Courier',
  words: {
    junction: 'island',
    intro: 'You fly numbered parcels between floating islands that form a <b>binary search tree</b>.',
    rule0: 'The first number in the array, <code>arr[0]</code>, becomes the first island: the <b>root</b>.',
    rule3: "When the flight path ends in open sky, a new island rises there with your parcel's number.",
  },
  speed: 17,
  label: { bg: '#2b7bd6', fg: '#fff' },
  blinker: { left: '#2b7bd6', right: '#ff6b5a' },
  puff: { color: 0xffffff, size: 0.13, life: 1.1, grow: 0.9, opacity: 0.6, rise: 0, interval: 0.05 },
  particleFloor: -80,
  confetti: [0xffd166, 0xff6b5a, 0x2b7bd6, 0x7bd389, 0xffffff],
  spark: [0xffffff, 0xffd166, 0x7bd389],
  baseScalesY: true,
  map: { node: '#2b7bd6', route: '#ff8c42', routeNode: '#ffd166', cur: '#ff8c42', edge: '#a9c6e8', car: '#ff6b5a' },

  css: `
    html, body { background:#8fd0ff; font-family:"Trebuchet MS", system-ui, sans-serif; }
    .card { background:rgba(255,255,255,.58); backdrop-filter:blur(12px); -webkit-backdrop-filter:blur(12px);
            border:1.5px solid rgba(255,255,255,.85); border-radius:22px; box-shadow:0 10px 30px rgba(30,80,140,.22); }
    #parcel { background:linear-gradient(#4a97ea,#2b7bd6); border-radius:16px; }
    #parcelBox small, #panel h4 { color:#3c6e9e; }
    #queue .chip { background:rgba(255,255,255,.7); }
    #queue .chip.root { background:#ff8c42; } #queue .chip.done { background:#d8f3dc; color:#2d8a4e; }
    #queue .chip.cur { background:#2b7bd6; }
    #message { border-radius:18px; box-shadow:0 6px 18px rgba(30,80,140,.3); }
    #message.info { background:#2b7bd6; } #message.good { background:#2d9d5a; } #message.bad { background:#ff6b5a; }
    #code div.on { background:#ffd166; }
    #minimap { background:rgba(255,255,255,.6); }
    #controls button { border-radius:999px; box-shadow:0 6px 0 rgba(20,60,110,.25); }
    #leftBtn { background:#2b7bd6; } #rightBtn { background:#ff6b5a; }
    .screen { background:linear-gradient(rgba(70,150,230,.55), rgba(255,255,255,.35)); }
    .screen .card { background:rgba(255,255,255,.82); }
    .modes button { border-radius:999px; border-color:#2b7bd6; color:#2b7bd6; } .modes button.primary { background:#2b7bd6; }
    .stats div { background:rgba(43,123,214,.1); } .insight { background:#fff3d6; }
  `,

  setupWorld({ scene, canvasTexture }) {
    scene.background = new THREE.Color(0x8fd0ff);
    scene.fog = new THREE.Fog(0xa8dcff, 70, 240);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x4a90c0, 1.6));
    const sun = new THREE.DirectionalLight(0xfff4dd, 1.8);
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 90 });
    sun.shadow.bias = -0.0015;
    scene.add(sun, sun.target);

    // the sea, far below
    const waves = canvasTexture(256, 256, (g, w, h) => {
      g.fillStyle = '#3a8fd0'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 2.5;
      for (let k = 0; k < 14; k++) { const x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.arc(x, y, 12, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    });
    waves.wrapS = waves.wrapT = THREE.RepeatWrapping; waves.repeat.set(60, 60);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), new THREE.MeshLambertMaterial({ map: waves }));
    sea.rotation.x = -Math.PI / 2; sea.position.y = -45; scene.add(sea);

    this._grass = lam(0x7bc96f); this._dirt = lam(0xb07a4a); this._rock = lam(0x8a7a6a);
    // decorative islands, clouds and birds, kept away from the play area
    const deco = [];
    const leaf = lam(0x3f9a4a), trunk = lam(0x8a5a33);
    for (let k = 0; k < 26; k++) {
      const r = 4 + Math.random() * 7, isl = islandBody(r, this._grass, this._dirt, this._rock);
      for (let t = 0; t < 3; t++) {
        const tr = new THREE.Group();
        const s = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 1.6, 6), trunk); s.position.y = 0.8;
        const c = new THREE.Mesh(new THREE.SphereGeometry(1.2, 9, 7), leaf); c.position.y = 2.2;
        tr.add(s, c); tr.position.set((Math.random() - 0.5) * r, 0, (Math.random() - 0.5) * r); isl.add(tr);
      }
      const side = k % 2 ? 1 : -1;
      isl.position.set(side * (95 + Math.random() * 140), -14 + Math.random() * 22, 30 - Math.random() * 360);
      isl.userData.phase = Math.random() * 6; isl.userData.y = isl.position.y;
      scene.add(isl); deco.push(isl);
    }
    const cm = lam(0xffffff, { transparent: true, opacity: 0.9 });
    const clouds = [];
    for (let k = 0; k < 40; k++) {
      const c = cloud(cm, 3 + (k % 3), 3 + Math.random() * 4);
      // clouds float below the islands, so they never block the camera
      c.position.set(-260 + Math.random() * 520, -10 - Math.random() * 22, 40 - Math.random() * 380);
      scene.add(c); clouds.push(c);
    }
    const birdMat = new THREE.MeshBasicMaterial({ color: 0x33415c, side: THREE.DoubleSide });
    const birds = [];
    for (let k = 0; k < 9; k++) {
      const b = new THREE.Group();
      for (const s of [-1, 1]) {
        const wing = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.35), birdMat);
        wing.position.x = s * 0.6; const pivot = new THREE.Group(); pivot.add(wing); pivot.userData.s = s; b.add(pivot);
      }
      b.position.set(-150 + Math.random() * 300, 22 + Math.random() * 14, -40 - Math.random() * 250);
      b.userData.phase = Math.random() * 6; b.userData.v = 3 + Math.random() * 3;
      scene.add(b); birds.push(b);
    }
    this._pathTex = canvasTexture(128, 128, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,255,255,.95)';
      g.fillRect(4, 0, 7, h * 0.5); g.fillRect(w - 11, 0, 7, h * 0.5);
      g.fillStyle = 'rgba(255,209,102,.95)'; g.beginPath(); g.arc(w / 2, h * 0.75, 7, 0, Math.PI * 2); g.fill();
    });
    this._pathTex.wrapT = THREE.RepeatWrapping;
    return {
      sun,
      update(dt, now) {
        for (const d of deco) d.position.y = d.userData.y + Math.sin(now / 1800 + d.userData.phase) * 0.8;
        for (const c of clouds) { c.position.x += dt * 2; if (c.position.x > 270) c.position.x = -270; }
        for (const b of birds) {
          b.position.x += dt * b.userData.v; if (b.position.x > 160) b.position.x = -160;
          for (const p of b.children) p.rotation.z = p.userData.s * Math.sin(now / 140 + b.userData.phase) * 0.6;
        }
      },
    };
  },

  drawSign(g, w, h, key, state) {
    const fill = { normal: '#fff7e6', active: '#ffe08a', wrong: '#ff8a80' }[state];
    // a cloth banner with a swallow-tail end on both sides
    g.fillStyle = fill; g.strokeStyle = '#2b7bd6'; g.lineWidth = 10;
    g.beginPath();
    g.moveTo(20, 24); g.quadraticCurveTo(w / 2, 4, w - 20, 24);
    g.lineTo(w - 50, h / 2 - 10); g.lineTo(w - 20, h - 24);
    g.quadraticCurveTo(w / 2, h - 4, 20, h - 24);
    g.lineTo(50, h / 2 - 10); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#1f3b67'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 140px "Trebuchet MS", system-ui, sans-serif'; g.fillText(String(key), w / 2, h / 2 - 14);
    g.font = 'bold 30px "Trebuchet MS", system-ui, sans-serif'; g.fillStyle = '#2b7bd6';
    g.textAlign = 'left'; g.fillText('◀ smaller', 76, h - 56);
    g.textAlign = 'right'; g.fillText('bigger ▶', w - 76, h - 56);
  },

  roadY: 0.03,
  makeRoad() {
    const map = this._pathTex.clone(); map.needsUpdate = true;
    return new THREE.Mesh(new THREE.BoxGeometry(1, 0.04, 1), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }));
  },

  makeJunction({ SIGN_Z, SIGN_Y }, n, signTex) {
    const g = new THREE.Group();
    const base = islandBody(3.2, this._grass, this._dirt, this._rock);
    const flowers = [0xff6b5a, 0xffd166, 0xffffff, 0xc77dff];
    for (let k = 0; k < 7; k++) {
      const a = k / 7 * Math.PI * 2 + 0.3, f = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 5), lam(flowers[k % 4]));
      f.position.set(Math.cos(a) * 2.7, 0.08, Math.sin(a) * 2.7); base.add(f);
    }
    const ring = new THREE.Mesh(new THREE.RingGeometry(3.3, 3.8, 40), new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0 }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06;
    const sign = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 6.2, 8), std(0xffffff));
    pole.position.y = 3.1; pole.castShadow = true;
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), std(0xffd166, { metalness: 0.6, roughness: 0.3 })); knob.position.y = 6.3;
    const board = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.6, 12, 1), new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide, transparent: true, alphaTest: 0.5 }));
    board.position.y = SIGN_Y; board.userData.base = board.geometry.attributes.position.array.slice();
    sign.add(pole, knob, board); sign.position.set(0, 0, SIGN_Z);
    g.add(base, ring, sign);
    return { group: g, base, ring, sign, board, phase: n.key };
  },
  animateJunction(v, dt, now) {
    // the banner ripples in the wind
    const pos = v.board.geometry.attributes.position, b = v.board.userData.base;
    for (let k = 0; k < pos.count; k++) pos.array[k * 3 + 2] = Math.sin(b[k * 3] * 1.3 + now / 300 + v.phase) * 0.12 * ((b[k * 3] + 2.3) / 4.6);
    pos.needsUpdate = true;
  },

  makeStubEnd() {
    const g = new THREE.Group();
    const c = cloud(lam(0xffffff, { transparent: true, opacity: 0.95 }), 3, 1.1);
    c.position.y = 0.4; g.add(c);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 10), std(0xff6b5a, { roughness: 0.3 }));
    b.scale.y = 1.2; b.position.set(0.9, 2.6, 0); g.add(b);
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.7, 4), lam(0x555555)); str.position.set(0.9, 1.55, 0); g.add(str);
    g.userData.balloon = b;
    return g;
  },

  makeVehicle({ canvasTexture }) {
    const car = new THREE.Group(), rig = new THREE.Group(); car.add(rig);
    const RB = (w, h, d, r, mat, x, y, z) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat); m.position.set(x, y, z); m.castShadow = true; rig.add(m); return m; };
    const body = std(0xffc93c), red = std(0xff6b5a), white = std(0xffffff), dark = std(0x2a2e36, { roughness: 0.8 });
    const fus = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 2.6, 6, 16), body);
    fus.rotation.x = Math.PI / 2; fus.castShadow = true; rig.add(fus);
    const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.58, 0.5, 18), red);
    cowl.rotation.x = Math.PI / 2; cowl.position.z = -1.75; rig.add(cowl);
    const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.4, 12), white);
    spinner.rotation.x = -Math.PI / 2; spinner.position.z = -2.2; rig.add(spinner);
    const prop = new THREE.Group(); prop.position.z = -2.08; rig.add(prop);
    for (const a of [0, Math.PI / 2]) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.0, 0.05), dark); blade.rotation.z = a; prop.add(blade);
    }
    const disc = new THREE.Mesh(new THREE.CircleGeometry(1.0, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
    prop.add(disc);
    const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), std(0x1f3b57, { roughness: 0.1, metalness: 0.6 }));
    canopy.scale.set(0.9, 0.9, 1.5); canopy.position.set(0, 0.42, -0.3); rig.add(canopy);
    RB(4.6, 0.12, 1.1, 0.05, red, 0, -0.05, -0.35);                       // main wing
    RB(1.9, 0.08, 0.55, 0.03, red, 0, 0.1, 1.75);                          // tail wing
    const fin = RB(0.08, 0.9, 0.7, 0.03, red, 0, 0.55, 1.75);
    RB(4.62, 0.13, 0.25, 0.05, white, 0, -0.05, -0.62);                    // white leading edge stripe
    // landing gear
    for (const s of [-1, 1]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 6), dark); strut.position.set(s * 0.55, -0.6, -0.7); rig.add(strut);
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 14), dark); wh.rotation.z = Math.PI / 2; wh.position.set(s * 0.6, -0.9, -0.7); rig.add(wh);
    }
    // tail number on both sides of the fin
    const numTex = (n) => canvasTexture(128, 96, (g, w, h) => {
      g.fillStyle = '#ffffff'; g.font = 'bold 64px "Trebuchet MS", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), w / 2, h / 2 + 4);
    });
    const numMat = new THREE.MeshBasicMaterial({ map: numTex('--'), transparent: true });
    for (const s of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.45), numMat); p.position.set(s * 0.05, 0.6, 1.78); p.rotation.y = s * Math.PI / 2; rig.add(p);
    }
    const tailMat = std(0x8a1010, { emissive: 0xff3030, emissiveIntensity: 0.3 });
    const tl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), tailMat); tl.position.set(0, 1.02, 2.07); rig.add(tl);
    const blinkMats = { left: std(0x7a4a00, { emissive: 0xffa000, emissiveIntensity: 0 }), right: std(0x7a4a00, { emissive: 0xffa000, emissiveIntensity: 0 }) };
    for (const [s, side] of [[-1, 'left'], [1, 'right']]) {
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), blinkMats[side]); l.position.set(s * 2.32, -0.04, -0.35); rig.add(l);
    }
    fin.castShadow = true;
    let spin = 0;
    return {
      car, rig, wheels: [], tailMats: [tailMat], blinkMats, labelY: 1.7, altitude: 2.6, hover: 0.18,
      roll: { k: 0.22, max: 0.55 },
      exhaust: [new THREE.Vector3(-2.3, -0.05, -0.1), new THREE.Vector3(2.3, -0.05, -0.1)],
      setNumber(n) { numMat.map = numTex(n); },
      animate(dt, now, { speed }) {
        spin += dt * (14 + 40 * speed); prop.rotation.z = spin;
        disc.material.opacity = 0.12 + 0.12 * speed;
      },
    };
  },
};
