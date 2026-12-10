// Toy Railway: a wooden toy steam train on a track built on the playroom table.
import { THREE } from '../engine.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const paint = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0, ...o });
const RED = 0xd63c32, GREEN = 0x2f7d4a, BLUE = 0x2b59c3, YELLOW = 0xf2b632, WOOD = 0xe8c38f;

function woodTexture(canvasTexture, w, h, base, grain, planks = 0) {
  return canvasTexture(w, h, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    g.strokeStyle = grain; g.globalAlpha = 0.35;
    for (let k = 0; k < 40; k++) {
      g.lineWidth = 1 + Math.random() * 2; g.beginPath();
      const y = Math.random() * h; g.moveTo(0, y);
      g.bezierCurveTo(w * 0.3, y + (Math.random() - 0.5) * 10, w * 0.7, y + (Math.random() - 0.5) * 10, w, y);
      g.stroke();
    }
    g.globalAlpha = 0.6; g.lineWidth = 3;
    for (let k = 1; k <= planks; k++) { g.beginPath(); g.moveTo(0, k * h / planks - 1); g.lineTo(w, k * h / planks - 1); g.stroke(); }
    g.globalAlpha = 1;
  });
}

export default {
  title: 'Fork in the Road: Toy Railway',
  startTitle: '🚂 Toy Railway',
  words: {
    junction: 'station',
    intro: 'You run a toy train that delivers numbered parcels on a wooden track shaped like a <b>binary search tree</b>.',
    rule0: 'The first number in the array, <code>arr[0]</code>, becomes the first station: the <b>root</b>.',
    rule3: "When the track ends at a buffer stop, a new station is built there with your parcel's number.",
  },
  speed: 14,
  roadY: 0.11,
  label: { bg: '#d63c32', fg: '#fff8e7', font: '"Trebuchet MS", system-ui, sans-serif' },
  puff: { color: [0xffffff, 0xf1f1f1, 0xe2e2e2], size: 0.26, life: 0.9, grow: 1.2, opacity: 0.6, rise: 1.1, interval: 0.15 },
  particleFloor: 0.25,
  confetti: [RED, YELLOW, BLUE, GREEN, 0xffffff],
  spark: [YELLOW, 0xffffff, GREEN],
  baseScalesY: true,
  map: { edge: '#c8955a', route: '#d63c32', node: '#2f7d4a', routeNode: '#f2b632', cur: '#d63c32', darkText: '#1b1f2a', car: '#2b59c3' },

  css: `
    html, body { background:#f3e6cf; font-family:"Trebuchet MS", "Comic Sans MS", system-ui, sans-serif; }
    .card { background:#fffaf0; border:3px solid #8a5a33; border-radius:10px; box-shadow:5px 5px 0 #8a5a33; }
    #parcel { background:#d63c32; border-radius:8px; font-family:"Trebuchet MS", sans-serif; box-shadow:inset 0 -5px 0 rgba(0,0,0,.2); }
    #parcelBox small, #panel h4 { color:#8a5a33; }
    #queue .chip { background:#f3e6cf; color:#6b4a2b; border:1.5px solid #d9b98a; }
    #queue .chip.done { background:#dcefd9; color:#2f7d4a; border-color:#9fcf9a; }
    #queue .chip.root { background:#2f7d4a; color:#fff; border-color:#2f7d4a; }
    #queue .chip.cur { background:#d63c32; color:#fff; border-color:#d63c32; }
    #message { border:3px solid #1b1f2a; border-radius:10px; box-shadow:4px 4px 0 #1b1f2a; font-family:"Trebuchet MS", sans-serif; }
    #message.info { background:#2b59c3; } #message.good { background:#2f7d4a; } #message.bad { background:#d63c32; }
    #code div.on { background:#f2b632; }
    #minimap { background:#f6ead2; border:2px dashed #d9b98a; }
    #controls button { border:3px solid #1b1f2a; border-radius:10px; box-shadow:5px 5px 0 #1b1f2a; font-family:"Trebuchet MS", sans-serif; }
    #controls button:active { transform:translate(3px,3px); box-shadow:2px 2px 0 #1b1f2a; }
    #leftBtn { background:#2b59c3; } #rightBtn { background:#d63c32; }
    .screen { background:rgba(120,80,40,.45); }
    .screen .card { background:#fffaf0; }
    .modes button { border:3px solid #1b1f2a; color:#1b1f2a; border-radius:10px; box-shadow:4px 4px 0 #1b1f2a; }
    .modes button.primary { background:#f2b632; color:#1b1f2a; }
    .stats div { background:#f3e6cf; border:2px solid #d9b98a; } .insight { background:#fff0c2; border:2px dashed #f2b632; }
  `,

  setupWorld({ scene, canvasTexture }) {
    scene.background = new THREE.Color(0xf3e6cf);
    scene.fog = new THREE.Fog(0xf3e6cf, 80, 260);
    scene.add(new THREE.HemisphereLight(0xfff6e5, 0xa0703f, 1.5));
    const sun = new THREE.DirectionalLight(0xfff0d6, 1.8);
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 90 });
    sun.shadow.bias = -0.0015;
    scene.add(sun, sun.target);

    const table = woodTexture(canvasTexture, 512, 512, '#c98d55', '#8a5a33', 4);
    table.wrapS = table.wrapT = THREE.RepeatWrapping; table.repeat.set(70, 70);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), new THREE.MeshLambertMaterial({ map: table }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.05; ground.receiveShadow = true; scene.add(ground);

    // toy blocks with letters, plush trees and little houses around the track
    const props = [];
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ123456789';
    const colors = ['#d63c32', '#2b59c3', '#2f7d4a', '#f2b632', '#8e44ad', '#ff7a1a'];
    const blockTex = (ch, col) => canvasTexture(128, 128, (g, w, h) => {
      g.fillStyle = '#f6e3c0'; g.fillRect(0, 0, w, h);
      g.strokeStyle = col; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20);
      g.fillStyle = col; g.font = 'bold 80px "Trebuchet MS", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, w / 2, h / 2 + 4);
    });
    const place = (obj, k) => {
      const side = k % 2 ? 1 : -1;
      obj.position.set(side * (70 + Math.random() * 140), 0, 40 - Math.random() * 360);
      obj.rotation.y = Math.random() * Math.PI; scene.add(obj); props.push(obj);
    };
    for (let k = 0; k < 40; k++) {
      const s = 3 + Math.random() * 3, col = colors[k % colors.length];
      const b = new THREE.Mesh(new RoundedBoxGeometry(s, s, s, 3, 0.3), new THREE.MeshLambertMaterial({ map: blockTex(letters[k % letters.length], col) }));
      b.castShadow = true; place(b, k); b.position.y = s / 2;
      if (k % 4 === 0) { const top = b.clone(); top.scale.setScalar(0.8); top.position.y = s + s * 0.4; top.rotation.y = 0.5; b.add(top); top.position.set(0, s * 0.9, 0); }
    }
    const trunk = paint(0x8a5a33);
    for (let k = 0; k < 50; k++) {
      const t = new THREE.Group();
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 3, 10), trunk); tr.position.y = 1.5;
      const crown = new THREE.Mesh(new THREE.SphereGeometry(2.6, 16, 12), paint([0x4caf50, 0x66bb6a, 0x8bc34a][k % 3], { roughness: 0.9 }));
      crown.position.y = 4.6; crown.scale.y = 1.15; crown.castShadow = true;
      t.add(tr, crown); t.scale.setScalar(1 + Math.random()); place(t, k + 1);
    }
    for (let k = 0; k < 16; k++) {
      const h = new THREE.Group();
      const body = new THREE.Mesh(new RoundedBoxGeometry(6, 5, 6, 2, 0.3), paint([0xfff4dc, 0xffd9b3, 0xcde7ff][k % 3]));
      body.position.y = 2.5;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(5, 3.5, 4), paint([RED, BLUE, GREEN][k % 3]));
      roof.position.y = 6.75; roof.rotation.y = Math.PI / 4;
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.4, 0.1), paint(0x8a5a33)); door.position.set(0, 1.2, 3.02);
      body.castShadow = roof.castShadow = true;
      h.add(body, roof, door); place(h, k);
    }

    this._trackTex = canvasTexture(128, 128, (g, w, h) => {
      g.fillStyle = '#e8c38f'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#c99a62'; g.lineWidth = 1.5; g.globalAlpha = 0.5;
      for (let k = 0; k < 10; k++) { const x = Math.random() * w; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (Math.random() - 0.5) * 6, h); g.stroke(); }
      g.globalAlpha = 1;
      g.fillStyle = '#a8743f'; g.fillRect(w * 0.27, 0, 10, h); g.fillRect(w * 0.73 - 10, 0, 10, h);
      g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, 0, 4, h); g.fillRect(w - 4, 0, 4, h);
    });
    this._trackTex.wrapT = THREE.RepeatWrapping;
    this._wood = woodTexture(canvasTexture, 256, 256, '#e8c38f', '#b07a45');
    return { sun };
  },

  drawSign(g, w, h, key, state) {
    const fill = { normal: '#f6dcae', active: '#ffe27a', wrong: '#ff8a80' }[state];
    g.fillStyle = '#8a5a33'; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 26); g.fill();
    g.fillStyle = fill; g.beginPath(); g.roundRect(18, 18, w - 36, h - 36, 18); g.fill();
    g.strokeStyle = 'rgba(138,90,51,.25)'; g.lineWidth = 2;
    for (let y = 40; y < h - 30; y += 22) { g.beginPath(); g.moveTo(26, y); g.bezierCurveTo(w * 0.3, y + 5, w * 0.7, y - 5, w - 26, y); g.stroke(); }
    g.fillStyle = '#8a5a33';
    for (const [x, y] of [[34, 34], [w - 34, 34], [34, h - 34], [w - 34, h - 34]]) { g.beginPath(); g.arc(x, y, 7, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#1f3b57'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 140px "Trebuchet MS", "Comic Sans MS", sans-serif'; g.fillText(String(key), w / 2, h / 2 - 14);
    g.font = 'bold 30px "Trebuchet MS", sans-serif';
    g.fillStyle = '#2b59c3'; g.textAlign = 'left'; g.fillText('◀ smaller', 54, h - 56);
    g.fillStyle = '#d63c32'; g.textAlign = 'right'; g.fillText('bigger ▶', w - 54, h - 56);
  },

  makeRoad() {
    const map = this._trackTex.clone(); map.needsUpdate = true;
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.22, 1), new THREE.MeshLambertMaterial({ map }));
    m.receiveShadow = true; m.castShadow = true;
    return m;
  },

  makeJunction({ SIGN_Z, SIGN_Y }, n, signTex) {
    const g = new THREE.Group();
    const base = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 3.0, 0.2, 36), paint(0xc8955a)); plinth.position.y = 0.1; plinth.receiveShadow = true;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 0.06, 36), new THREE.MeshLambertMaterial({ map: this._wood })); top.position.y = 0.21; top.receiveShadow = true;
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 4.9), paint(0xd9a86c)); bridge.position.y = 0.24;
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 14), paint(RED)); pin.position.y = 0.3;
    base.add(plinth, top, bridge, pin);
    const ring = new THREE.Mesh(new THREE.RingGeometry(3.1, 3.6, 40), new THREE.MeshBasicMaterial({ color: YELLOW, transparent: true, opacity: 0 }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06;
    const sign = new THREE.Group();
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 4.4, 10), paint(RED)); post.position.y = 2.2; post.castShadow = true;
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 0.3, 14), paint(YELLOW)); foot.position.y = 0.15;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), paint(YELLOW)); ball.position.y = SIGN_Y + 1.5;
    const board = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.6), new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide, transparent: true, alphaTest: 0.5 }));
    board.position.y = SIGN_Y; board.castShadow = true;
    sign.add(post, foot, ball, board); sign.position.set(0, 0, SIGN_Z);
    g.add(base, ring, sign);
    return { group: g, base, ring, sign, board, bridge, turn: 0 };
  },
  animateJunction(v, dt) {
    // the turntable swings its bridge toward the exit the train is taking
    v.bridge.rotation.y += (v.turn - v.bridge.rotation.y) * Math.min(1, dt * 4);
  },
  onCorrect(v, side) { v.turn = side === 'left' ? 0.45 : -0.45; setTimeout(() => { v.turn = 0; }, 1800); },
  onWrong(v) { v.turn = 0; },

  makeStubEnd() {
    const g = new THREE.Group();
    const wood = paint(0x6b4a2b), red = paint(RED), black = paint(0x2a2e36);
    for (const s of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.1, 0.3), wood); post.position.set(s * 0.9, 0.55, 0.2); post.castShadow = true; g.add(post);
      const buf = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.4, 14), black); buf.rotation.x = Math.PI / 2; buf.position.set(s * 0.9, 0.75, -0.2); g.add(buf);
    }
    const beam = new THREE.Mesh(new RoundedBoxGeometry(2.4, 0.5, 0.3, 2, 0.08), red); beam.position.set(0, 0.95, 0.1); beam.castShadow = true; g.add(beam);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), paint(0xff3030, { emissive: 0xff2020, emissiveIntensity: 0.8 })); lamp.position.set(0, 1.35, 0.1); g.add(lamp);
    return g;
  },

  makeVehicle({ canvasTexture }) {
    const car = new THREE.Group(), rig = new THREE.Group(); car.add(rig);
    const add = (geo, mat, x, y, z, rx = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.x = rx; m.castShadow = true; rig.add(m); return m; };
    const red = paint(RED), green = paint(GREEN), black = paint(0x2a2e36), gold = paint(YELLOW, { metalness: 0.4, roughness: 0.35 });
    add(new RoundedBoxGeometry(1.9, 0.4, 4.6, 2, 0.1), red, 0, 0.62, 0);                       // chassis
    add(new THREE.CylinderGeometry(0.72, 0.72, 2.7, 22), green, 0, 1.45, -0.75, Math.PI / 2);   // boiler
    for (const z of [-1.7, -0.75, 0.2]) add(new THREE.TorusGeometry(0.73, 0.05, 6, 22), gold, 0, 1.45, z);
    add(new THREE.CylinderGeometry(0.75, 0.75, 0.35, 22), black, 0, 1.45, -2.15, Math.PI / 2);  // smokebox
    add(new THREE.CylinderGeometry(0.32, 0.22, 0.9, 14), black, 0, 2.4, -1.65);                 // chimney
    add(new THREE.CylinderGeometry(0.38, 0.38, 0.12, 14), black, 0, 2.88, -1.65);
    add(new THREE.SphereGeometry(0.32, 14, 10), gold, 0, 2.1, -0.55);                            // dome
    add(new RoundedBoxGeometry(1.9, 1.55, 1.5, 2, 0.1), green, 0, 1.6, 1.35);                   // cab
    add(new RoundedBoxGeometry(2.2, 0.18, 1.85, 2, 0.08), red, 0, 2.45, 1.35);                   // cab roof
    const win = paint(0x1f3b57, { roughness: 0.15 });
    for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.04, 0.55, 0.7), win, s * 0.96, 1.9, 1.35);
    add(new THREE.BoxGeometry(1.3, 0.5, 0.04), win, 0, 1.95, 0.59);
    const catcher = add(new THREE.ConeGeometry(0.95, 0.75, 4, 1), paint(YELLOW), 0, 0.55, -2.45, -Math.PI / 2);
    catcher.rotation.z = Math.PI / 4; catcher.scale.set(1, 1, 0.5);
    const headMat = paint(0xfff6d5, { emissive: 0xfff2b0, emissiveIntensity: 0.9 });
    add(new THREE.CylinderGeometry(0.2, 0.2, 0.2, 14), headMat, 0, 2.0, -2.25, Math.PI / 2);
    const tailMat = paint(0x8a1010, { emissive: 0xff2020, emissiveIntensity: 0.3 });
    add(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 12), tailMat, 0.6, 0.95, 2.33, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 12), tailMat, -0.6, 0.95, 2.33, Math.PI / 2);
    const blinkMats = { left: paint(0x7a4a00, { emissive: 0xffa000, emissiveIntensity: 0 }), right: paint(0x7a4a00, { emissive: 0xffa000, emissiveIntensity: 0 }) };
    for (const [s, side] of [[-1, 'left'], [1, 'right']]) {
      add(new THREE.SphereGeometry(0.13, 10, 8), blinkMats[side], s * 0.98, 2.2, 0.62);
      add(new THREE.SphereGeometry(0.13, 10, 8), blinkMats[side], s * 0.75, 0.95, -2.3);
    }
    // number plate on the back of the cab
    const plateTex = (n) => canvasTexture(160, 80, (g, w, h) => {
      g.fillStyle = '#f2b632'; g.beginPath(); g.roundRect(3, 3, w - 6, h - 6, 12); g.fill();
      g.strokeStyle = '#8a5a33'; g.lineWidth = 5; g.stroke();
      g.fillStyle = '#1b1f2a'; g.font = 'bold 50px "Trebuchet MS", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), w / 2, h / 2 + 3);
    });
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshBasicMaterial({ map: plateTex('--') }));
    plate.position.set(0, 1.55, 2.11); rig.add(plate);
    // red spoked wheels and the coupling rods that pump with them
    const wheels = [];
    const wheelGeo = new THREE.CylinderGeometry(0.44, 0.44, 0.2, 22), hubGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.24, 10), spokeGeo = new THREE.BoxGeometry(0.21, 0.07, 0.8);
    const rods = [];
    for (const x of [-1.03, 1.03]) {
      for (const z of [-1.3, 0, 1.3]) {
        const steer = new THREE.Group(); steer.position.set(x, 0.44, z);
        const spin = new THREE.Group();
        const w = new THREE.Mesh(wheelGeo, red); w.rotation.z = Math.PI / 2; w.castShadow = true;
        const hub = new THREE.Mesh(hubGeo, gold); hub.rotation.z = Math.PI / 2;
        spin.add(w, hub);
        for (let k = 0; k < 3; k++) { const sp = new THREE.Mesh(spokeGeo, paint(0xfff4dc)); sp.rotation.x = k * Math.PI / 3; spin.add(sp); }
        steer.add(spin); car.add(steer);
        wheels.push({ steer, spin, front: false });
      }
      const rod = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 2.9), paint(0x9aa3ad, { metalness: 0.7, roughness: 0.3 }));
      rod.position.set(x * 1.14, 0.44, 0); car.add(rod); rods.push(rod);
    }
    return {
      car, rig, wheels, tailMats: [tailMat], blinkMats, labelY: 3.6, altitude: 0.22, wheelRadius: 0.44,
      roll: { k: 0.03, max: 0.05 },
      exhaust: new THREE.Vector3(0, 2.95, -1.65),
      setNumber(n) { plate.material.map = plateTex(n); },
      animate() {
        const a = wheels[0].spin.rotation.x;
        for (const r of rods) { r.position.y = 0.44 + Math.cos(a) * 0.24; r.position.z = Math.sin(a) * 0.24; }
      },
    };
  },
};
