// Neon Night: a hover car glides along glowing roads in a synthwave city.
import { THREE } from '../engine.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const PINK = 0xff2fa8, CYAN = 0x19f6ff, YELLOW = 0xffe94d, PURPLE = 0x7b2dff;
const glow = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.6, ...o });

function neonText(g, text, x, y, color, blur = 22) {
  g.shadowColor = color; g.shadowBlur = blur; g.fillStyle = color;
  g.fillText(text, x, y); g.shadowBlur = blur / 2; g.fillText(text, x, y);
  g.shadowBlur = 0; g.fillStyle = '#ffffff'; g.globalAlpha = 0.55; g.fillText(text, x, y); g.globalAlpha = 1;
}

export default {
  title: 'Fork in the Road: Neon Night',
  startTitle: '🌆 Neon Night',
  words: {
    junction: 'node',
    intro: 'You race numbered parcels through a neon city whose roads form a <b>binary search tree</b>.',
    rule0: 'The first number in the array, <code>arr[0]</code>, becomes the first node: the <b>root</b>.',
    rule3: "When the road ends at a red barrier, a new glowing node is built there with your parcel's number.",
  },
  shadows: false,
  speed: 19,
  label: { bg: '#ff2fa8', fg: '#fff', font: 'Consolas, ui-monospace, monospace' },
  blinker: { left: '#19b8ff', right: '#ff2f6d' },
  puff: { color: [PINK, CYAN], size: 0.15, life: 0.45, grow: -0.6, opacity: 0.85, rise: 0, interval: 0.025, additive: true },
  confetti: [PINK, CYAN, YELLOW, PURPLE, 0xffffff],
  spark: [CYAN, 0xffffff, YELLOW],
  map: { edge: '#5a3d8a', route: '#ff2fa8', node: '#19f6ff', nodeText: '#0a0018', routeNode: '#ff9fd6', cur: '#ffe94d', darkText: '#0a0018', car: '#ff2fa8' },

  css: `
    html, body { background:#0a0018; color:#ece6ff; font-family:Consolas, ui-monospace, monospace; }
    .card { background:rgba(14,4,34,.84); border:1.5px solid #ff2fa8; border-radius:10px;
            box-shadow:0 0 18px rgba(255,47,168,.45), inset 0 0 14px rgba(123,45,255,.25); color:#ece6ff; }
    #parcel { background:#0a0018; color:#19f6ff; border:2px solid #19f6ff; box-shadow:0 0 14px #19f6ff, inset 0 0 10px rgba(25,246,255,.4);
              text-shadow:0 0 10px #19f6ff; font-family:Consolas, monospace; }
    #parcelBox small, #panel h4 { color:#c58bff; }
    #queue .br { color:#c58bff; }
    #queue .chip { background:#1d0b3a; color:#b9a7e6; }
    #queue .chip.done { background:#123a3f; color:#19f6ff; }
    #queue .chip.root { background:#ff2fa8; color:#fff; box-shadow:0 0 8px #ff2fa8; }
    #queue .chip.cur { background:#19f6ff; color:#0a0018; box-shadow:0 0 12px #19f6ff; }
    #route .l { color:#19b8ff; } #route .r { color:#ff5c8a; } #route .new { color:#7dff9b; }
    #message { background:#0a0018 !important; border:2px solid; font-family:Consolas, monospace; }
    #message.info { color:#19f6ff; border-color:#19f6ff; box-shadow:0 0 16px #19f6ff; }
    #message.good { color:#7dff9b; border-color:#7dff9b; box-shadow:0 0 16px #7dff9b; }
    #message.bad { color:#ff5c8a; border-color:#ff5c8a; box-shadow:0 0 16px #ff5c8a; }
    #code div.on { background:#ff2fa8; color:#fff; box-shadow:0 0 10px #ff2fa8; }
    #minimap { background:#0d0221; border:1px solid #3a1d66; }
    #controls button { background:#0a0018 !important; border:2px solid; border-radius:8px; font-family:Consolas, monospace; }
    #leftBtn { color:#19b8ff; border-color:#19b8ff !important; box-shadow:0 0 14px #19b8ff !important; }
    #rightBtn { color:#ff2f6d; border-color:#ff2f6d !important; box-shadow:0 0 14px #ff2f6d !important; }
    kbd { background:rgba(255,255,255,.12); }
    .screen { background:rgba(5,0,20,.72); }
    .screen h1 { color:#ff2fa8; text-shadow:0 0 14px #ff2fa8; }
    .screen code { color:#19f6ff; }
    .modes button { background:#0a0018; border:2px solid #19f6ff; color:#19f6ff; border-radius:8px; font-family:Consolas, monospace; }
    .modes button.primary { background:#19f6ff; color:#0a0018; box-shadow:0 0 16px #19f6ff; }
    .stats div { background:#1d0b3a; } .stats b { color:#19f6ff; text-shadow:0 0 8px #19f6ff; }
    .insight { background:#2a0f45; }
  `,

  setupWorld({ scene, renderer, camera, canvasTexture }) {
    scene.background = new THREE.Color(0x0a0018);
    scene.fog = new THREE.Fog(0x1a0533, 60, 220);
    scene.add(new THREE.HemisphereLight(0x8a7cff, 0xff2fa8, 1.1));
    const key = new THREE.DirectionalLight(0xc9b8ff, 1.2); key.position.set(10, 30, 20); scene.add(key);

    // glowing grid floor
    const grid = canvasTexture(128, 128, (g, w, h) => {
      g.fillStyle = '#0d0221'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#b5179e'; g.lineWidth = 4; g.shadowColor = '#ff2fa8'; g.shadowBlur = 10;
      g.strokeRect(0, 0, w, h);
    });
    grid.wrapS = grid.wrapT = THREE.RepeatWrapping; grid.repeat.set(250, 250);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), new THREE.MeshBasicMaterial({ map: grid }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -0.05; scene.add(floor);

    // striped synthwave sun on the horizon
    const sunTex = canvasTexture(512, 512, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffe94d'); gr.addColorStop(0.55, '#ff7a3d'); gr.addColorStop(1, '#ff2fa8');
      g.fillStyle = gr; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 4, 0, Math.PI * 2); g.fill();
      g.globalCompositeOperation = 'destination-out';
      for (let k = 0; k < 7; k++) { const y = h * 0.55 + k * 30, t = 4 + k * 3; g.fillRect(0, y, w, t); }
    });
    const sunDisc = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshBasicMaterial({ map: sunTex, transparent: true, fog: false, depthWrite: false }));
    scene.add(sunDisc);
    // mountains: wireframe triangles along the horizon
    const mtn = new THREE.Group();
    for (let k = 0; k < 18; k++) {
      const m = new THREE.Mesh(new THREE.ConeGeometry(30 + Math.random() * 30, 25 + Math.random() * 35, 4, 3), new THREE.MeshBasicMaterial({ color: PURPLE, wireframe: true, fog: false, transparent: true, opacity: 0.5 }));
      m.position.set(-450 + k * 52 + Math.random() * 20, 8, -40 - Math.random() * 30); mtn.add(m);
    }
    scene.add(mtn);

    // neon skyscrapers
    const winTex = canvasTexture(64, 128, (g, w, h) => {
      g.fillStyle = '#120626'; g.fillRect(0, 0, w, h);
      for (let y = 6; y < h; y += 12) for (let x = 6; x < w; x += 14) {
        if (Math.random() < 0.55) { g.fillStyle = ['#19f6ff', '#ff2fa8', '#ffe94d', '#7b2dff'][Math.floor(Math.random() * 4)]; g.globalAlpha = 0.5 + Math.random() * 0.5; g.fillRect(x, y, 8, 5); g.globalAlpha = 1; }
      }
    });
    winTex.wrapS = winTex.wrapT = THREE.RepeatWrapping;
    const edgeMats = [glow(CYAN), glow(PINK), glow(PURPLE)];
    for (let k = 0; k < 110; k++) {
      const w = 8 + Math.random() * 12, d = 8 + Math.random() * 12, h = 14 + Math.random() * 55;
      const tex = winTex.clone(); tex.needsUpdate = true; tex.repeat.set(w / 10, h / 18);
      const geo = new THREE.BoxGeometry(w, h, d);
      const b = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex }));
      const side = k % 2 ? 1 : -1;
      b.position.set(side * (80 + Math.random() * 150), h / 2, 40 - Math.random() * 380);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: edgeMats[k % 3].color }));
      b.add(edges); scene.add(b);
    }

    // bloom makes every neon tube glow
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.75, 0.35, 0.55);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());

    this._roadTex = canvasTexture(128, 128, (g, w, h) => {
      g.fillStyle = '#07020f'; g.fillRect(0, 0, w, h);
      g.shadowColor = '#19f6ff'; g.shadowBlur = 12; g.fillStyle = '#19f6ff';
      g.fillRect(6, 0, 7, h); g.fillRect(w - 13, 0, 7, h);
      g.shadowColor = '#ff2fa8'; g.fillStyle = '#ff2fa8'; g.fillRect(w / 2 - 3, 0, 6, h * 0.5);
    });
    this._roadTex.wrapT = THREE.RepeatWrapping;
    return {
      update(dt, now, { car }) {
        sunDisc.position.set(car.position.x, 55, car.position.z - 330);
        mtn.position.set(car.position.x * 0.9, 0, car.position.z - 260);
      },
      render() { composer.render(); },
      resize(w, h) { composer.setSize(w, h); bloom.setSize(w / 2, h / 2); },
    };
  },

  drawSign(g, w, h, key, state) {
    const edge = { normal: '#ff2fa8', active: '#ffe94d', wrong: '#ff3030' }[state];
    const text = { normal: '#19f6ff', active: '#ffe94d', wrong: '#ff5c5c' }[state];
    g.fillStyle = 'rgba(8,2,20,.92)'; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 22); g.fill();
    g.strokeStyle = edge; g.lineWidth = 8; g.shadowColor = edge; g.shadowBlur = 18;
    g.beginPath(); g.roundRect(22, 22, w - 44, h - 44, 18); g.stroke(); g.shadowBlur = 0;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 140px Consolas, ui-monospace, monospace'; neonText(g, String(key), w / 2, h / 2 - 14, text);
    g.font = 'bold 30px Consolas, ui-monospace, monospace';
    g.textAlign = 'left'; neonText(g, '◀ smaller', 46, h - 54, '#19b8ff', 10);
    g.textAlign = 'right'; neonText(g, 'bigger ▶', w - 46, h - 54, '#ff5c8a', 10);
  },

  makeRoad() {
    const map = this._roadTex.clone(); map.needsUpdate = true;
    return new THREE.Mesh(new THREE.BoxGeometry(1, 0.1, 1), new THREE.MeshBasicMaterial({ map }));
  },

  makeJunction({ SIGN_Z, SIGN_Y }, n, signTex) {
    const g = new THREE.Group();
    const base = new THREE.Group();
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.14, 40), glow(0x07020f)); base.add(disc);
    const tube = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.08, 8, 48), glow(CYAN)); tube.rotation.x = Math.PI / 2; tube.position.y = 0.08; base.add(tube);
    const inner = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.05, 8, 36), glow(PINK)); inner.rotation.x = Math.PI / 2; inner.position.y = 0.08; base.add(inner);
    const ring = new THREE.Mesh(new THREE.RingGeometry(2.9, 3.4, 48), new THREE.MeshBasicMaterial({ color: YELLOW, transparent: true, opacity: 0 }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.1;
    const sign = new THREE.Group();
    for (const s of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, SIGN_Y, 6), glow(PINK)); post.position.set(s * 1.9, SIGN_Y / 2, 0); sign.add(post);
    }
    const board = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.6), new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide, transparent: true, alphaTest: 0.1 }));
    board.position.y = SIGN_Y; sign.add(board);
    sign.position.set(0, 0, SIGN_Z);
    g.add(base, ring, sign);
    return { group: g, base, ring, sign, board, inner, phase: n.key };
  },
  animateJunction(v, dt, now) {
    v.inner.rotation.z = now / 900 + v.phase;
    v.inner.scale.setScalar(1 + Math.sin(now / 400 + v.phase) * 0.08);
  },

  makeStubEnd({ canvasTexture }) {
    const g = new THREE.Group();
    const stripes = canvasTexture(256, 64, (c, w, h) => {
      c.fillStyle = '#1a0006'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#ff2040';
      for (let x = -h; x < w; x += 44) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 22, h); c.lineTo(x + 22 + h, 0); c.lineTo(x + h, 0); c.fill(); }
    });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.5, 0.16), new THREE.MeshBasicMaterial({ map: stripes }));
    bar.position.y = 0.9; g.add(bar);
    for (const s of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 6), glow(0xff2040)); p.position.set(s * 1.25, 0.45, 0); g.add(p);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), glow(0xff3050)); lamp.position.set(s * 1.25, 1.25, 0); g.add(lamp);
    }
    return g;
  },

  makeVehicle({ canvasTexture }) {
    const car = new THREE.Group(), rig = new THREE.Group(); car.add(rig);
    const RB = (w, h, d, r, mat, x, y, z) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat); m.position.set(x, y, z); rig.add(m); return m; };
    const shell = std(0x6a35c8, { emissive: 0x2a0f66, emissiveIntensity: 0.6, roughness: 0.3 }), trim = std(0x120626, { roughness: 0.6 });
    RB(2.1, 0.45, 4.2, 0.2, shell, 0, 0, 0);
    const nose = RB(1.9, 0.3, 1.2, 0.14, shell, 0, -0.05, -2.2); nose.rotation.x = 0.12;
    RB(1.5, 0.5, 1.9, 0.24, std(0x19f6ff, { emissive: 0x0a6a80, emissiveIntensity: 0.6, roughness: 0.05, transparent: true, opacity: 0.85 }), 0, 0.42, 0.1);
    RB(2.3, 0.1, 0.6, 0.04, trim, 0, 0.42, 1.9);                         // rear spoiler
    for (const s of [-1, 1]) RB(0.1, 0.36, 0.4, 0.04, trim, s * 1.0, 0.24, 1.9);
    for (const s of [-1, 1]) RB(0.05, 0.07, 3.9, 0.02, glow(PINK), s * 1.06, 0.02, 0);   // side neon strips
    RB(1.6, 0.08, 0.06, 0.02, glow(CYAN), 0, 0.05, -2.78);                              // headlight bar
    const tailMat = std(0x400010, { emissive: 0xff2050, emissiveIntensity: 0.3 });
    RB(1.8, 0.12, 0.06, 0.03, tailMat, 0, 0.1, 2.11);
    const blinkMats = { left: std(0x3a2400, { emissive: 0xffa000, emissiveIntensity: 0 }), right: std(0x3a2400, { emissive: 0xffa000, emissiveIntensity: 0 }) };
    for (const [s, side] of [[-1, 'left'], [1, 'right']]) { RB(0.25, 0.1, 0.06, 0.03, blinkMats[side], s * 0.85, 0.1, -2.8); RB(0.22, 0.1, 0.06, 0.03, blinkMats[side], s * 0.98, 0.1, 2.11); }
    // hover pads and underglow
    const pads = [];
    for (const [x, z] of [[-0.8, -1.4], [0.8, -1.4], [-0.8, 1.4], [0.8, 1.4]]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.12, 20), glow(CYAN)); p.position.set(x, -0.27, z); rig.add(p); pads.push(p);
    }
    const glowTex = canvasTexture(128, 256, (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
      gr.addColorStop(0, 'rgba(255,47,168,1)'); gr.addColorStop(1, 'rgba(255,47,168,0)');
      g.setTransform(1, 0, 0, 2, 0, -h / 2); g.fillStyle = gr; g.fillRect(0, 0, w, h * 2);
    });
    const under = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 6.2), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    under.rotation.x = -Math.PI / 2; under.position.y = 0.06 - 0.75; car.add(under);   // the glow lies on the road
    const plateTex = (n) => canvasTexture(160, 64, (g, w, h) => {
      g.fillStyle = '#07020f'; g.fillRect(0, 0, w, h); g.font = 'bold 44px Consolas, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
      neonText(g, String(n), w / 2, h / 2 + 2, '#19f6ff', 10);
    });
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.3), new THREE.MeshBasicMaterial({ map: plateTex('--') }));
    plate.position.set(0, -0.08, 2.12); rig.add(plate);
    return {
      car, rig, wheels: [], tailMats: [tailMat], blinkMats, labelY: 2.1, altitude: 0.75, hover: 0.1,
      roll: { k: 0.12, max: 0.32 },
      exhaust: [new THREE.Vector3(-0.6, -0.1, 2.2), new THREE.Vector3(0.6, -0.1, 2.2)],
      setNumber(n) { plate.material.map = plateTex(n); },
      animate(dt, now, { speed }) {
        under.material.opacity = 0.7 + Math.sin(now / 120) * 0.15 + speed * 0.15;
        for (const p of pads) p.scale.setScalar(1 + Math.sin(now / 60) * 0.05);
      },
    };
  },
};
