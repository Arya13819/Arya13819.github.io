/* ==========================================================================
   scene.js: procedural night-time desk (Three.js r160, primitives only).
   Used by the default page (and later the /swe hero).

   API:  const s = createDeskScene(canvas, { lite, reduceMotion, observe })
         s.setProgress(0..1)  camera dolly toward the monitor (scroll)
         s.toggleLamp()       lamp on/off
         s.toggleScreen()     monitor: code editor ⇄ DEBUG RUN terminal
         s.onChange(cb)       cb({ lampOn, mode })
         s.onHover(cb)        cb(true|false) when pointer is over a clickable object

   Tweakables are grouped in CONFIG below (lamp colour, camera path, etc.).
   ========================================================================== */
import * as THREE from 'three';

export const CONFIG = {
  lampColor: 0xffa24c,         // warm orange bulb
  lampSpot: 24,                // SpotLight intensity (physical units)
  lampPoint: 2.2,              // PointLight intensity around the bulb
  bg: 0x070b16,                // matches the page background (fog colour too)
  // Camera path: start (hero) → end (close-up on the monitor) as the user scrolls
  camStart: { pos: [0.55, 1.62, 3.2], look: [0.3, 1.0, -0.1] },
  camEnd:   { pos: [0.12, 1.2, 1.05], look: [0.12, 1.14, -0.3] },
  viewShift: 0.2,              // shifts the scene right on wide screens so hero text sits left
};

/* Content printed on the monitor. Real numbers only (see profiles / resume). */
const DEFAULT_CODE = [
  '# server-side validate hook',
  'import frappe',
  'from frappe import _',
  '',
  'def validate(doc, method=None):',
  '    """Block rate edits without permission."""',
  '    if can_edit_rates(frappe.session.user):',
  '        return',
  '    for row in doc.items:',
  '        if row.has_value_changed(',
  '                "rate"):',
  '            frappe.throw(_("Rate is locked"))',
];
const DEFAULT_DEBUG = [
  ['$ ./debug_run.sh', 'p'],
  ['', ''],
  ['✓ k2 .......... 34 tests passed', 'ok'],
  ['✓ frames ...... 28 tests passed', 'ok'],
  ['✓ face-rec: 92% accuracy, <200 ms', 'ok'],
  ['✓ erpnext: query time -35%', 'ok'],
  ['✓ erpnext: data-entry errors -50%', 'ok'],
  ['✓ k2: 11 versioned releases', 'ok'],
  ['', ''],
  ['DEBUG RUN complete · 0 failures', 'acc'],
];

