// Browsers without WebGL cannot play the film, so they get the full page straight away.
import { mountDotArt } from './dotart.js';
import { initFoot, initInline } from './foot.js';
import { WEB3FORMS_KEY } from './formkey.js';

export function startPlain() {
  const $ = (s) => document.querySelector(s), body = document.body;
  body.classList.add('free', 'no-gl');
  const menu = $('#menu'), btn = $('#menubtn');
  const setMenu = (open) => {
    btn.setAttribute('aria-expanded', String(open));
    if (open) { menu.hidden = false; requestAnimationFrame(() => body.classList.add('menu-open')); return; }
    body.classList.remove('menu-open');
    setTimeout(() => { if (!body.classList.contains('menu-open')) menu.hidden = true; }, 350);
  };
  btn.addEventListener('click', () => setMenu(!body.classList.contains('menu-open')));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  const smooth = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  const go = (id, behavior) => {
    const el = document.getElementById(id);
    scrollTo({ top: el && id !== 'top' ? el.getBoundingClientRect().top + scrollY - 60 : 0, behavior });
  };
  document.querySelectorAll('[data-go]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); setMenu(false); go(a.dataset.go, smooth); }));
  document.querySelectorAll('canvas.art').forEach(mountDotArt);
  initFoot(() => go('top', smooth)); initInline();
  const form = $('#enquiry'), status = $('#fstatus');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form); if (fd.get('botcheck')) return;
    const v = (k) => (fd.get(k) || '').trim(), name = v('name'), email = v('email'), msg = v('message');
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    const bad = [];
    if (!name) bad.push(form.elements.name);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) bad.push(form.elements.email);
    if (!msg) bad.push(form.elements.message);
    if (bad.length) { bad.forEach((el) => el.setAttribute('aria-invalid', 'true')); bad[0].focus(); status.textContent = 'Add your name, a valid email and a short message so we can reply.'; return; }
    const company = v('company'), needs = fd.getAll('need').join(', ') || 'Not specified';
    const send = form.querySelector('.send'); send.disabled = true; status.textContent = 'Sending…';
    try {
      const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: WEB3FORMS_KEY, subject: 'New enquiry from ' + name, from_name: 'highenergydigital.com', name, email, company, needs, engagement: fd.get('engagement') || 'Not specified', message: msg }) });
      if (!(await r.json()).success) throw new Error();
      form.reset(); status.textContent = 'Sent. We’ll reply the same day.';
    } catch (err) { status.textContent = 'That didn’t go through. Email clientservices@highenergydigital.com and we’ll reply the same day.'; }
    send.disabled = false;
  });
  const id = location.hash.slice(1);
  if (id && document.getElementById(id)) setTimeout(() => go(id, 'auto'), 60);
}
