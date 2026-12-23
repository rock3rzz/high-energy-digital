import LOGO from './dots.json';

const PAL = {
  mag: ['#7a1f6c', '#d73dbf', '#ffd6f3'],
  red: ['#6e1530', '#ff3d6e', '#ffd9e2'],
  blue: ['#1c2f7a', '#4f86ff', '#dce8ff'],
  green: ['#145a3a', '#2fd48a', '#d8ffe9'],
  gold: ['#6b4310', '#ffb43d', '#fff0d6']
};

const S = 400;
const ART = {
  web(c) {
    c.lineWidth = 26; c.lineJoin = 'round';
    rr(c, 36, 64, 328, 272, 26); c.stroke();
    c.beginPath(); c.moveTo(36, 118); c.lineTo(364, 118); c.stroke();
    c.beginPath(); [70, 104, 138].forEach((x) => { c.moveTo(x + 9, 91); c.arc(x, 91, 9, 0, 7); }); c.fill();
    c.globalAlpha = 0.6; rr(c, 74, 156, 132, 140, 10); c.fill();
    c.globalAlpha = 1; c.lineWidth = 20; c.lineCap = 'round';
    c.beginPath(); [172, 214, 256].forEach((y, i) => { c.moveTo(236, y); c.lineTo(i === 2 ? 290 : 328, y); }); c.stroke();
  },
  social(c) {
    c.lineWidth = 20;
    c.globalAlpha = 0.45; rr(c, 150, 40, 210, 230, 22); c.stroke();
    c.globalAlpha = 0.7; rr(c, 100, 80, 210, 230, 22); c.stroke();
    c.globalAlpha = 1; rr(c, 44, 124, 210, 236, 22); c.fill();
    c.globalCompositeOperation = 'destination-out';
    heart(c, 149, 236, 56); c.fill();
    c.globalCompositeOperation = 'source-over';
  },
  video(c) {
    c.globalAlpha = 0.55; rr(c, 30, 86, 340, 228, 60); c.fill();
    c.globalAlpha = 1; c.beginPath(); c.moveTo(160, 140); c.lineTo(270, 200); c.lineTo(160, 260); c.closePath();
    c.globalCompositeOperation = 'destination-out'; c.fill(); c.globalCompositeOperation = 'source-over';
    c.lineWidth = 10; c.stroke();
  },
  search(c) {
    c.lineWidth = 34; c.lineCap = 'round';
    c.beginPath(); c.arc(168, 168, 118, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(258, 258); c.lineTo(362, 362); c.stroke();
    star(c, 168, 168, 66, 18); c.fill();
  },
  gbp(c) {
    c.beginPath(); c.moveTo(200, 380);
    c.bezierCurveTo(150, 300, 70, 230, 70, 156); c.arc(200, 156, 130, Math.PI, 0); c.bezierCurveTo(330, 230, 250, 300, 200, 380); c.fill();
    c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(200, 156, 52, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over';
  },
  ads(c) {
    c.lineWidth = 22;
    [150, 100, 50].forEach((r, i) => { c.globalAlpha = 0.5 + i * 0.25; c.beginPath(); c.arc(190, 210, r, 0, 7); c.stroke(); });
    c.globalAlpha = 1; c.beginPath(); c.arc(190, 210, 18, 0, 7); c.fill();
    c.lineWidth = 20; c.lineCap = 'round'; c.beginPath(); c.moveTo(196, 204); c.lineTo(350, 50); c.stroke();
    c.beginPath(); c.moveTo(350, 50); c.lineTo(300, 54); c.lineTo(346, 100); c.closePath(); c.fill();
  },
  email(c) {
    c.lineWidth = 24; c.lineJoin = 'round';
    rr(c, 36, 92, 328, 220, 22); c.stroke();
    c.beginPath(); c.moveTo(52, 112); c.lineTo(200, 222); c.lineTo(348, 112); c.stroke();
  },
  setup(c) {
    c.lineWidth = 14;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.globalAlpha = (i + j) % 3 === 0 ? 1 : 0.4; rr(c, 44 + i * 82, 44 + j * 82, 66, 66, 12); (i + j) % 3 === 0 ? c.fill() : c.stroke(); }
  },
  reach(c) {
    c.lineWidth = 24; c.lineCap = 'round';
    c.beginPath(); c.arc(200, 290, 34, 0, 7); c.fill();
    [96, 160, 224].forEach((r, i) => { c.globalAlpha = 1 - i * 0.22; c.beginPath(); c.arc(200, 290, r, Math.PI * 1.18, Math.PI * 1.82); c.stroke(); });
  },
  flag(c) {
    c.lineWidth = 22; c.lineCap = 'round';
    c.beginPath(); c.moveTo(110, 370); c.lineTo(110, 40); c.stroke();
    c.beginPath(); c.moveTo(110, 50); c.lineTo(330, 50); c.lineTo(280, 125); c.lineTo(330, 200); c.lineTo(110, 200); c.closePath(); c.globalAlpha = 0.75; c.fill();
    c.globalAlpha = 1; [[60, 370], [160, 370]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 0, 0, 7); });
  },
  loop(c) {
    c.lineWidth = 30; c.lineCap = 'round';
    c.beginPath(); c.arc(200, 200, 130, Math.PI * 0.15, Math.PI * 0.95); c.stroke();
    c.beginPath(); c.arc(200, 200, 130, Math.PI * 1.15, Math.PI * 1.95); c.stroke();
    [[Math.PI * 0.95, -1], [Math.PI * 1.95, -1]].forEach(([a]) => { const x = 200 + Math.cos(a) * 130, y = 200 + Math.sin(a) * 130, t = a + Math.PI / 2; c.beginPath(); c.moveTo(x + Math.cos(t) * 46, y + Math.sin(t) * 46); c.lineTo(x + Math.cos(t - 2.1) * 40, y + Math.sin(t - 2.1) * 40); c.lineTo(x + Math.cos(t + 2.1) * 40, y + Math.sin(t + 2.1) * 40); c.closePath(); c.fill(); });
    c.globalAlpha = 0.6; c.beginPath(); c.arc(200, 200, 42, 0, 7); c.fill();
  },
  data(c) {
    [[60, 120], [140, 190], [220, 150], [300, 270]].forEach(([x, h], i) => { c.globalAlpha = 0.45 + i * 0.18; rr(c, x, 360 - h, 54, h, 10); c.fill(); });
    c.globalAlpha = 1; c.lineWidth = 16; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(70, 200); c.lineTo(160, 150); c.lineTo(240, 176); c.lineTo(340, 60); c.stroke();
  }
};

