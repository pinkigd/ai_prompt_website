// FIZZO 3D can: one model, labels drawn in code for every flavor.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const FLAVORS = [
  { name: 'LIME ZAP',        dark: '#0e5b27', light: '#c6ff3a', sticker: '#9b30ff', nameFill: '#9b30ff', smile: '#c6ff3a', icon: 'bolt' },
  { name: 'STRAWBERRY LIME', dark: '#ff3d8b', light: '#c6ff3a', sticker: '#ffe14d', nameFill: '#ff3d8b', smile: '#ffe14d', icon: 'star' },
  { name: 'BLUE RAZZ',       dark: '#2452e0', light: '#38d6ff', sticker: '#ff5fb8', nameFill: '#ff5fb8', smile: '#ff5fb8', icon: 'star' },
  { name: 'MANGO TANGO',     dark: '#ff7a1a', light: '#ffc21f', sticker: '#2aa7ff', nameFill: '#1f7fe0', smile: '#ffd21f', icon: 'sun' },
  { name: 'GRAPE ESCAPE',    dark: '#4b1a6e', light: '#c9a6ff', sticker: '#c6ff3a', nameFill: '#c6ff3a', smile: '#c6ff3a', icon: 'star' },
];
const LW = 2048, LH = 1434; // label canvas, matches body circumference : height

function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function starburst(g, x, y, r, n, fill, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, rr = i % 2 ? r * 0.58 : r; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = 9; g.strokeStyle = '#111'; g.lineJoin = 'round'; g.stroke(); g.restore();
}
function sparkle(g, x, y, r, fill) {
  g.save(); g.translate(x, y); g.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.28 : r; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = 6; g.strokeStyle = '#111'; g.stroke(); g.restore();
}
function bolt(g, x, y, s, fill, rot = 0) {
  const p = [[-.15, -1], [.55, -1], [.15, -.15], [.6, -.15], [-.35, 1], [-.02, .12], [-.45, .12]];
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.beginPath(); p.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath();
  g.lineJoin = 'round'; g.lineWidth = 0.22; g.strokeStyle = '#fff'; g.stroke();
  g.lineWidth = 0.1; g.strokeStyle = '#111'; g.stroke(); g.fillStyle = fill; g.fill(); g.restore();
}
function smiley(g, x, y, r, fill) {
  g.save(); g.translate(x, y);
  g.beginPath(); g.arc(0, 0, r + 14, 0, 7); g.fillStyle = '#fff'; g.fill();
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = fill; g.fill(); g.lineWidth = 8; g.strokeStyle = '#111'; g.stroke();
  g.fillStyle = '#111'; g.beginPath(); g.ellipse(-r * .32, -r * .22, r * .1, r * .17, 0, 0, 7); g.ellipse(r * .32, -r * .22, r * .1, r * .17, 0, 0, 7); g.fill();
  g.beginPath(); g.arc(0, r * .05, r * .55, .25, Math.PI - .25); g.lineWidth = 9; g.lineCap = 'round'; g.stroke(); g.restore();
}
function sun(g, x, y, r, fill, ring) { starburst(g, x, y, r * 1.35, 14, ring); smiley(g, x, y, r, fill); }

