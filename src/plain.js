// Browsers without WebGL cannot play the film, so they get the full page straight away.
import { mountDotArt } from './dotart.js';
import { initFoot, initInline } from './foot.js';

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
  // The enquiry opens the visitor's email app with everything filled in.
  const form = $('#enquiry'), status = $('#fstatus');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form); if (fd.get('botcheck')) return;
    const v = (k) => (fd.get(k) || '').trim(), name = v('name'), email = v('email'), msg = v('message');
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    const bad = [];
    if (!name) bad.push(form.elements.name);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) bad.push(form.elements.email);
    if (!msg) bad.push(form.elements.message);
    if (bad.length) { bad.forEach((el) => el.setAttribute('aria-invalid', 'true')); bad[0].focus(); status.textContent = 'Add your name, a valid email and a short message so we can reply.'; return; }
    const text = `Name: ${name}\nEmail: ${email}\nCompany: ${v('company') || '-'}\nNeeds: ${fd.getAll('need').join(', ') || 'Not specified'}\n\n${msg}`;
    location.href = `mailto:clientservices@highenergydigital.com?subject=${encodeURIComponent('New enquiry from ' + name)}&body=${encodeURIComponent(text)}`;
    status.textContent = 'Your email app should open with the enquiry filled in. Hit send there and we’ll reply the same day.';
  });
  const id = location.hash.slice(1);
  if (id && document.getElementById(id)) setTimeout(() => go(id, 'auto'), 60);
}