function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function heart(c, x, y, s) { c.beginPath(); c.moveTo(x, y + s * 0.9); c.bezierCurveTo(x - s * 1.4, y, x - s * 0.7, y - s * 0.9, x, y - s * 0.3); c.bezierCurveTo(x + s * 0.7, y - s * 0.9, x + s * 1.4, y, x, y + s * 0.9); }
function star(c, x, y, r, k) { c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 - Math.PI / 2, rad = i % 2 ? k : r; c.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); } c.closePath(); }

function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function lerpC(a, b, t) { return a.map((v, i) => Math.round(v + (b[i] - v) * t)); }

function sampleShape(draw, G) {
  const c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d'); x.fillStyle = x.strokeStyle = '#fff'; draw(x);
  const s = document.createElement('canvas'); s.width = s.height = G;
  const y = s.getContext('2d', { willReadFrequently: true }); y.drawImage(c, 0, 0, G, G);
  const d = y.getImageData(0, 0, G, G).data, out = [];
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const a = d[(j * G + i) * 4 + 3] / 255; if (a > 0.08) out.push({ x: (i + 0.5) / G, y: (j + 0.5) / G, v: a }); }
  return out;
}

function sampleImage(img, G) {
  const cols = G, rows = Math.max(4, Math.round((G * img.height) / img.width));
  const s = document.createElement('canvas'); s.width = cols; s.height = rows;
  const y = s.getContext('2d', { willReadFrequently: true });
  y.drawImage(img, 0, 0, cols, rows);
  const d = y.getImageData(0, 0, cols, rows).data, out = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const a = d[(j * cols + i) * 4 + 3] / 255; if (a < 0.1) continue;
    out.push({ x: (i + 0.5) / cols, y: (j + 0.5) / rows, v: a });
  }
  return { dots: out, aspect: img.width / img.height, cols };
}

