// El buril: motor de los grabados propios. Una "plancha" es un canvas más una lista de trazos;
// los trazos se ejecutan poco a poco, así el visitante ve cómo se dibuja la lámina.
import { reduced } from '../util.js';
import { onFrame } from '../loop.js';

export const TAU = Math.PI * 2;
export const COBRE = '233,155,99';
export const PAPEL = '237,234,227';
export const JADE = '111,174,140';
export const TINTA = '#0B0C0F';
export const rgba = (c, a) => `rgba(${c},${a})`;

/** Azar con semilla: la misma lámina sale idéntica en cada visita. */
export function azar(semilla = 1) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function linea(ctx, pts, color, ancho = 0.7) {
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.strokeStyle = color; ctx.lineWidth = ancho; ctx.stroke();
}
export function punto(ctx, x, y, r, color) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = color; ctx.fill();
}

/** Canvas en píxeles CSS (nítido en pantallas retina) con su cola de trazos. */
export function plancha(caja, clase, w, h) {
  const cv = document.createElement('canvas');
  const dpr = Math.min(devicePixelRatio || 1, 2);
  cv.className = clase;
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  cv.setAttribute('aria-hidden', 'true');
  caja.append(cv);
  const ctx = cv.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const trazos = [];
  return { cv, ctx, w, h, trazos, n: 0, t: (fn) => trazos.push(fn) };
}

function avanzar(p, hasta) {
  for (; p.n < hasta; p.n++) { p.ctx.save(); p.trazos[p.n](p.ctx); p.ctx.restore(); }
}

const piezas = new Set();
const io = 'IntersectionObserver' in window
  ? new IntersectionObserver((es) => es.forEach((e) => { const p = e.target._pieza; if (p) p.visible = e.isIntersecting; }), { rootMargin: '6% 0px' })
  : null;

/**
 * Registra una obra. `montar(w)` crea las planchas y devuelve { planchas, ms, vivo? }.
 * Se monta al acercarse a la pantalla y se vuelve a montar si cambia el ancho.
 */
export function obra(el, montar) {
  const p = { el, montar, visible: !io, w: 0, hecho: null, t0: 0, terminado: false };
  el._pieza = p;
  piezas.add(p);
  io?.observe(el);
}

function levantar(p, t, w) {
  const repintado = p.w > 0;
  p.hecho?.planchas.forEach((x) => x.cv.remove());
  p.w = w;
  p.hecho = p.montar(w, p.el);
  p.t0 = t;
  p.terminado = false;
  if (reduced || repintado) terminar(p);
  p.el.classList.add('is-trazando');
}
function terminar(p) {
  p.hecho.planchas.forEach((x) => avanzar(x, x.trazos.length));
  p.terminado = true;
  p.el.classList.add('is-hecha');
}

onFrame((t, s) => {
  for (const p of piezas) {
    if (!p.el.isConnected) { io?.unobserve(p.el); piezas.delete(p); continue; }
    if (!p.visible) continue;
    const w = p.el.clientWidth;
    if (!w) continue;
    if (!p.hecho || Math.abs(w - p.w) > 24) levantar(p, t, w);
    if (!p.terminado) {
      const k = Math.min(1, (t - p.t0) / (p.hecho.ms || 2400));
      const e = k < 0.5 ? 2 * k * k : 1 - ((-2 * k + 2) ** 2) / 2;
      p.hecho.planchas.forEach((x) => avanzar(x, Math.floor(e * x.trazos.length)));
      if (k >= 1) terminar(p);
    }
    if (!reduced) p.hecho.vivo?.(t, s);
  }
});
