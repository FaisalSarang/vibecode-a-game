// Classic: a red delivery van on a sunny green highway.
import { THREE } from '../engine.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.05, ...o });

export default {
  title: 'Fork in the Road',
  startTitle: '🚚 Fork in the Road',

  setupWorld({ scene, canvasTexture }) {
    const SKY = 0xbfe3ff;
    scene.background = new THREE.Color(SKY);
    scene.fog = new THREE.Fog(SKY, 70, 230);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x6b8f5a, 1.5));
    const sun = new THREE.DirectionalLight(0xffffff, 1.7);
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 90 });
    sun.shadow.bias = -0.0015;
    scene.add(sun, sun.target);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), new THREE.MeshLambertMaterial({ color: 0x7cb860 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.05; ground.receiveShadow = true;
    scene.add(ground);
    const trees = [];
    const trunkM = new THREE.MeshLambertMaterial({ color: 0x8a5a33 });
    const leafM = [0x3f8f45, 0x4fa152, 0x357a3b].map(c => new THREE.MeshLambertMaterial({ color: c }));
    for (let k = 0; k < 160; k++) {
      const side = k % 2 ? 1 : -1, t = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 2, 6), trunkM); trunk.position.y = 1;
      const l1 = new THREE.Mesh(new THREE.ConeGeometry(1.9, 3, 7), leafM[k % 3]); l1.position.y = 3;
      const l2 = new THREE.Mesh(new THREE.ConeGeometry(1.4, 2.4, 7), leafM[(k + 1) % 3]); l2.position.y = 4.4;
      t.add(trunk, l1, l2);
      t.position.set(side * (75 + Math.random() * 130), 0, 40 - Math.random() * 340);
      t.scale.setScalar(0.8 + Math.random() * 0.9); t.userData.phase = Math.random() * 6;
      scene.add(t); trees.push(t);
    }
    const clouds = [];
    const cm = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.92, fog: false });
    for (let k = 0; k < 14; k++) {
      const c = new THREE.Group();
      for (let b = 0; b < 4; b++) {
        const s = new THREE.Mesh(new THREE.SphereGeometry(3 + Math.random() * 2.5, 10, 8), cm);
        s.position.set(b * 4 - 6, Math.random() * 1.5, Math.random() * 2); s.scale.y = 0.6; c.add(s);
      }
      c.position.set(-200 + Math.random() * 400, 150 + Math.random() * 30, -80 - Math.random() * 300);
      scene.add(c); clouds.push(c);
    }
    this._roadTex = canvasTexture(128, 128, (g, w, h) => {
      g.fillStyle = '#4a4f57'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#e9edf2'; g.fillRect(6, 0, 6, h); g.fillRect(w - 12, 0, 6, h);
      g.fillStyle = '#ffd23f'; g.fillRect(w / 2 - 4, 0, 8, h * 0.55);
    });
    this._roadTex.wrapT = THREE.RepeatWrapping;
    return {
      sun,
      update(dt, now) {
        for (const t of trees) t.rotation.z = Math.sin(now / 1400 + t.userData.phase) * 0.03;
        for (const c of clouds) { c.position.x += dt * 1.2; if (c.position.x > 220) c.position.x = -220; }
      },
    };
  },

  drawSign(g, w, h, key, state) {
    g.fillStyle = { normal: '#0b6e3b', active: '#0f8a4c', wrong: '#d63c32' }[state];
    g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 28); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.beginPath(); g.roundRect(20, 20, w - 40, h - 40, 20); g.stroke();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 150px system-ui, sans-serif'; g.fillText(String(key), w / 2, h / 2 - 12);
    g.font = 'bold 34px system-ui, sans-serif';
    g.textAlign = 'left'; g.fillText('◀ smaller', 42, h - 52);
    g.textAlign = 'right'; g.fillText('bigger ▶', w - 42, h - 52);
  },

  makeRoad() {
    const map = this._roadTex.clone(); map.needsUpdate = true;
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.1, 1), new THREE.MeshLambertMaterial({ map }));
    m.receiveShadow = true;
    return m;
  },

  makeJunction({ SIGN_Z, SIGN_Y }, n, signTex) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.14, 32), new THREE.MeshLambertMaterial({ color: 0x4a4f57 }));
    base.receiveShadow = true;
    const ring = new THREE.Mesh(new THREE.RingGeometry(2.7, 3.2, 40), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0 }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.09;
    const sign = new THREE.Group();
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 4.4, 8), new THREE.MeshLambertMaterial({ color: 0x9aa3ad }));
    post.position.y = 2.2; post.castShadow = true;
    const board = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.6), new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide, transparent: true, alphaTest: 0.5 }));
    board.position.y = SIGN_Y; board.castShadow = true;
    sign.add(post, board); sign.position.set(0, 0, SIGN_Z);
    g.add(base, ring, sign);
    return { group: g, base, ring, sign, board };
  },

  makeStubEnd() {
    const cones = new THREE.Group();
    const coneMat = new THREE.MeshLambertMaterial({ color: 0xff7a1a }), stripe = new THREE.MeshLambertMaterial({ color: 0xffffff });
    for (const sx of [-1, 0, 1]) {
      const c = new THREE.Group();
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.9, 12), coneMat); cone.position.y = 0.45; cone.castShadow = true;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.27, 0.14, 12), stripe); band.position.y = 0.5;
      c.add(cone, band); c.position.x = sx * 1.1; cones.add(c);
    }
    return cones;
  },

  makeVehicle({ canvasTexture }) {
    const car = new THREE.Group(), rig = new THREE.Group(); car.add(rig);
    const RB = (w, h, d, r, mat, x, y, z) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), mat); m.position.set(x, y, z); m.castShadow = true; rig.add(m); return m; };
    const doorTex = canvasTexture(344, 216, (g, w, h) => {
      g.strokeStyle = 'rgba(40,46,54,.55)'; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, 6); g.lineTo(w / 2, h - 6); g.stroke();
      g.fillStyle = '#1f3b57'; for (const x of [22, w / 2 + 12]) { g.beginPath(); g.roundRect(x, 14, w / 2 - 34, 52, 10); g.fill(); }
      g.fillStyle = '#9aa3ad'; for (const x of [w / 2 - 22, w / 2 + 10]) { g.beginPath(); g.roundRect(x, 104, 12, 34, 5); g.fill(); }
      g.fillStyle = '#e8453c'; g.save(); g.translate(78, 150); g.fillRect(-26, -20, 52, 40); g.fillStyle = '#fff4e0'; g.fillRect(-4, -20, 8, 40); g.restore();
      g.fillStyle = '#e8453c'; g.font = 'bold 30px system-ui, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText('FAST', w / 2 + 16, 148); g.font = 'bold 18px system-ui, sans-serif'; g.fillText('PARCELS', w / 2 + 16, 176);
    });
    const plateTex = (n) => canvasTexture(160, 64, (g, w, h) => {
      g.fillStyle = '#ffd23f'; g.beginPath(); g.roundRect(2, 2, w - 4, h - 4, 8); g.fill(); g.strokeStyle = '#1b1f2a'; g.lineWidth = 3; g.stroke();
      g.fillStyle = '#1b1f2a'; g.font = 'bold 42px ui-monospace, Consolas, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), w / 2, h / 2 + 2);
    });
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.28), new THREE.MeshBasicMaterial({ map: plateTex('--') }));
    const paint = std(0xe8453c), cream = std(0xfff4e0), trim = std(0x2a2e36, { roughness: 0.8 });
    const glass = std(0x1f3b57, { roughness: 0.08, metalness: 0.6 }), chrome = std(0xdfe3e8, { roughness: 0.2, metalness: 0.9 });
    const headMat = std(0xfff6d5, { emissive: 0xfff2b0, emissiveIntensity: 0.9 });
    const tailMat = std(0x8a1010, { emissive: 0xff2020, emissiveIntensity: 0.3 });
    const blinkMats = { left: std(0x7a4a00, { emissive: 0xffa000, emissiveIntensity: 0 }), right: std(0x7a4a00, { emissive: 0xffa000, emissiveIntensity: 0 }) };
    RB(2.06, 0.62, 4.3, 0.26, paint, 0, 0.78, 0);
    RB(1.96, 1.12, 1.55, 0.4, paint, 0, 1.45, -1.25);
    RB(2.08, 1.4, 2.65, 0.38, cream, 0, 1.68, 0.72);
    RB(2.1, 0.2, 2.67, 0.08, paint, 0, 1.22, 0.72);
    const doors = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 1.08), new THREE.MeshStandardMaterial({ map: doorTex, transparent: true, roughness: 0.5 }));
    doors.position.set(0, 1.72, 2.056); rig.add(doors);
    for (const s of [-1, 1]) RB(0.08, 0.08, 2.3, 0.03, chrome, s * 0.82, 2.44, 0.72);
    const boxMat = std(0xc98a4b, { roughness: 0.8 }), tapeMat = std(0xf3e2b8, { roughness: 0.7 });
    for (const [x, z, w, h, d, ry] of [[-0.4, 0.2, 0.8, 0.42, 0.7, 0.1], [0.38, 0.35, 0.7, 0.5, 0.75, -0.15], [-0.1, 1.2, 0.9, 0.36, 0.6, 0.05]]) {
      const b = RB(w, h, d, 0.04, boxMat, x, 2.48 + h / 2, z); b.rotation.y = ry;
      const tape = RB(w + 0.01, 0.02, 0.14, 0.005, tapeMat, x, 2.48 + h + 0.005, z); tape.rotation.y = ry;
    }
    const ws = RB(1.66, 0.62, 0.08, 0.04, glass, 0, 1.68, -2.0); ws.rotation.x = -0.32;
    for (const s of [-1, 1]) {
      RB(0.06, 0.48, 0.85, 0.03, glass, s * 0.99, 1.68, -1.3);
      RB(0.1, 0.24, 0.32, 0.05, trim, s * 1.12, 1.62, -1.78);
      RB(0.36, 0.22, 0.08, 0.05, headMat, s * 0.68, 0.92, -2.13);
      RB(0.3, 0.32, 0.08, 0.05, tailMat, s * 0.78, 1.0, 2.14);
      const side = s < 0 ? 'left' : 'right';
      RB(0.2, 0.14, 0.08, 0.04, blinkMats[side], s * 0.92, 0.66, -2.14);
      RB(0.2, 0.14, 0.08, 0.04, blinkMats[side], s * 0.92, 0.66, 2.14);
    }
    RB(2.14, 0.26, 0.3, 0.12, trim, 0, 0.55, -2.15);
    RB(2.14, 0.26, 0.3, 0.12, trim, 0, 0.55, 2.15);
    RB(1.0, 0.22, 0.06, 0.04, trim, 0, 0.82, -2.14);
    RB(0.7, 0.16, 0.5, 0.07, std(0xffd23f, { emissive: 0xffb000, emissiveIntensity: 0.3 }), 0, 2.07, -1.3);
    plate.position.set(0, 0.55, 2.31); rig.add(plate);
    const wheels = [];
    const tireGeo = new THREE.CylinderGeometry(0.47, 0.47, 0.4, 24), rimGeo = new THREE.CylinderGeometry(0.27, 0.27, 0.42, 16);
    const spokeGeo = new THREE.BoxGeometry(0.44, 0.08, 0.43), tireMat = std(0x1b1f2a, { roughness: 0.9 });
    for (const [x, z, front] of [[-0.98, -1.4, true], [0.98, -1.4, true], [-0.98, 1.4, false], [0.98, 1.4, false]]) {
      const steer = new THREE.Group(); steer.position.set(x, 0.47, z);
      const spin = new THREE.Group();
      const tire = new THREE.Mesh(tireGeo, tireMat); tire.rotation.z = Math.PI / 2; tire.castShadow = true;
      const rim = new THREE.Mesh(rimGeo, chrome); rim.rotation.z = Math.PI / 2;
      const s1 = new THREE.Mesh(spokeGeo, trim), s2 = s1.clone(); s2.rotation.x = Math.PI / 2;
      spin.add(tire, rim, s1, s2); steer.add(spin); car.add(steer);
      wheels.push({ steer, spin, front });
    }
    return {
      car, rig, wheels, tailMats: [tailMat], blinkMats, labelY: 3.7,
      exhaust: new THREE.Vector3(0.6, 0.4, 2.35),
      setNumber(n) { plate.material.map = plateTex(n); },
    };
  },
};