const sprites = new Map();
function sprite(rgb) {
  const key = rgb.join(',');
  if (sprites.has(key)) return sprites.get(key);
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, `rgba(${key},0.3)`); g.addColorStop(0.35, `rgba(${key},0.08)`); g.addColorStop(1, `rgba(${key},0)`);
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); sprites.set(key, c); return c;
}

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const live = new Set();

// CryptoRot lock: the corroded corner breaks off cube by cube, then grows back.
// [left, top, width, height] in logo dots, in the order they go. The loose cube goes first.
const CUBES = [[35, 54, 9, 8], [25, 53, 5, 5], [30, 48, 5, 5], [30, 43, 5, 5], [20, 53, 5, 5], [25, 48, 5, 5]];
function tagCubes(st, w, h) {
  for (const d of st.dots) {
    const i = Math.floor(d.x * w), j = Math.floor(d.y * h);
    const n = CUBES.findIndex(([x, y, cw, ch]) => i >= x && i < x + cw && j >= y && j < y + ch);
    if (n >= 0) { const [x, y] = CUBES[n]; d.cube = { n, dx: (n ? 46 - x : 12) / w, dy: (n ? 56 - y : 0) / h }; }
  }
}
// One cube's journey: rest, tumble out to the lower right while fading, then fade back in place.
function crumble(c, t) {
  const p = (((t - c.n * 0.4) % 8) + 8) % 8;
  if (p < 3) return [0, 0, 1];
  if (p < 4.8) { const k = (p - 3) / 1.8; return [c.dx * k, c.dy * k * k, 1 - k * k * k]; }
  if (p < 5.4) return [0, 0, 0];
  const k = Math.min(1, (p - 5.4) / 0.9); return [0, 0, k * k * (3 - 2 * k)];
}

export function mountDotArt(canvas) {
  const kind = canvas.dataset.art, pal = (PAL[canvas.dataset.pal] || PAL.mag).map(hexRgb);
  const G = +canvas.dataset.grid || 30;
  let dots;
  const st = { canvas, hover: 0, hv: 0, vis: false, dots: [], G, pal, kind, t0: Math.random() * 10 };
  if (kind === 'ring') dots = LOGO.map(([x, y, r]) => ({ x: x * 0.46 + 0.5, y: -y * 0.46 + 0.5, v: Math.min(1, 0.35 + r * 22), ring: Math.hypot(x, y) }));
  else if (kind === 'img') { st.pending = true; const im = new Image(); im.onload = () => { const r = sampleImage(im, G); st.dots = r.dots; st.aspect = r.aspect; st.cols = r.cols; if (canvas.dataset.fx === 'crumble') tagCubes(st, im.width, im.height); st.pending = false; }; im.src = canvas.dataset.src; dots = []; }
  else if (kind === 'text') {
    st.pending = true; dots = [];
    const build = () => {
      const lines = canvas.dataset.words.split('|'), c = document.createElement('canvas'); c.width = 1400; c.height = 120 * lines.length + 40;
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
      lines.forEach((l, i) => { x.globalAlpha = i % 2 ? 0.62 : 1; x.font = `700 ${i % 2 ? 84 : 96}px Archivo, system-ui, sans-serif`; x.fillText(l, 700, 80 + i * 120); });
      const r = sampleImage(c, G); st.dots = r.dots; st.aspect = r.aspect; st.cols = r.cols; canvas.dataset.align = 'center'; st.pending = false;
    };
    (document.fonts ? document.fonts.load('700 96px Archivo').catch(() => {}) : Promise.resolve()).then(build);
  }
  else dots = sampleShape(ART[kind], G);
  if (!st.pending) st.dots = dots;
  const host = canvas.closest('[data-hover]') || canvas;
  host.addEventListener('pointerenter', () => { st.hover = 1; });
  host.addEventListener('pointerleave', () => { st.hover = 0; });
  new IntersectionObserver((es) => es.forEach((e) => { st.vis = e.isIntersecting; })).observe(canvas);
  live.add(st);
}