function stroked(g, text, x, y, size, fill, stroke, sw, font = 'Titan One') {
  g.font = `400 ${size}px "${font}", "Arial Rounded MT Bold", sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = sw; g.strokeStyle = stroke; g.strokeText(text, x, y);
  g.fillStyle = fill; g.fillText(text, x, y);
}

function drawLabel(f, seed) {
  const c = document.createElement('canvas'); c.width = LW; c.height = LH; const g = c.getContext('2d');
  g.fillStyle = f.dark; g.fillRect(0, 0, LW, LH);
  // the light wave band (wraps seamlessly: whole periods across the width)
  g.beginPath(); g.moveTo(0, 0);
  for (let x = 0; x <= LW; x += 8) g.lineTo(x, 330 + 150 * Math.sin(x / LW * Math.PI * 2 + .7));
  for (let x = LW; x >= 0; x -= 8) g.lineTo(x, 1060 + 170 * Math.sin(x / LW * Math.PI * 2 + 2.3));
  g.closePath(); g.fillStyle = f.light; g.fill();
  // stickers
  const R = rng(seed);
  [[760, 300, 120], [1330, 1180, 150], [260, 560, 110], [1760, 930, 120], [560, 1150, 95]].forEach(([x, y, r]) => starburst(g, x, y, r, 11, f.sticker, R() * 2));
  for (let i = 0; i < 11; i++) sparkle(g, 120 + R() * 1800, 160 + R() * 1150, 18 + R() * 20, i % 3 ? f.sticker : '#ffd21f');
  if (f.icon === 'bolt') { bolt(g, 1290, 360, 110, f.sticker, .15); bolt(g, 1300, 1000, 130, f.sticker, .1); }
  if (f.icon === 'sun') sun(g, 1440, 1000, 78, f.smile, f.sticker); else smiley(g, 1430, 990, 84, f.smile);
  // front (u = .5 faces the camera)
  const cx = LW / 2;
  g.font = '700 50px "Space Grotesk", sans-serif'; g.fillStyle = '#111'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('PROBIOTIC SODA', cx, 548);
  g.save(); g.translate(14, 16); stroked(g, 'FiZZO', cx, 738, 260, '#111', '#111', 44); g.restore();
  stroked(g, 'FiZZO', cx, 738, 260, '#ff4fa3', '#111', 40);
  g.save(); g.globalAlpha = .45; g.beginPath(); g.rect(cx - 330, 640, 660, 50); g.clip(); stroked(g, 'FiZZO', cx, 738, 260, '#ffc2e0', 'rgba(0,0,0,0)', 0); g.restore();
  const words = f.name.split(' ');
  const nameSize = f.name.length > 10 ? 104 : 128;
  if (words.length > 1 && f.name.length > 10) { stroked(g, words[0], cx, 905, nameSize, f.nameFill, '#111', 18); stroked(g, words[1], cx, 1012, nameSize, f.nameFill, '#111', 18); }
  else stroked(g, f.name, cx, 920, nameSize, f.nameFill, '#111', 18);
  g.font = '700 42px "Space Grotesk", sans-serif'; g.fillStyle = '#111';
  g.fillText('1B LIVE CULTURES', cx, f.name.length > 10 ? 1092 : 1010);
  g.font = '700 40px "Space Grotesk", sans-serif'; g.fillStyle = '#fff'; g.fillText('355 mL (12 FL OZ)', cx, 1360);
  // back panel
  g.fillStyle = '#fff'; g.font = '700 34px "Space Grotesk", sans-serif'; g.textAlign = 'left';
  ['SPARKLING PROBIOTIC SODA', '1B live cultures · 5g sugar', '35 calories · no weird stuff', 'Made for Mumbai', 'Shake? No. Sip? Yes.'].forEach((t, i) => g.fillText(t, 70, 1180 + i * 44));
  // condensation highlights
  for (let i = 0; i < 1400; i++) {
    const x = R() * LW, y = R() * LH, r = 2 + Math.pow(R(), 3) * 16;
    g.beginPath(); g.ellipse(x, y, r * .8, r, 0, 0, 7); g.fillStyle = 'rgba(0,0,0,.10)'; g.fill();
    g.beginPath(); g.ellipse(x - r * .25, y - r * .3, r * .3, r * .35, 0, 0, 7); g.fillStyle = 'rgba(255,255,255,.55)'; g.fill();
  }
  return c;
}

function drawDrops(seed) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 717; const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); const R = rng(seed);
  for (let i = 0; i < 900; i++) {
    const x = R() * c.width, y = R() * c.height, r = 1 + Math.pow(R(), 3) * 9;
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r * .8, r, 0, 0, 7); g.fill();
  }
  for (let i = 0; i < 26; i++) { const x = R() * c.width, y = R() * c.height * .6, h = 60 + R() * 160; g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2 + R() * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - .5) * 8, y + h); g.stroke(); }
  return c;
}

function lidTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  const gr = g.createRadialGradient(256, 256, 20, 256, 256, 256); gr.addColorStop(0, '#d9dde2'); gr.addColorStop(.85, '#b7bcc3'); gr.addColorStop(1, '#9aa0a8');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 4; [230, 205, 120].forEach(r => { g.beginPath(); g.arc(256, 256, r, 0, 7); g.stroke(); });
  g.beginPath(); g.ellipse(256, 330, 70, 48, 0, 0, 7); g.lineWidth = 5; g.stroke(); // score of the opening
  return c;
}

function buildCan(labelTex, bumpTex, lidTex) {
  const can = new THREE.Group();
  const metal = new THREE.MeshPhysicalMaterial({ color: 0xc9ced4, metalness: 1, roughness: .28 });
  const lidMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: lidTex, metalness: .95, roughness: .32 });
  const label = new THREE.MeshPhysicalMaterial({ map: labelTex, metalness: .3, roughness: .34, clearcoat: .9, clearcoatRoughness: .18, bumpMap: bumpTex, bumpScale: 1.2 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 4.4, 128, 1, true, Math.PI, Math.PI * 2), label);
  can.add(body);
  const top = new THREE.LatheGeometry([[0.83, 2.5], [0.86, 2.6], [0.885, 2.58], [0.885, 2.53], [0.94, 2.44], [0.99, 2.32], [1, 2.2]].map(([r, y]) => new THREE.Vector2(r, y)), 128);
  const bot = new THREE.LatheGeometry([[1, -2.2], [0.985, -2.32], [0.92, -2.42], [0.84, -2.47], [0.78, -2.45], [0.62, -2.39], [0.001, -2.33]].map(([r, y]) => new THREE.Vector2(r, y)), 128);
  can.add(new THREE.Mesh(top, metal), new THREE.Mesh(bot, new THREE.MeshPhysicalMaterial({ color: 0xb9bec5, metalness: 1, roughness: .35, side: THREE.DoubleSide })));
  const lid = new THREE.Mesh(new THREE.CircleGeometry(0.84, 96), lidMat); lid.rotation.x = -Math.PI / 2; lid.position.y = 2.5; can.add(lid);
  // pull tab
  const s = new THREE.Shape(); const w = .2, h = .34, rr = .09;
  s.moveTo(-w + rr, -h); s.lineTo(w - rr, -h); s.quadraticCurveTo(w, -h, w, -h + rr); s.lineTo(w, h - rr); s.quadraticCurveTo(w, h, w - rr, h); s.lineTo(-w + rr, h); s.quadraticCurveTo(-w, h, -w, h - rr); s.lineTo(-w, -h + rr); s.quadraticCurveTo(-w, -h, -w + rr, -h);
  const hole = new THREE.Path(); hole.absellipse(0, -.12, .12, .14, 0, Math.PI * 2, true); s.holes.push(hole);
  const tab = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .02, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 2 }), metal);
  tab.rotation.x = -Math.PI / 2; tab.position.set(0, 2.515, -.05); can.add(tab);
  const rivet = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .03, 24), metal); rivet.position.set(0, 2.51, 0); can.add(rivet);
  return { can, label };
}

function makeView(canvas, opts) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(4, 6, 8); scene.add(key);
  const rimA = new THREE.DirectionalLight(0xc6ff3a, 2.4); rimA.position.set(-7, 2, -5); scene.add(rimA);
  const rimB = new THREE.DirectionalLight(0xff4fa3, 2.0); rimB.position.set(7, -1, -4); scene.add(rimB);
  const camera = new THREE.PerspectiveCamera(24, 1, .1, 100); camera.position.set(0, .3, opts.dist); camera.lookAt(0, 0, 0);
  const fit = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  new ResizeObserver(fit).observe(canvas); fit();
  return { renderer, scene, camera, fit };
}

function addDrag(canvas, st) {
  let down = false, lx = 0, lt = 0;
  canvas.addEventListener('pointerdown', e => { down = true; lx = e.clientX; lt = performance.now(); st.vel = 0; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; });
  canvas.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - lx, now = performance.now(); st.user += dx * .012; st.vel = dx * .012 / Math.max(1, now - lt) * 16; lx = e.clientX; lt = now; });
  const up = () => { down = false; canvas.style.cursor = 'grab'; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
}

async function start() {
  const test = document.createElement('canvas');
  if (!(test.getContext('webgl2') || test.getContext('webgl'))) return;
  try { await Promise.race([Promise.all([document.fonts.load('400 120px "Titan One"'), document.fonts.load('700 40px "Space Grotesk"')]), new Promise(r => setTimeout(r, 2500))]); } catch (e) {}
  const mkTex = (cnv, srgb = true) => { const t = new THREE.CanvasTexture(cnv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const labels = FLAVORS.map((f, i) => mkTex(drawLabel(f, 1234 + i * 97)));
  const bump = mkTex(drawDrops(77), false), lidT = mkTex(lidTexture());
  const S = window.can3d || (window.can3d = { spin: 0 });

  // story can
  const holder = document.getElementById('canImg');
  const views = [];
  if (holder) {
    const cv = document.createElement('canvas'); cv.className = 'c3d'; cv.dataset.cur = 'Drag'; cv.setAttribute('aria-label', 'Drag to spin the can'); holder.appendChild(cv);
    const v = makeView(cv, { dist: 15.9 }); const { can } = buildCan(labels[0], bump, lidT);
    can.rotation.z = .2; v.scene.add(can);
    const st = { user: 0, vel: 0 }; addDrag(cv, st);
    views.push({ v, can, st, el: document.getElementById('stage'), base: () => S.spin, sway: true });
  }
  // flavor can
  const fcv = document.getElementById('flv3d');
  let flv = null;
  if (fcv) {
    const v = makeView(fcv, { dist: 21 }); const { can, label } = buildCan(labels[0], bump, lidT);
    can.rotation.z = .12; v.scene.add(can);
    const st = { user: 0, vel: 0, swap: 0, pop: 1 }; addDrag(fcv, st);
    flv = { v, can, st, label, cur: 0 };
    views.push({ v, can, st, el: document.getElementById('flv'), base: () => { const q = (window.fizzoFlv || 0) * (FLAVORS.length - 1), fr = q - Math.round(q); return fr * Math.PI * 1.4 + st.swap; }, sway: true, flv });
    window.fizzo3d = {
      setFlavor(i) {
        if (i === flv.cur || !labels[i]) return; flv.cur = i;
        if (window.gsap) {
          gsap.killTweensOf(st);
          gsap.to(st, { swap: st.swap + Math.PI * 2, duration: .9, ease: 'power3.inOut' });
          gsap.fromTo(st, { pop: .86 }, { pop: 1, duration: .8, ease: 'elastic.out(1,.45)', delay: .3 });
          setTimeout(() => { label.map = labels[flv.cur]; label.needsUpdate = true; }, 420);
        } else { label.map = labels[i]; label.needsUpdate = true; }
      }
    };
  }
  // render only what is on screen
  views.forEach(x => { x.on = true; new IntersectionObserver(es => { x.on = es[0].isIntersecting; }, { rootMargin: '100px' }).observe(x.el); });
  const clock = new THREE.Clock(); let t = 0;
  (function loop() {
    const dt = Math.min(clock.getDelta(), .05); t += dt;
    views.forEach(x => {
      if (!x.on) return;
      x.st.user += x.st.vel; x.st.vel *= .94;
      const idle = Math.sin(t * .8) * (x.flv ? .25 : .35);
      x.can.rotation.y = idle + x.base() + x.st.user;
      if (x.flv) x.can.scale.setScalar(x.st.pop);
      x.v.renderer.render(x.v.scene, x.v.camera);
    });
    requestAnimationFrame(loop);
  })();
  document.documentElement.classList.add('has3d');
}
start();
