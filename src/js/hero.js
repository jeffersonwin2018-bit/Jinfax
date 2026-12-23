// Portada: el Caminante de Friedrich, quieto en la cumbre. El horizonte solo cambia cuando la visita toca el
// botón; las frases se relevan solas, sin prisa. El marcado está en src/pages/home.html.
import { $, $$, reduced, finePointer, buzz } from './util.js';
import { onFrame } from './loop.js';
import { sonar } from './sonido.js';
import { crearNiebla } from './niebla.js';
import { crearCollage } from './collage.js';

const DURA = 8200; // ms que se queda cada frase
// tono de la niebla (rgb + fuerza) y franja que ocupa, de abajo (0) a arriba (1)
const NIEBLA = {
  nubes: [[0.93, 0.92, 0.95, 0.72], [0.22, 0.60]], ola: [[1, 0.80, 0.52, 0.42], [0.18, 0.52]],
  noche: [[0.30, 0.42, 0.72, 0.34], [0.16, 0.46]], angel: [[0.97, 0.96, 0.98, 0.7], [0.14, 0.44]],
};

export function initHero(root) {
  const hero = $('.hx', root);
  if (!hero) return () => {};
  const html = document.documentElement, off = [], fiesta = html.classList.contains('fiesta');
  let vivo = true, visible = true, visto = 0, niebla = null;
  off.push(() => { vivo = false; });

  /* ---------- El Caminante y sus abetos (nevados solo en fiestas) ---------- */
  $$('[data-hx-fiesta]', hero).forEach((el) => { if (!fiesta) el.remove(); });
  $$('[data-nieve]', hero).forEach((el) => { const u = fiesta ? el.dataset.nieve : el.dataset.seco; if (el.tagName === 'SOURCE') el.srcset = u; else el.src = u; });

  // el cielo y el Caminante aparecen juntos: nunca se ve el hueco mientras carga
  const juntos = Promise.all(['.hx__fondo.is-on img', '.hx__hombre img'].map((q) => $(q, hero)?.decode().catch(() => {}))); const listo = () => { if (hero.classList.contains('es-listo')) return; hero.classList.add('es-listo'); if (reduced || !vivo) return; const w = setTimeout(() => { niebla = crearNiebla($('.hx__niebla', hero), { tinte: NIEBLA.nubes[0], banda: NIEBLA.nubes[1] }); if (visto) niebla?.tono(...NIEBLA[hero.dataset.h]); }, 900); off.push(() => { clearTimeout(w); niebla?.tirar(); }); }; juntos.then(listo); // la niebla 3D arranca después: antes retrasaba la pintura const tope = setTimeout(listo, 9000); off.push(() => clearTimeout(tope));

  off.push(crearCollage($('[data-cg]', hero))); // lo que sueña: cada horizonte trae sus propias pinturas

  /* ---------- Frases ---------- */
  const frases = JSON.parse($('[data-hx-frases]', hero).textContent), bloque = $('.hx__cita', hero), frase = $('[data-hx-frase]', hero), autor = $('[data-hx-autor]', hero);
  let i = 0, desde = performance.now(), cambia = 0;
  const relevar = () => {
    if (cambia) return; bloque.classList.add('is-sale');
    cambia = setTimeout(() => { cambia = 0; if (!vivo) return; i = (i + 1) % frases.length; frase.textContent = frases[i][0]; autor.textContent = frases[i][1]; bloque.classList.remove('is-sale'); desde = performance.now(); }, reduced ? 0 : 1000);
  };

  /* ---------- Horizontes: solo con el botón ---------- */
  const fondos = $$('.hx__fondo', hero), obra = $('[data-hx-obra]', hero), boton = $('[data-hx-cambiar]', hero);
  let h = 0, relojObra = 0, turno = 0;
  const cargar = (k) => { const im = $('img', fondos[k]), s = $('source', fondos[k]); if (im.dataset.src) { if (s) s.srcset = s.dataset.srcset; im.src = im.dataset.src; delete im.dataset.src; } return im.decode().catch(() => {}); };
  const rotular = () => { obra.textContent = fondos[visto].dataset.obra; obra.classList.add('is-on'); clearTimeout(relojObra); relojObra = setTimeout(() => obra.classList.remove('is-on'), 5200); };
  boton.addEventListener('click', async () => {
    const k = (h + 1) % fondos.length, yo = ++turno; h = k; buzz(10); sonar('brillo'); boton.classList.add('is-carga');
    await cargar(k); if (!vivo || yo !== turno) return; boton.classList.remove('is-carga'); visto = k;
    $('[data-cg]', hero)?.traer(`.en-${fondos[k].dataset.h}`); fondos.forEach((f, j) => f.classList.toggle('is-on', j === k)); hero.dataset.h = fondos[k].dataset.h; niebla?.tono(...NIEBLA[fondos[k].dataset.h]); rotular(); cargar((k + 1) % fondos.length);
  });

  /* ---------- Llegada: la cámara se acerca despacio ---------- */
  const llegar = () => { if (!vivo) return; hero.classList.add('is-llega'); desde = performance.now(); setTimeout(rotular, 1500); setTimeout(() => { if (vivo) cargar(1); }, 4000); };
  if (html.classList.contains('con-intro')) { addEventListener('jx:intro', llegar, { once: true }); off.push(() => removeEventListener('jx:intro', llegar)); } else requestAnimationFrame(llegar);

  /* ---------- Profundidad: cada capa se mueve un poco distinto con el mouse y el scroll ---------- */
  let mx = 0, my = 0, x = 0, y = 0, s0 = -1;
  if (finePointer && !reduced) hero.addEventListener('pointermove', (e) => { mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
  const io = new IntersectionObserver((es) => { visible = es.at(-1).isIntersecting; }); io.observe(hero); off.push(() => io.disconnect());
  off.push(onFrame((t) => {
    if (!visible || html.classList.contains('con-intro')) { desde = t; return; }
    niebla?.pintar(t);
    if (t - desde > DURA && !document.hidden) relevar();
    if (reduced) return;
    x += (mx - x) * 0.05; y += (my - y) * 0.05; const s = Math.min(1.2, scrollY / innerHeight);
    if (Math.abs(mx - x) + Math.abs(my - y) > 0.002 || s !== s0) { s0 = s; hero.style.setProperty('--x', x.toFixed(3)); hero.style.setProperty('--y', y.toFixed(3)); hero.style.setProperty('--s', s.toFixed(3)); }
  }));
  return () => { clearTimeout(cambia); clearTimeout(relojObra); off.forEach((f) => f()); };
}