function draw(st, t, dt) {
  const { canvas } = st, dpr = Math.min(devicePixelRatio || 1, 2);
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
  const x = canvas.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
  st.hv += (st.hover - st.hv) * (1 - Math.exp(-dt * 6));
  let size = Math.min(w, h), ox = (w - size) / 2, oy = (h - size) / 2, bw = size, bh = size;
  if (st.aspect) { if (w / h > st.aspect) { bh = h; bw = h * st.aspect; } else { bw = w; bh = w / st.aspect; } ox = canvas.dataset.align === 'center' ? (w - bw) / 2 : 0; oy = (h - bh) / 2; size = bw; }
  const cell = (st.aspect ? bw / st.cols : size / st.G), tt = (t + st.t0) * (1 + st.hv * 1.4);
  x.globalCompositeOperation = 'lighter';
  const [c0, c1, c2] = st.pal;
  for (const d of st.dots) {
    let px = d.x, py = d.y, r = cell * 0.36 * (0.55 + 0.45 * d.v);
    if (st.kind === 'ring') {
      const idx = Math.round((d.ring - 0.45) / 0.11), dir = idx % 2 ? -1 : 1, a = tt * 0.06 * dir * (1 + idx * 0.15);
      const cx = d.x - 0.5, cy = d.y - 0.5; px = 0.5 + cx * Math.cos(a) - cy * Math.sin(a); py = 0.5 + cx * Math.sin(a) + cy * Math.cos(a);
      r = size * 0.0105 * (0.4 + d.v);
    }
    let fade = 1;
    if (d.cube && !reduce) { const [mx, my, f] = crumble(d.cube, t); if (f < 0.02) continue; px += mx; py += my; fade = f; }
    const wv = 0.5 + 0.5 * Math.sin(tt * 1.7 - (d.x * 0.8 + d.y) * 7.5);
    const lit = Math.min(1, (0.55 + 0.35 * wv * wv) * (0.8 + 0.2 * d.v) + st.hv * 0.12);
    const col = d.c ? lerpC(d.c, [255, 255, 255], wv * 0.1 * lit) : (lit < 0.6 ? lerpC(c0, c1, lit / 0.6) : lerpC(c1, c2, (lit - 0.6) / 0.4));
    if (st.aspect) r = cell * 0.44 * (0.3 + 0.7 * d.v);
    const X = ox + px * bw, Y = oy + py * bh, rr2 = r * (0.92 + 0.12 * wv + st.hv * 0.06);
    const g = rr2 * (2.2 + st.hv * 0.6);
    if (st.kind !== 'ring') { x.globalAlpha = (0.35 + 0.35 * lit) * fade; x.drawImage(sprite(col), X - g, Y - g, g * 2, g * 2); }
    x.globalAlpha = (0.45 + 0.55 * lit) * fade; x.fillStyle = `rgb(${col.join(',')})`; x.beginPath(); x.arc(X, Y, rr2, 0, 6.2832); x.fill();
  }
  x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
}

const coarse = matchMedia('(pointer: coarse)').matches; let tick = 0;
let last = performance.now();
function loop(now) {
  if (coarse && (tick++ & 1)) { requestAnimationFrame(loop); return; }
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  const t = reduce ? 0 : now / 1000;
  live.forEach((st) => { if (st.vis && !st.pending) draw(st, t, dt); });
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
