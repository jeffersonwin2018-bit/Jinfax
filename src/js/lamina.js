// Láminas (obras de dominio público): al bajar, la pintura se "restaura" de tinta a color y el grabado
// se "entinta" de arriba abajo. El avance solo crece (no se des-restaura al subir) y el contador lo muestra.
import { $$, reduced } from './util.js';
import { onFrame } from './loop.js';

const live = new Set();
const io = 'IntersectionObserver' in window
  ? new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? live.add(e.target) : live.delete(e.target))), { rootMargin: '15% 0px' })
  : null;

function paint(el, p, py) {
  if (p !== el._p) {
    el._p = p;
    el.style.setProperty('--p', p.toFixed(4));
    const done = p >= 0.995;
    el.classList.toggle('is-working', p > 0.004 && !done);
    if (done && !el.classList.contains('is-done')) {
      el.classList.add('is-done');
      el._m.innerHTML = `${el.classList.contains('lam--grabado') ? 'Impresa' : 'Restaurada'} · <b>toca para ampliar</b>`;
    } else if (!done) el._b.textContent = Math.round(p * 100);
  }
  if (py != null) el.style.setProperty('--py', py.toFixed(4));
}

export function bindLaminas(root = document) {
  $$('[data-lam]', root).forEach((el) => {
    if (el.dataset.lamOn) return;
    el.dataset.lamOn = '1';
    el._f = el.querySelector('.lam__frame'); el._m = el.querySelector('.lam__meter'); el._b = el._m.querySelector('b'); el._p = -1;
    if (reduced || !io) { paint(el, 1, 0.5); return; }
    io.observe(el);
  });
}

onFrame(() => {
  if (!live.size) return;
  const vh = innerHeight;
  for (const el of live) {
    if (!el.isConnected) { live.delete(el); continue; }
    const r = el._f.getBoundingClientRect();
    // Empieza cuando el borde superior asoma (92 % de la pantalla) y termina al llegar al 28 %
    const p = Math.max(el._p, Math.min(1, Math.max(0, (vh * 0.92 - r.top) / (vh * 0.64))));
    const py = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
    paint(el, p, py);
  }
});
