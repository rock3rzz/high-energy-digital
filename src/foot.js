export function initFoot(toTop) {
  const clk = document.querySelectorAll('[data-gc-time]');
  const fmt = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Brisbane', hour: 'numeric', minute: '2-digit', hour12: true });
  const tick = () => { const t = fmt.format(new Date()).replace(' ', ' '); clk.forEach((el) => { el.textContent = t; }); };
  tick(); setInterval(tick, 20000);
  document.querySelectorAll('[data-totop]').forEach((b) => b.addEventListener('click', () => (toTop ? toTop() : scrollTo({ top: 0, behavior: 'smooth' }))));
}

export function initInline() {
  const els = [...document.querySelectorAll('.inmedia')];
  if (!els.length) return;
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  els.forEach((el) => el.classList.add('closed'));
  const io = new IntersectionObserver((ents) => {
    ents.forEach((e) => {
      if (!e.isIntersecting) return;
      const sibs = [...e.target.parentElement.querySelectorAll('.inmedia')];
      sibs.forEach((s, i) => { setTimeout(() => s.classList.remove('closed'), 180 + i * 220); io.unobserve(s); });
    });
  }, { rootMargin: '0px 0px -18% 0px' });
  els.forEach((el) => io.observe(el));
}