export function createDeskScene(canvas, { lite = false, reduceMotion = false, observe = canvas, content = null } = {}) {
  // Monitor content comes from profiles.js when provided
  const CODE = content?.code || DEFAULT_CODE;
  const DEBUG = content?.debug || DEFAULT_DEBUG;
  const FILE = content?.file || 'purchase_order.py';
  /* ── Renderer ── */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lite, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !lite;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(CONFIG.bg);
  scene.fog = new THREE.Fog(CONFIG.bg, 4.2, 9);

  const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 30);
  const look = new THREE.Vector3();

  /* ── Helpers ── */
  const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0.05, ...extra });
  const add = (geo, mat, pos, parent = scene, shadow = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...pos);
    m.castShadow = shadow; m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const canvasTex = (w, h, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); draw(g, w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  };
  // Cylinder from point a to point b (used for the lamp arms)
  const rod = (a, b, r, mat, parent) => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
    const len = va.distanceTo(vb);
    const m = add(new THREE.CylinderGeometry(r, r, len, 12), mat, [0, 0, 0], parent);
    m.position.copy(va).lerp(vb, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
    return m;
  };

  /* ── Room: floor, back wall, shelf ── */
  add(new THREE.PlaneGeometry(14, 14), std(0x0a0f1d, { roughness: 0.95 }), [0, 0, 0], scene, false).rotation.x = -Math.PI / 2;
  add(new THREE.PlaneGeometry(14, 6), std(0x0e1528, { roughness: 1 }), [0, 3, -1.0], scene, false);

  const shelfMat = std(0x2a1c14, { roughness: 0.8 });
  add(new THREE.BoxGeometry(1.7, 0.035, 0.24), shelfMat, [0.15, 1.92, -0.87]);
  const bookColors = [0x7a3b2e, 0x2e5b63, 0xc9b38a, 0x3b4a7a, 0x8a5a2b, 0x5c6b4a, 0x9c4a2f];
  let bx = -0.55;
  for (let i = 0; i < 11; i++) {
    const w = 0.035 + ((i * 37) % 5) * 0.008, h = 0.2 + ((i * 53) % 7) * 0.018;
    const b = add(new THREE.BoxGeometry(w, h, 0.17), std(bookColors[i % bookColors.length]), [bx + w / 2, 1.94 + h / 2, -0.86]);
    if (i === 8) b.rotation.z = 0.22;
    bx += w + 0.006;
  }
  // small box + tiny plant on the shelf
  add(new THREE.BoxGeometry(0.22, 0.14, 0.16), std(0x1d2740), [0.62, 2.01, -0.86]);
  add(new THREE.SphereGeometry(0.07, 16, 12), std(0x2f6b4a), [0.84, 2.0, -0.86]);

  /* ── Desk (procedural wood grain) ── */
  const wood = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#4a2f1d'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const y = Math.random() * h;
      g.strokeStyle = `rgba(${Math.random() < 0.5 ? '30,16,8' : '110,72,44'},${0.15 + Math.random() * 0.25})`;
      g.lineWidth = 0.5 + Math.random() * 2;
      g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 3);
      g.stroke();
    }
  });
  const deskTopY = 0.76;
  const deskMat = std(0xffffff, { map: wood, roughness: 0.55 });
  add(new THREE.BoxGeometry(2.8, 0.06, 1.15), deskMat, [0.1, deskTopY - 0.03, -0.12]);
  const legMat = std(0x24170f);
  [[-1.2, -0.6], [1.4, -0.6], [-1.2, 0.36], [1.4, 0.36]].forEach(([x, z]) =>
    add(new THREE.BoxGeometry(0.06, deskTopY - 0.06, 0.06), legMat, [x, (deskTopY - 0.06) / 2, z]));

  /* ── Monitor with live CanvasTexture ── */
  const monitor = new THREE.Group();
  monitor.position.set(0.12, deskTopY, -0.36);
  scene.add(monitor);
  const darkMetal = std(0x161a24, { roughness: 0.45, metalness: 0.6 });
  add(new THREE.BoxGeometry(0.32, 0.015, 0.2), darkMetal, [0, 0.008, 0], monitor);
  add(new THREE.BoxGeometry(0.05, 0.34, 0.035), darkMetal, [0, 0.18, -0.04], monitor);
  const bezel = add(new THREE.BoxGeometry(1.06, 0.62, 0.035), darkMetal, [0, 0.42, 0], monitor);

  const SW = 1024, SH = 600;
  const screenCanvas = document.createElement('canvas'); screenCanvas.width = SW; screenCanvas.height = SH;
  const sg = screenCanvas.getContext('2d');
  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  screenTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const screen = add(new THREE.PlaneGeometry(1.0, 0.565), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }), [0, 0.42, 0.0185], monitor, false);
  const screenGlow = new THREE.PointLight(0x7aa2ff, 0.6, 2.2, 2);
  screenGlow.position.set(0, 0.42, 0.35);
  monitor.add(screenGlow);

  // Sticky notes on the bezel and the desk
  const note = (txt, color, pos, rot, parent = scene) => {
    const tex = canvasTex(128, 128, (g) => {
      g.fillStyle = color; g.fillRect(0, 0, 128, 128);
      g.fillStyle = 'rgba(20,20,30,.85)'; g.font = '600 22px "JetBrains Mono", monospace';
      txt.split('\n').forEach((l, i) => g.fillText(l, 12, 40 + i * 30));
    });
    const m = add(new THREE.PlaneGeometry(0.085, 0.085), std(0xffffff, { map: tex, roughness: 0.9 }), pos, parent, false);
    m.rotation.set(...rot);
    return m;
  };
  note('ship\nit ✓', '#ffd166', [0.555, 0.62, 0.02], [0, 0, -0.12], monitor);
  note('v16\nRBAC', '#ff9f43', [0.555, 0.5, 0.02], [0, 0, 0.08], monitor);
  note('34/34\npass', '#ffe3b3', [-0.4, deskTopY + 0.002, 0.2], [-Math.PI / 2, 0, 0.3]);

  /* ── Mechanical keyboard (instanced keys) ── */
  const kb = new THREE.Group();
  kb.position.set(0.1, deskTopY, 0.12);
  scene.add(kb);
  add(new THREE.BoxGeometry(0.64, 0.028, 0.22), std(0x1b2130, { roughness: 0.5, metalness: 0.3 }), [0, 0.014, 0], kb);
  const cols = 15, rows = 5;
  const keys = new THREE.InstancedMesh(new THREE.BoxGeometry(0.034, 0.018, 0.034), std(0xffffff, { roughness: 0.6 }), cols * rows);
  keys.castShadow = true; keys.receiveShadow = true;
  const mtx = new THREE.Matrix4(), keyColor = new THREE.Color();
  let k = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    mtx.makeTranslation(-0.287 + c * 0.041, 0.037, -0.082 + r * 0.041);
    keys.setMatrixAt(k, mtx);
    const accent = (r === 0 && c === 0) || (r === 4 && c > 4 && c < 10) || (r === 2 && c === 14);
    keys.setColorAt(k, keyColor.set(accent ? 0xff9f43 : (r + c) % 7 === 0 ? 0x4a5370 : 0x2b3246));
    k++;
  }
  kb.add(keys);
  // mouse
  add(new THREE.SphereGeometry(0.04, 20, 12), std(0x1b2130, { roughness: 0.4 }), [0.6, deskTopY + 0.012, 0.16]).scale.set(0.8, 0.35, 1.2);

  /* ── Lamp (clickable) ── */
  const lamp = new THREE.Group();
  lamp.position.set(-0.92, deskTopY, -0.3);
  scene.add(lamp);
  const lampMat = std(0x232a3b, { roughness: 0.35, metalness: 0.7 });
  add(new THREE.CylinderGeometry(0.11, 0.13, 0.03, 32), lampMat, [0, 0.015, 0], lamp);
  const j1 = [0, 0.03, 0], j2 = [0.06, 0.56, -0.05], headPos = new THREE.Vector3(0.36, 0.66, 0.12);
  rod(j1, j2, 0.012, lampMat, lamp);
  rod(j2, headPos.toArray(), 0.012, lampMat, lamp);
  add(new THREE.SphereGeometry(0.022, 16, 12), lampMat, j2, lamp);
  const head = new THREE.Group();
  head.position.copy(headPos);
  lamp.add(head);
  const lampTarget = new THREE.Object3D();
  lampTarget.position.set(0.55, -0.66, 0.25); // desk point (lamp-local)
  lamp.add(lampTarget);
  head.lookAt(lamp.localToWorld(lampTarget.position.clone()));
  const shade = add(new THREE.ConeGeometry(0.1, 0.15, 32, 1, true), std(0x4a5675, { side: THREE.DoubleSide, roughness: 0.35, metalness: 0.35, emissive: 0x3a1c06, emissiveIntensity: 0.6 }), [0, 0, 0], head);
  shade.rotation.x = -Math.PI / 2; // open end faces the desk
  const bulbMat = new THREE.MeshStandardMaterial({ color: 0xffe2b8, emissive: CONFIG.lampColor, emissiveIntensity: 3 });
  const bulb = add(new THREE.SphereGeometry(0.035, 20, 16), bulbMat, [0, 0, 0.04], head, false);

  const spot = new THREE.SpotLight(CONFIG.lampColor, CONFIG.lampSpot, 5, 0.75, 0.65, 2);
  spot.position.set(0, 0, 0.05);
  head.add(spot);
  spot.target = lampTarget;
  if (!lite) {
    spot.castShadow = true;
    spot.shadow.mapSize.set(1024, 1024);
    spot.shadow.bias = -0.0004;
    spot.shadow.radius = 6;
    spot.shadow.camera.near = 0.05; spot.shadow.camera.far = 4;
  }
  const point = new THREE.PointLight(CONFIG.lampColor, CONFIG.lampPoint, 3, 2);
  point.position.set(0, 0, 0.08);
  head.add(point);

  // Soft additive glow sprite around the bulb
  const glowTex = canvasTex(128, 128, (g) => {
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, 'rgba(255,190,120,1)'); grd.addColorStop(0.25, 'rgba(255,160,70,.45)'); grd.addColorStop(1, 'rgba(255,140,50,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  });
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
  glow.scale.setScalar(0.7);
  glow.position.set(0, 0, 0.06);
  head.add(glow);

  /* ── Book stack ── */
  const books = new THREE.Group();
  books.position.set(0.98, deskTopY, -0.28);
  scene.add(books);
  [[0x7a3b2e, 0.05, 0.1], [0x2e5b63, 0.045, -0.12], [0xc9b38a, 0.04, 0.05], [0x3b4a7a, 0.035, -0.05]].reduce((y, [c, h, rot]) => {
    add(new THREE.BoxGeometry(0.34, h, 0.25), std(c), [0, y + h / 2, 0], books).rotation.y = rot;
    return y + h;
  }, 0);

  /* ── Plant ── */
  const plant = new THREE.Group();
  plant.position.set(1.22, deskTopY, -0.52);
  scene.add(plant);
  add(new THREE.CylinderGeometry(0.075, 0.055, 0.13, 24), std(0xb8673e, { roughness: 0.9 }), [0, 0.065, 0], plant);
  add(new THREE.CylinderGeometry(0.068, 0.068, 0.01, 24), std(0x2a1a10), [0, 0.125, 0], plant, false);
  const leafMat = std(0x3f8a5a, { roughness: 0.6, side: THREE.DoubleSide });
  for (let i = 0; i < 9; i++) {
    const leaf = add(new THREE.SphereGeometry(0.05, 12, 8), leafMat, [0, 0.2, 0], plant);
    leaf.scale.set(0.45, 2.1, 0.18);
    const a = (i / 9) * Math.PI * 2;
    leaf.position.set(Math.cos(a) * 0.035, 0.2 + (i % 3) * 0.02, Math.sin(a) * 0.035);
    leaf.rotation.set(Math.sin(a) * 0.5, -a, Math.cos(a) * 0.5);
  }

  /* ── Coffee mug ── */
  const mug = new THREE.Group();
  mug.position.set(0.82, deskTopY, 0.2);
  scene.add(mug);
  const mugMat = std(0xe9e4da, { roughness: 0.35 });
  add(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0xe9e4da, roughness: 0.35, side: THREE.DoubleSide }), [0, 0.05, 0], mug);
  add(new THREE.CylinderGeometry(0.04, 0.04, 0.008, 28), mugMat, [0, 0.004, 0], mug);
  add(new THREE.CylinderGeometry(0.042, 0.042, 0.004, 28), std(0x2a160b, { roughness: 0.2 }), [0, 0.085, 0], mug, false);
  add(new THREE.TorusGeometry(0.025, 0.007, 10, 20, Math.PI), mugMat, [0.045, 0.05, 0], mug).rotation.z = -Math.PI / 2;

  /* ── Night ambience: cool moonlight + hemisphere fill ── */
  scene.add(new THREE.HemisphereLight(0x2c3b66, 0x07090f, 0.55));
  const moon = new THREE.DirectionalLight(0x6f86c8, 0.35);
  moon.position.set(-3, 4, 2);
  scene.add(moon);

  /* ── Dust motes drifting in the lamp light (skipped in lite / reduced motion) ── */
  let dust = null;
  if (!lite && !reduceMotion) {
    const n = 120, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = -0.7 + Math.random() * 0.9;
      pos[i * 3 + 1] = deskTopY + Math.random() * 0.7;
      pos[i * 3 + 2] = -0.4 + Math.random() * 0.7;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    dust = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffc58a, size: 0.006, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
    scene.add(dust);
  }

  /* ── Monitor drawing ── */
  const state = { lampOn: true, mode: 'code' };
  let typed = reduceMotion ? Infinity : 0; // characters typed so far
  let debugLines = reduceMotion ? Infinity : 0;
  let cursorOn = true;
  const totalChars = CODE.reduce((s, l) => s + l.length + 1, 0);

  const KW = /\b(import|from|def|if|for|in|return|None)\b/g;
  function drawCode() {
    sg.fillStyle = '#0f1420'; sg.fillRect(0, 0, SW, SH);
    // title bar + tab
    sg.fillStyle = '#0a0e18'; sg.fillRect(0, 0, SW, 44);
    ['#ff6b35', '#3a4258', '#3a4258'].forEach((c, i) => { sg.fillStyle = c; sg.beginPath(); sg.arc(24 + i * 22, 22, 7, 0, 7); sg.fill(); });
    sg.fillStyle = '#151c2c'; sg.fillRect(100, 8, 270, 36);
    sg.fillStyle = '#ff9f43'; sg.fillRect(100, 8, 270, 2);
    sg.font = '20px "JetBrains Mono", monospace'; sg.fillStyle = '#cfd6e4'; sg.fillText(FILE, 118, 33);
    // gutter
    sg.fillStyle = '#0c111c'; sg.fillRect(0, 44, 58, SH - 44);
    sg.font = '27px "JetBrains Mono", monospace';
    let left = typed, cx = 0, cy = 0;
    CODE.forEach((line, i) => {
      const y = 88 + i * 39;
      sg.fillStyle = '#3e4860'; sg.font = '20px "JetBrains Mono", monospace';
      sg.fillText(String(i + 1).padStart(2, ' '), 14, y);
      sg.font = '27px "JetBrains Mono", monospace';
      if (left <= 0) return;
      const shown = line.slice(0, Math.max(0, left));
      left -= line.length + 1;
      drawSyntax(shown, 76, y);
      cx = 76 + sg.measureText(shown).width; cy = y;
    });
    if (cursorOn) { sg.fillStyle = '#ff9f43'; sg.fillRect(cx + 2, cy - 23, 14, 30); }
    // status bar
    sg.fillStyle = '#ff9f43'; sg.fillRect(0, SH - 32, SW, 32);
    sg.fillStyle = '#140a02'; sg.font = '18px "JetBrains Mono", monospace';
    sg.fillText('main  ·  Python  ·  click the screen for a debug run', 16, SH - 10);
    screenTex.needsUpdate = true;
  }
  function drawSyntax(text, x, y) {
    if (text.trimStart().startsWith('#') || text.trimStart().startsWith('"""')) { sg.fillStyle = '#6b7690'; sg.fillText(text, x, y); return; }
    // split into tokens: strings, keywords, the rest
    const parts = text.split(/("[^"]*"?)/g);
    parts.forEach(part => {
      if (!part) return;
      if (part.startsWith('"')) { sg.fillStyle = '#a5d6a7'; sg.fillText(part, x, y); x += sg.measureText(part).width; return; }
      part.split(KW).forEach(tok => {
        if (!tok) return;
        sg.fillStyle = KW.test(tok) ? '#ff9f43' : /^\w+(?=\()/.test(tok) ? '#8ab4ff' : '#dfe5f0';
        KW.lastIndex = 0;
        sg.fillText(tok, x, y); x += sg.measureText(tok).width;
      });
    });
  }
  function drawDebug() {
    sg.fillStyle = '#05070d'; sg.fillRect(0, 0, SW, SH);
    sg.fillStyle = '#0a0e18'; sg.fillRect(0, 0, SW, 44);
    sg.font = '20px "JetBrains Mono", monospace'; sg.fillStyle = '#ff9f43'; sg.fillText('DEBUG RUN', 24, 30);
    sg.fillStyle = '#6b7690'; sg.fillText('bash · ~/portfolio', 170, 30);
    sg.font = '28px "JetBrains Mono", monospace';
    const n = Math.min(debugLines, DEBUG.length);
    for (let i = 0; i < n; i++) {
      const [txt, kind] = DEBUG[i];
      sg.fillStyle = kind === 'ok' ? '#3ddc84' : kind === 'acc' ? '#ff9f43' : kind === 'p' ? '#cfd6e4' : '#cfd6e4';
      sg.fillText(txt, 28, 96 + i * 44);
    }
    if (cursorOn && debugLines >= DEBUG.length) { sg.fillStyle = '#cfd6e4'; sg.fillRect(28, 96 + DEBUG.length * 44 - 24, 14, 30); }
    screenTex.needsUpdate = true;
  }
  const drawScreen = () => (state.mode === 'code' ? drawCode() : drawDebug());
  // fonts may still be loading on first paint; redraw once they are ready
  document.fonts?.ready.then(() => { drawScreen(); requestRender(); });
  drawScreen();

  /* ── Interaction: parallax + picking ── */
  const listeners = { change: [], hover: [] };
  const emit = (type, v) => listeners[type].forEach(cb => cb(v));
  const mouse = new THREE.Vector2(), target = new THREE.Vector2(), smooth = new THREE.Vector2();
  const ray = new THREE.Raycaster();
  const lampPick = [], screenPick = [screen, bezel];
  lamp.traverse(o => { if (o.isMesh) lampPick.push(o); });

  function pick(e) {
    const r = canvas.getBoundingClientRect();
    mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mouse, camera);
    const hit = ray.intersectObjects([...lampPick, ...screenPick], false)[0];
    if (!hit) return null;
    return lampPick.includes(hit.object) ? 'lamp' : 'screen';
  }
  let hovering = false;
  // the canvas sits under the hero text, so listen on the window and hit-test ourselves
  const onMove = e => {
    const r = canvas.getBoundingClientRect();
    target.set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    const overCanvas = e.target === canvas;
    const h = overCanvas && !!pick(e);
    if (h !== hovering) { hovering = h; emit('hover', h); }
    if (reduceMotion) return;
    requestRender();
  };
  const onClick = e => {
    if (e.target !== canvas) return;
    const what = pick(e);
    if (what === 'lamp') api.toggleLamp();
    else if (what === 'screen') api.toggleScreen();
  };
  window.addEventListener('pointermove', onMove, { passive: true });
  canvas.addEventListener('click', onClick);

  /* ── Lamp + screen state ── */
  let lampLevel = 1, lampGoal = 1;
  function applyLamp(level) {
    spot.intensity = CONFIG.lampSpot * level;
    point.intensity = CONFIG.lampPoint * level;
    bulbMat.emissiveIntensity = 0.05 + 3 * level;
    glow.material.opacity = level;
    if (dust) dust.material.opacity = 0.55 * level;
  }

  /* ── Camera / layout ── */
  let progress = 0;
  const p0 = new THREE.Vector3(...CONFIG.camStart.pos), p1 = new THREE.Vector3(...CONFIG.camEnd.pos);
  const l0 = new THREE.Vector3(...CONFIG.camStart.look), l1 = new THREE.Vector3(...CONFIG.camEnd.look);
  let W = 1, H = 1;
  function resize() {
    const r = canvas.parentElement.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    requestRender();
  }
  function placeCamera() {
    const e = progress * progress * (3 - 2 * progress); // smoothstep
    camera.position.lerpVectors(p0, p1, e);
    look.lerpVectors(l0, l1, e);
    const par = 1 - e;
    camera.position.x += smooth.x * 0.18 * par;
    camera.position.y += -smooth.y * 0.08 * par;
    camera.lookAt(look);
    // Shift the framed scene to the right on wide screens; recentre while dollying in
    const aspect = W / H;
    const shiftX = aspect > 1.25 ? CONFIG.viewShift * (1 - e) : 0;
    const shiftY = aspect < 1.1 ? 0.3 * (1 - e) : 0;
    if (shiftX || shiftY) camera.setViewOffset(W, H, -W * shiftX, -H * shiftY, W, H); else camera.clearViewOffset();
  }

  /* ── Loop: runs only while visible; idle frames are skipped ── */
  let visible = true, running = false, needsRender = true, last = 0, typeAcc = 0, blinkAcc = 0;
  const clock = new THREE.Clock();
  function requestRender() { needsRender = true; if (!running) loop(); }
  function loop() {
    if (!visible || document.hidden) { running = false; return; }
    running = true;
    const dt = Math.min(clock.getDelta(), 0.1);
    const t = clock.elapsedTime;
    let animating = false;

    if (!reduceMotion) {
      smooth.lerp(target, 1 - Math.pow(0.001, dt));
      // typing: ~28 chars/s, then debug lines ~6/s
      typeAcc += dt; blinkAcc += dt;
      if (state.mode === 'code' && typed < totalChars && typeAcc > 0.035) { typed += Math.floor(typeAcc / 0.035); typeAcc = 0; drawScreen(); }
      if (state.mode === 'debug' && debugLines < DEBUG.length && typeAcc > 0.16) { debugLines++; typeAcc = 0; drawScreen(); }
      if (blinkAcc > 0.5) { cursorOn = !cursorOn; blinkAcc = 0; drawScreen(); }
      // lamp flicker (subtle) + on/off easing
      lampLevel += (lampGoal - lampLevel) * Math.min(1, dt * 10);
      const flicker = lampGoal ? 1 + Math.sin(t * 11) * 0.015 + Math.sin(t * 23.7) * 0.01 + (Math.random() < 0.004 ? -0.12 : 0) : 1;
      applyLamp(lampLevel * flicker);
      if (dust) { dust.rotation.y = t * 0.02; dust.position.y = Math.sin(t * 0.3) * 0.02; }
      animating = true; // continuous while on screen (paused when hidden/off-screen)
    } else {
      lampLevel = lampGoal; applyLamp(lampLevel);
    }

    if (animating || needsRender) {
      placeCamera();
      renderer.render(scene, camera);
      needsRender = false;
    }
    last = t;
    if (animating) requestAnimationFrame(loop); else running = false;
  }

  // Pause when the hero scrolls away or the tab is hidden
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) requestRender(); }, { threshold: 0 });
  io.observe(observe);
  const onVis = () => { if (!document.hidden) { clock.getDelta(); requestRender(); } };
  document.addEventListener('visibilitychange', onVis);
  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement);
  resize();

  const api = {
    setProgress(p) { progress = Math.min(1, Math.max(0, p)); requestRender(); },
    toggleLamp() {
      state.lampOn = !state.lampOn; lampGoal = state.lampOn ? 1 : 0;
      emit('change', { ...state }); requestRender();
    },
    toggleScreen() {
      state.mode = state.mode === 'code' ? 'debug' : 'code';
      if (state.mode === 'debug' && !reduceMotion) debugLines = 0;
      cursorOn = true; drawScreen();
      emit('change', { ...state }); requestRender();
    },
    onChange(cb) { listeners.change.push(cb); },
    onHover(cb) { listeners.hover.push(cb); },
    /** Stop rendering and free GPU memory (used when the /swe intro hands over to the IDE). */
    dispose() {
      visible = false;
      io.disconnect(); ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('click', onClick);
      scene.traverse(o => {
        o.geometry?.dispose();
        [].concat(o.material || []).forEach(m => { m.map?.dispose(); m.dispose(); });
      });
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
  return api;
}
