// Mesa de tinta: el visitante traza y la mesa lo repite en simetría radial, como un rosetón.
// Mientras nadie toca, dibuja sola.
import { TAU, COBRE, PAPEL, JADE, TINTA, rgba } from './buril.js';
import { reduced, finePointer, buzz } from '../util.js';
import { onFrame } from '../loop.js';

const TINTAS = { cobre: COBRE, papel: PAPEL, jade: JADE };

export function montarMesa(el) {
  const cv = el.querySelector('canvas'), ctx = cv.getContext('2d');
  const S = 1200, C = S / 2;
  cv.width = cv.height = S;
  let ejes = 10, color = COBRE, propio = false, prev = null, auto = 0, vueltas = 0, visible = false;

  const limpiar = () => {
    ctx.fillStyle = TINTA; ctx.fillRect(0, 0, S, S);
    ctx.strokeStyle = rgba(COBRE, 0.35); ctx.lineWidth = 1.5;
    for (const r of [C - 14, C - 26]) { ctx.beginPath(); ctx.arc(C, C, r, 0, TAU); ctx.stroke(); }
    for (let i = 0; i < 180; i++) {
      const a = (i / 180) * TAU, r = i % 15 ? C - 22 : C - 36;
      ctx.beginPath(); ctx.moveTo(C + Math.cos(a) * (C - 14), C + Math.sin(a) * (C - 14)); ctx.lineTo(C + Math.cos(a) * r, C + Math.sin(a) * r); ctx.stroke();
    }
  };
  const trazo = (ax, ay, bx, by, ancho, tinta = color, alfa = 0.85) => {
    ctx.save();
    ctx.beginPath(); ctx.arc(C, C, C - 40, 0, TAU); ctx.clip();
    ctx.translate(C, C);
    ctx.lineCap = 'round'; ctx.strokeStyle = rgba(tinta, alfa); ctx.lineWidth = ancho;
    for (let k = 0; k < ejes; k++) {
      for (const espejo of [1, -1]) {
        ctx.save(); ctx.rotate((k / ejes) * TAU); ctx.scale(1, espejo);
        ctx.beginPath(); ctx.moveTo(ax - C, ay - C); ctx.lineTo(bx - C, by - C); ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
  };
  // roseta automática: suma de círculos (epiciclos)
  const roseta = (u, v) => {
    const t = u * TAU, R = 150 + v * 105;
    const r = R + 62 * Math.sin(t * (3 + v)) + 24 * Math.cos(t * (7 + v * 2));
    return [C + Math.cos(t + v) * r, C + Math.sin(t + v) * r];
  };
  const pintarAuto = (pasos) => {
    for (let i = 0; i < pasos && vueltas < 4; i++) {
      const u = auto / 420;
      const [ax, ay] = roseta(u / ejes * 2, vueltas), [bx, by] = roseta((u + 1 / 420) / ejes * 2, vueltas);
      trazo(ax, ay, bx, by, 1.6, vueltas % 2 ? PAPEL : COBRE, 0.7);
      if (auto % 21 === 0) trazo(ax, ay, C + (ax - C) * 0.72, C + (ay - C) * 0.72, 0.8, vueltas === 2 ? JADE : COBRE, 0.4);
      auto++;
      if (auto > 420) { auto = 0; vueltas++; }
    }
  };
  limpiar();
  if (reduced) pintarAuto(2000);
  else {
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(el);
    const fin = onFrame(() => {
      if (!el.isConnected) { fin(); return; }
      if (visible && !propio) pintarAuto(5);
    });
  }

  const aCanvas = (e) => { const r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * S, y: ((e.clientY - r.top) / r.height) * S, t: e.timeStamp }; };
  const empezar = () => { if (!propio) { propio = true; limpiar(); el.classList.add('is-tuya'); } };
  const pincel = el.querySelector('[data-pincel]');
  const listo = () => finePointer || el.classList.contains('is-pincel');
  cv.addEventListener('pointerdown', (e) => { if (!listo()) return; empezar(); cv.setPointerCapture(e.pointerId); prev = aCanvas(e); buzz(4); });
  cv.addEventListener('pointermove', (e) => {
    if (!prev) return;
    const p = aCanvas(e), v = Math.hypot(p.x - prev.x, p.y - prev.y) / Math.max(1, p.t - prev.t);
    trazo(prev.x, prev.y, p.x, p.y, Math.max(1, 6 - v * 1.4)); // rápido = fino, como una pluma
    prev = p;
  });
  for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, () => { prev = null; });

  el.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.ejes) { ejes = +b.dataset.ejes; el.querySelectorAll('[data-ejes]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }
    else if (b.dataset.tinta) { color = TINTAS[b.dataset.tinta]; el.querySelectorAll('[data-tinta]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }
    else if (b.dataset.limpiar !== undefined) { propio = true; el.classList.add('is-tuya'); limpiar(); }
    else if (b === pincel) { const on = el.classList.toggle('is-pincel'); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Soltar pincel' : 'Tomar el pincel'; }
    else if (b.dataset.guardar !== undefined) {
      const a = document.createElement('a'); a.download = 'mi-roseton-jinfax.png'; a.href = cv.toDataURL('image/png'); a.click();
    }
  });
  // teclado: Enter sobre el lienzo añade un trazo al azar
  cv.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault(); empezar();
    let x = C + Math.random() * 300 - 150, y = C + Math.random() * 300 - 150;
    for (let i = 0; i < 26; i++) { const nx = x + Math.random() * 40 - 20, ny = y + Math.random() * 40 - 20; trazo(x, y, nx, ny, 2); x = nx; y = ny; }
  });
}
