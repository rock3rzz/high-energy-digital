import './article.css';
import './referrals.js';
import DATA from './msp44.json';

const N = 44, GA = Math.PI * (3 - Math.sqrt(5));
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

function glow(rgb, a) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.4, `rgba(${rgb},${a * 0.28})`); g.addColorStop(1, `rgba(${rgb},0)`);
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c;
}
const PINK = glow('255,79,208', 0.55);

// Targets in a unit square centred on 0. The same 44 dots are used in every state.
function layout(state, prev) {
  const out = new Array(N);
  if (state < 0) {
    const rings = [[20, 0.43, 0.034], [14, 0.31, 0.024], [10, 0.21, 0.014]]; let k = 0;
    rings.forEach(([n, R, r], j) => { for (let i = 0; i < n; i++, k++) { const a = ((i + (j % 2) / 2) / n) * Math.PI * 2; out[k] = { x: Math.cos(a) * R, y: Math.sin(a) * R, r, l: 1 - j * 0.12 }; } });
    return out;
  }
  const lit = DATA.sets[state].slice(), on = new Set(lit), off = [];
  for (let i = 0; i < N; i++) if (!on.has(i)) off.push(i);
  if (state === 0) lit.sort((a, b) => DATA.uses[b] - DATA.uses[a]);
  else lit.sort((a, b) => Math.hypot(prev[a].x, prev[a].y) - Math.hypot(prev[b].x, prev[b].y));
  const m = lit.length, s = Math.min(0.083, (state === 0 ? 0.385 : 0.33) / Math.sqrt(Math.max(1, m)));
  lit.forEach((d, i) => {
    const rad = m === 1 ? 0 : s * Math.sqrt(i + 0.5), a = i * GA;
    const r = state === 0 ? 0.01 + 0.0068 * Math.sqrt(DATA.uses[d]) : Math.min(0.085, s * 0.62);
    out[d] = { x: Math.cos(a) * rad, y: Math.sin(a) * rad, r, l: 1 };
  });
  off.sort((a, b) => Math.atan2(prev[a].y, prev[a].x) - Math.atan2(prev[b].y, prev[b].x));
  off.forEach((d, i) => { const a = -Math.PI + ((i + 0.5) / off.length) * Math.PI * 2; out[d] = { x: Math.cos(a) * 0.451, y: Math.sin(a) * 0.451, r: 0.013, l: 0 }; });
  return out;
}

function field(canvas, story) {
  const x = canvas.getContext('2d');
  let state = -1, tgt = layout(-1), vis = true, last = performance.now(), sw = 0;
  const dots = tgt.map((t) => ({ ...t }));
  const set = (s) => { if (s === state) return; tgt = layout(s, tgt); state = s; sw = performance.now(); if (still) { dots.forEach((d, i) => Object.assign(d, tgt[i])); paint(0); } };
  function paint(now) {
    const dpr = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
    const wide = story && innerWidth > 860, S = wide ? Math.min(w - 80, h - 24) / 0.928 : Math.min(w, h), cx = wide ? w - 40 - S * 0.464 : w / 2, cy = h / 2, t = still ? 0 : now / 1000;
    const spin = state < 0 ? t * 0.05 : 0, cs = Math.cos(spin), sn = Math.sin(spin);
    x.globalCompositeOperation = 'lighter';
    dots.forEach((d, i) => {
      if (d.l < 0.02) return;
      const X = cx + (d.x * cs - d.y * sn) * S, Y = cy + (d.x * sn + d.y * cs) * S, g = d.r * S * 2.7; x.globalAlpha = d.l * 0.8; x.drawImage(PINK, X - g, Y - g, g * 2, g * 2);
    });
    x.globalCompositeOperation = 'source-over';
    dots.forEach((d, i) => {
      const X = cx + (d.x * cs - d.y * sn) * S, Y = cy + (d.x * sn + d.y * cs) * S;
      const br = d.r * S * (1 + (still ? 0 : 0.035 * Math.sin(t * 1.5 + i * 1.7)) * d.l), k = Math.max(0, Math.min(1, d.l));
      const mix = (a, b) => Math.round(a + (b - a) * k); x.globalAlpha = 1;
      const near = state < 0 ? 0 : 0.35 * (0.5 + 0.5 * Math.sin(t * 0.9 - (d.x + d.y) * 6));
      x.fillStyle = `rgb(${mix(74, 255)},${mix(36, 111 + 90 * near)},${mix(64, 220 + 20 * near)})`;
      x.beginPath(); x.arc(X, Y, br, 0, 6.2832); x.fill();
    });
  }
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (vis) {
      dots.forEach((d, i) => { if (now - sw < (i % 11) * 26) return; const k = 1 - Math.exp(-dt * 6.2), g = tgt[i]; d.x += (g.x - d.x) * k; d.y += (g.y - d.y) * k; d.r += (g.r - d.r) * k; d.l += (g.l - d.l) * k; });
      paint(now);
    }
    requestAnimationFrame(loop);
  }
  new IntersectionObserver((e) => { vis = e[0].isIntersecting; }).observe(canvas);
  if (still) { paint(0); addEventListener('resize', () => paint(0)); } else requestAnimationFrame(loop);
  return set;
}

