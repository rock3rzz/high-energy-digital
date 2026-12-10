import './style.css';
import './page.css';
import { mountDotArt } from './dotart.js';
import { initFoot, initInline } from './foot.js';
initFoot(); initInline();
document.querySelectorAll('canvas.art').forEach(mountDotArt);
const ck = document.querySelectorAll('.ck input');
if (ck.length) {
  const key = 'hed-aeo-checklist';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(key) || '{}'); } catch (e) {}
  const fill = document.querySelector('.ck-bar .fill'), count = document.querySelector('.ck-bar b');
  const update = () => {
    const done = [...ck].filter((c) => c.checked).length;
    fill.style.width = `${(done / ck.length) * 100}%`;
    count.textContent = `${done} of ${ck.length}`;
  };
  ck.forEach((c) => {
    c.checked = !!saved[c.id];
    c.addEventListener('change', () => { saved[c.id] = c.checked; try { localStorage.setItem(key, JSON.stringify(saved)); } catch (e) {} update(); });
  });
  document.querySelector('.ck-bar button').addEventListener('click', () => { ck.forEach((c) => { c.checked = false; }); saved = {}; try { localStorage.removeItem(key); } catch (e) {} update(); });
  update();
}
