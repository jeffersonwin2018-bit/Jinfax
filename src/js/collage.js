// Collage vivo: pinturas recortadas en capas que se mueven con el mouse, el celular y el scroll (portada, Filosofía e Inspiración).
// Cada pieza declara su profundidad en CSS: --d (mouse), --v (scroll). Aquí solo se actualizan --x, --y y --s.
import { $$, reduced, finePointer } from './util.js';
import { onFrame } from './loop.js';

export function crearCollage(caja) {
  if (!caja) return () => {};
  const off = []; let visible = true, mx = 0, my = 0, x = 0, y = 0, s0 = -1, base = null;
  const mostrar = (im) => im.decode().catch(() => {}).then(() => im.closest('.cg__p').classList.add('es-lista'));
  $$('.cg__p img[src]', caja).forEach(mostrar);
  caja.traer = (sel) => $$(`${sel} img[data-src]`, caja).forEach((im) => { im.src = im.dataset.src; im.removeAttribute('data-src'); mostrar(im); }); // piezas de otro horizonte: solo al pedirlas
  const llegar = () => requestAnimationFrame(() => caja.classList.add('is-llega'));
  if (document.documentElement.classList.contains('con-intro')) { addEventListener('jx:intro', llegar, { once: true }); off.push(() => removeEventListener('jx:intro', llegar)); } else llegar();
  if (reduced) return () => off.forEach((f) => f());
  const on = (ev, fn) => { addEventListener(ev, fn, { passive: true }); off.push(() => removeEventListener(ev, fn)); };
  if (finePointer) on('pointermove', (e) => { mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1; });
  else on('deviceorientation', (e) => { // inclinar el celular mueve las capas (donde el navegador lo permite sin pedir permiso)
    if (e.gamma == null) return; base ??= [e.gamma, e.beta]; base[0] += (e.gamma - base[0]) * 0.01; base[1] += (e.beta - base[1]) * 0.01;
    mx = Math.max(-1, Math.min(1, (e.gamma - base[0]) / 16)); my = Math.max(-1, Math.min(1, (e.beta - base[1]) / 16));
  });
  const io = new IntersectionObserver((es) => { visible = es.at(-1).isIntersecting; caja.classList.toggle('es-quieto', !visible); }); io.observe(caja); off.push(() => io.disconnect());
  off.push(onFrame(() => {
    if (!visible) return; x += (mx - x) * 0.06; y += (my - y) * 0.06; const s = Math.min(1.3, scrollY / innerHeight);
    if (Math.abs(mx - x) + Math.abs(my - y) > 0.002 || s !== s0) { s0 = s; caja.style.setProperty('--x', x.toFixed(3)); caja.style.setProperty('--y', y.toFixed(3)); caja.style.setProperty('--s', s.toFixed(3)); }
  }));
  return () => off.forEach((f) => f());
}