const story = document.querySelector('.st:not(.rf) .st-art canvas');
if (story) {
  const set = field(story, true), steps = [...document.querySelectorAll('.ms')], mob = matchMedia('(max-width:860px)');
  const pick = () => { const y = innerHeight * (mob.matches ? 0.74 : 0.44); let s = -1; steps.forEach((el) => { if (el.dataset.s && el.getBoundingClientRect().top < y) s = +el.dataset.s; }); set(s); };
  addEventListener('scroll', pick, { passive: true }); addEventListener('resize', pick); pick();
}
const lead = document.querySelector('canvas.f44');
if (lead) { const set = field(lead); const loopOf = [0, 4, 5, 6]; let s = 0; set(0); if (!still) setInterval(() => { s = (s + 1) % 4; set(loopOf[s]); }, 2600); }

const form = document.querySelector('.ckr form');
if (form) {
  const W = [['solutions', /\bsolutions?\b/gi], ['trusted', /\btrust(ed)?\b/gi], ['innovative', /\binnovat\w*/gi], ['proactive', /\bproactiv\w*/gi], ['optimise', /\boptimi[sz]\w*/gi], ['tailored', /\b(tailor\w*|bespoke)\b/gi], ['seamless', /\bseamless\w*/gi], ['empower', /\bempower\w*/gi], ['streamline', /\bstreamlin\w*/gi], ['peace of mind', /peace of mind/gi]];
  const out = document.querySelector('.ck-out'), area = form.querySelector('textarea');
  const li = (y, s) => { const e = document.createElement('li'); if (y) e.className = 'y'; e.textContent = s; return e; };
  form.addEventListener('submit', (e) => {
    e.preventDefault(); const t = area.value.trim(); out.replaceChildren();
    const say = document.createElement('p'); say.className = 'ck-say';
    if (t.split(/\s+/).length < 20) { say.textContent = 'Paste a bit more of the page. It needs at least 20 words to tell you anything useful.'; out.append(say); return; }
    const hit = W.map(([n, r]) => [n, (t.match(r) || []).length]).filter((a) => a[1]);
    const sc = document.createElement('div'); sc.className = 'ck-score'; sc.textContent = hit.length; const sm = document.createElement('small'); sm.textContent = 'of 10'; sc.append(sm);
    say.textContent = hit.length > 5 ? 'More than the middle homepage in our group, which used 5.' : hit.length === 5 ? 'The same as the middle homepage in our group.' : 'Fewer than the middle homepage in our group, which used 5.';
    const ul = document.createElement('ul'); ul.className = 'ck-list';
    if (hit.length) ul.append(li(0, `You used ${hit.sort((a, b) => b[1] - a[1]).map(([n, c]) => `${n} (${c})`).join(', ')}.`));
    const price = /\$\s?\d/.test(t), fast = /\b\d+\s?-?\s?(seconds?|secs?|minutes?|mins?|hours?|hrs?)\b/i.test(t);
    ul.append(li(price, price ? 'There’s a dollar figure on the page. If it’s your price, you’re doing what 1 in 44 did.' : 'No dollar figure. 43 of the 44 left it off too.'));
    ul.append(li(fast, fast ? 'There’s a time in seconds, minutes or hours. If that’s how fast you answer, keep it near the top.' : 'No number for how fast you answer. 9 of the 44 had one.'));
    out.append(sc, say, ul);
    if (innerWidth < 860) out.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
  });
}

const logos = [...document.querySelectorAll('.mk-logo b')];
if (logos.length && !still) { let k = 0; setInterval(() => { logos.forEach((l) => l.classList.remove('off')); logos[k].classList.replace('on', 'off'); k = (k + 1) % logos.length; logos[k].classList.add('on'); }, 1700); }
