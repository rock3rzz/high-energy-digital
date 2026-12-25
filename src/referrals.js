const wrap = document.querySelector('.st.rf, .lead-art'), full = wrap && wrap.matches('.rf');
if (wrap) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, GA = Math.PI * (3 - Math.sqrt(5)), MAX = 105;
  const cv = wrap.querySelector('canvas'), x = cv.getContext('2d'), yr = wrap.querySelector('.yr'), say = wrap.querySelector('.say');
  const [ic, iw, il] = ['c', 'w', 'l'].map((i, k) => document.getElementById(i) || { value: [30, 3, 5][k] });
  const sprite = (rgb) => { const c = document.createElement('canvas'); c.width = c.height = 128; const k = c.getContext('2d'), g = k.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, `rgba(${rgb},.5)`); g.addColorStop(0.4, `rgba(${rgb},.14)`); g.addColorStop(1, `rgba(${rgb},0)`); k.fillStyle = g; k.fillRect(0, 0, 128, 128); return c; };
  const glow = sprite('255,79,208');
  const pos = Array.from({ length: MAX }, (_, i) => { const r = Math.sqrt(i + 0.35), a = i * GA; return [Math.cos(a) * r, Math.sin(a) * r]; });
  // every client was introduced by the closest one who was there before
  const par = pos.map((p, i) => { let b = -1, bd = 1e9; for (let j = 0; j < i; j++) { const d = Math.hypot(p[0] - pos[j][0], p[1] - pos[j][1]) + (j % 3) * 0.12; if (d < bd) { bd = d; b = j; } } return b; });
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), ord = pos.map(() => rnd());
  const dots = pos.map(() => ({ r: 0, l: 0, n: 0 })); let sc = 0.07;
  let born, gone, year = 0, tY = 0;

  if (full) { const q = new URLSearchParams(location.search); [ic, iw, il].forEach((e) => { const v = parseInt(q.get(e.id), 10); if (v >= +e.min && v <= +e.max) e.value = v; }); }
  function plan() {
    const c = +ic.value, w = +iw.value, l = +il.value; born = new Array(MAX).fill(9); gone = new Array(MAX).fill(9);
    for (let i = 0; i < c; i++) born[i] = 0;
    for (let y = 1; y <= 3; y++) {
      const live = []; for (let i = 0; i < MAX; i++) if (born[i] < y && gone[i] > y) live.push(i);
      live.sort((a, b) => ord[a] - ord[b]).slice(0, l).forEach((i) => { gone[i] = y; });
      for (let k = 0; k < w; k++) { const i = c + (y - 1) * w + k; if (i < MAX) born[i] = y; }
    }
  }
  const count = (y) => { let n = 0; for (let i = 0; i < MAX; i++) if (born[i] <= y && gone[i] > y) n++; return n; };
  function label() { if (!full) return; const n = count(year); yr.firstChild.textContent = n; yr.lastChild.textContent = `${n === 1 ? 'client' : 'clients'} ${year ? `after ${year} year${year > 1 ? 's' : ''}` : 'today'}`; }
  function words() { if (!full) return;
    const c = +ic.value, w = +iw.value, l = +il.value, e = count(3), up10 = Math.round(c * 1.331), more = Math.max(0, Math.ceil((up10 - c) / 3 + l - w));
    const b = document.createElement('b'); b.textContent = `${e} ${e === 1 ? 'client' : 'clients'} in 3 years.`;
    const t = l > w ? ` You need ${l - w} more a year from somewhere else just to stay at ${c}.` : l === w ? ` You’re standing still. To grow 10% a year you need ${more} more a year from somewhere else.` : more ? ` You’re growing. To reach 10% a year you need ${more} more a year from somewhere else.` : ' Referrals are doing the job today. Build a 2nd source while it’s easy.';
    say.replaceChildren(b, t);
  }
  const step = (y, now) => { year = y; tY = now; label(); };
  function target(i) { const on = born[i] <= year && gone[i] > year, seen = born[i] <= year; return { r: !seen ? 0 : on ? 1 : 0.42, l: on ? 1 : 0, n: born[i] > 0 && born[i] < 9 ? 1 : 0 }; }
  function paint(now) {
    const d = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
    const wide = full && innerWidth > 860, S = wide ? Math.min(w - 80, h - 170) : Math.min(w, h - (full ? 34 : 0)) * (full ? 1 : 0.92), cx = wide ? w - 40 - S / 2 : w / 2, cy = wide || !full ? h / 2 : S / 2 + 2, t = still ? 0 : now / 1000, u = sc * S;
    const P = (i) => { const s = 1 + 0.012 * Math.sin(t * 0.8 + i); return [cx + pos[i][0] * u * s, cy + pos[i][1] * u * s]; };
    x.lineCap = 'round';
    for (let i = 1; i < MAX; i++) { const a = dots[i], b = dots[par[i]], k = Math.min(a.r, 1) * (0.16 + 0.84 * Math.min(a.l, b.l)); if (k < 0.03) continue; const p = P(i), q = P(par[i]); x.globalAlpha = k * 0.62; x.strokeStyle = '#e05cc4'; x.lineWidth = Math.max(1.2, u * 0.09); x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(q[0] + (p[0] - q[0]) * Math.min(1, a.r), q[1] + (p[1] - q[1]) * Math.min(1, a.r)); x.stroke(); }
    x.globalCompositeOperation = 'lighter';
    dots.forEach((o, i) => { if (o.l < 0.03) return; const p = P(i), g = u * 1.35 * o.r; x.globalAlpha = o.l * 0.7; x.drawImage(glow, p[0] - g, p[1] - g, g * 2, g * 2); });
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    dots.forEach((o, i) => { if (o.r < 0.02) return; const p = P(i), m = (a, b) => Math.round(a + (b - a) * o.l), G = 111 + 113 * o.n, B = 220 + 26 * o.n; x.fillStyle = `rgb(${m(74, 255)},${m(36, G)},${m(64, B)})`; x.beginPath(); x.arc(p[0], p[1], u * 0.47 * o.r, 0, 6.2832); x.fill(); });
  }
  const scale = () => Math.min(0.105, 0.475 / Math.sqrt(+ic.value + 3 * +iw.value + 0.6));
  function snap() { sc = scale(); dots.forEach((o, i) => Object.assign(o, target(i))); paint(0); }
  let vis = true, last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (vis) {
      if (now - tY > (year === 3 ? 3600 : year === 0 ? 1500 : 1150)) step(year === 3 ? 0 : year + 1, now);
      const k = 1 - Math.exp(-dt * 7); sc += (scale() - sc) * k;
      dots.forEach((o, i) => { if (now - tY < (i % 7) * 40) return; const g = target(i); o.r += (g.r - o.r) * k; o.l += (g.l - o.l) * k; o.n = g.n; });
      paint(now);
    }
    requestAnimationFrame(loop);
  }
  const input = () => { if (full) [ic, iw, il].forEach((e) => { e.previousElementSibling.textContent = e.value; e.style.setProperty('--p', `${((e.value - e.min) / (e.max - e.min)) * 100}%`); }); plan(); words(); if (still) { year = 3; label(); snap(); } else step(Math.min(year, 3), performance.now()); };
  if (full) [ic, iw, il].forEach((e) => e.addEventListener('input', () => { if (!still) year = 3; input(); }));
  if (full) wrap.querySelector('form').addEventListener('submit', (e) => e.preventDefault());
  input(); snap();
  const shr = wrap.querySelector('.shr');
  if (shr) shr.addEventListener('click', async () => {
    const u = `${location.origin}${location.pathname}?c=${ic.value}&w=${iw.value}&l=${il.value}#calc`;
    try { await navigator.clipboard.writeText(u); shr.textContent = 'Link copied'; } catch (e) { history.replaceState(null, '', u); shr.textContent = 'The link is in your address bar'; }
    setTimeout(() => { shr.textContent = 'Copy a link to these numbers'; }, 2600);
  });
  new IntersectionObserver((e) => { vis = e[0].isIntersecting; }).observe(cv);
  if (still) addEventListener('resize', () => paint(0)); else requestAnimationFrame(loop);
}
const cp = document.querySelector('.cp');
if (cp) cp.addEventListener('click', async () => {
  const t = [...document.querySelectorAll('.ml-body p')].map((p) => p.innerText).join('\n\n');
  try { await navigator.clipboard.writeText(t); cp.textContent = 'Copied'; } catch (e) { const r = document.createRange(); r.setStart(document.querySelector('.ml-body p'), 0); r.setEndBefore(cp); const s = getSelection(); s.removeAllRanges(); s.addRange(r); cp.textContent = 'Selected, now press copy'; }
  setTimeout(() => { cp.textContent = 'Copy the email'; }, 2600);
});
