// FIESTAS: se encienden solas del 1 de diciembre al 6 de enero (clase «fiesta» en <html>, la pone
// build.py en la cabecera). Fuera de esas fechas no se dibuja nada. Para probar: ?fiesta=1 o ?fiesta=0.
import { $, $$, reduced, buzz, session } from './util.js';
import { onFrame } from './loop.js';
import { sonar } from './sonido.js';

const html = document.documentElement;
export const enFiesta = html.classList.contains('fiesta');
const LIMA = 5 * 3600e3; // UTC−5, sin horario de verano
const COLORES = ['#FF5A48', '#F2C14E', '#4FD39A', '#6FB4FF'];

/* ---------- Lienzo único: nieve + fuegos artificiales ---------- */
let lanzar = () => {};
if (enFiesta) {
  const luces = $('#luces');
  if (luces) {
    const n = Math.max(9, Math.min(34, Math.round(innerWidth / 42)));
    luces.innerHTML = Array.from({ length: n }, (_, i) => `<i style="--k:${i};--f:${COLORES[i % 4]};--y:${(Math.sin((i / (n - 1)) * Math.PI * 5) ** 2 * 7).toFixed(1)}px"></i>`).join('');
  }
}
if (enFiesta && !reduced) {
  const cv = document.createElement('canvas'); cv.className = 'nieve'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv);
  const c = cv.getContext('2d'), movil = innerWidth < 900, dpr = Math.min(devicePixelRatio || 1, 1.5);
  let w = 0, h = 0, prev = 0; const copos = [], cohetes = [], chispas = [];
  const medir = () => { w = innerWidth; h = innerHeight; cv.width = w * dpr; cv.height = h * dpr; };
  medir(); addEventListener('resize', medir);
  for (let i = 0; i < (movil ? 34 : 80); i++) copos.push({ x: Math.random() * w, y: Math.random() * h, z: 0.4 + Math.random() * 1.5, f: Math.random() * 6 });
  lanzar = (n = 7) => {
    for (let i = 0; i < n; i++) setTimeout(() => { if (cohetes.length < 14) cohetes.push({ x: w * (0.15 + Math.random() * 0.7), y: h, meta: h * (0.14 + Math.random() * 0.36), color: COLORES[Math.floor(Math.random() * 4)] }); }, i * 330);
  };
  const reventar = (q) => {
    const m = movil ? 44 : 70, r = 130 + Math.random() * 120;
    for (let i = 0; i < m; i++) { const a = (i / m) * Math.PI * 2, v = r * (i % 3 ? 1 : 0.55) * (0.9 + Math.random() * 0.2); chispas.push({ x: q.x, y: q.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, d: 1 + Math.random() * 0.7, c: i % 5 ? q.color : '#FFF6DF' }); }
    sonar('cohete');
  };
  onFrame((t, st) => {
    if (t - prev < 30 || html.classList.contains('con-intro')) return;
    const dt = Math.min(0.06, (t - prev) / 1000); prev = t;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h); c.fillStyle = '#F4FAFA';
    copos.forEach((n) => {
      n.y += n.z * 38 * dt - st.scrollVel * n.z * 0.12; n.x += Math.sin(t / 1400 + n.f) * 14 * dt;
      if (n.y > h + 4) { n.y = -4; n.x = Math.random() * w; } else if (n.y < -5) n.y = h;
      c.globalAlpha = 0.18 + n.z * 0.26; c.beginPath(); c.arc(n.x, n.y, n.z * 1.35, 0, 6.3); c.fill();
    });
    c.lineCap = 'round'; c.globalAlpha = 1;
    for (let i = cohetes.length - 1; i >= 0; i--) {
      const q = cohetes[i]; q.y -= h * 0.95 * dt; c.strokeStyle = '#FFE7B8'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x, q.y + 26); c.stroke();
      if (q.y <= q.meta) { reventar(q); cohetes.splice(i, 1); }
    }
    for (let i = chispas.length - 1; i >= 0; i--) {
      const q = chispas[i]; q.t += dt; if (q.t > q.d) { chispas.splice(i, 1); continue; }
      q.vx *= 0.965; q.vy = q.vy * 0.965 + 70 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      c.globalAlpha = 1 - q.t / q.d; c.strokeStyle = q.c; c.lineWidth = 2; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - q.vx * 0.06, q.y - q.vy * 0.06); c.stroke();
    }
    c.globalAlpha = 1;
  });
}
/* ---------- Carámbanos: cuelgan de la barra, del cuadro y del pie ---------- */
export function carambanos(root = document) {
  if (!enFiesta) return;
  $$('.topbar, .evo__cuadro, .noc, .footer', root).forEach((el) => {
    if ($(':scope > .hielo', el)) return;
    const W = 1200, esc = Math.max(0.5, Math.min(1, el.clientWidth / 1200)), paso = 15 / esc; let d = 'M0 0', b = '', x = 0, k = 0;
    while (x < W) { const w = paso * (0.6 + Math.random() * 0.9), l = 7 + Math.random() ** 2.4 * 44; d += `L${x.toFixed(0)} 4Q${(x + w * 0.42).toFixed(1)} 6 ${(x + w / 2).toFixed(1)} ${l.toFixed(1)}Q${(x + w * 0.58).toFixed(1)} 6 ${(x + w).toFixed(1)} 4`; if (k++ % 2) b += `M${(x + w * 0.4).toFixed(1)} 4L${(x + w * 0.48).toFixed(1)} ${(l * 0.72).toFixed(1)}`; x += w; }
    el.insertAdjacentHTML('beforeend', `<svg class="hielo" viewBox="0 0 ${W} 54" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="gHielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6FBFF" stop-opacity=".95"/><stop offset=".25" stop-color="#BFE2FA" stop-opacity=".8"/><stop offset="1" stop-color="#7FC0F2" stop-opacity=".25"/></linearGradient></defs><path d="${d}L${W} 0Z" fill="url(#gHielo)"/><path d="${b}" stroke="#fff" stroke-width="1.4" opacity=".7"/></svg>`);
  });
}
if (enFiesta) requestAnimationFrame(() => carambanos());

export const fuegos = (n) => { lanzar(n); dispatchEvent(new CustomEvent('jx:fuegos')); };

/* ---------- Árbol hecho de código ---------- */
function arbol(el) {
  const S = [...'01{}<>/=+*;:$#'], filas = 15; let out = '<b class="arbol__estrella">✦</b>', k = 0;
  for (let f = 0; f < filas; f++) {
    const ancho = 1 + (f % 5) * 2 + Math.floor(f / 5) * 4; let linea = '';
    for (let i = 0; i < ancho; i++) linea += (i * 7 + f * 5) % 9 === 0 && f ? `<button type="button" tabindex="-1" style="--f:${COLORES[k % 4]};--k:${k++ % 7}">●</button>` : S[(i * 5 + f * 3) % S.length];
    out += `<span>${linea}</span>`;
  }
  el.innerHTML = `${out}<span class="arbol__tronco">{ ; }</span><span class="arbol__tronco">{ ; }</span>`;
}

/* ---------- Sección del inicio: cuenta regresiva ---------- */
export function initFiesta(root) {
  const sec = $('[data-fiesta]', root);
  if (!sec || !enFiesta) return () => {};
  requestAnimationFrame(() => carambanos(root));
  sec.hidden = false;
  arbol($('.arbol', sec));
  const lima = () => new Date(Date.now() - LIMA); // leer con getUTC*
  const casillas = $$('[data-cr]', sec), titulo = $('[data-cr-titulo]', sec), sub = $('[data-cr-sub]', sec);
  const tick = () => {
    const a = lima(), mes = a.getUTCMonth(), dia = a.getUTCDate(), anio = a.getUTCFullYear() + (mes === 11 ? 1 : 0);
    const yaEs = mes === 0; // enero: ya es año nuevo
    titulo.innerHTML = yaEs ? `Feliz<br><em>${anio}.</em>` : `Rumbo al<br><em>${anio}.</em>`;
    sub.textContent = yaEs ? 'Ya llegó. Que este año te encuentre creando.' : mes === 11 && dia === 25 ? '¡Feliz Navidad! Y en un ratito, año nuevo.' : mes === 11 && dia < 25 ? `${dia === 24 ? 'Esta noche es Nochebuena.' : `Faltan ${25 - dia} ${25 - dia === 1 ? 'día' : 'días'} para Navidad.`} Y para la medianoche del 31:` : 'Falta poquito para la medianoche del 31.';
    const falta = yaEs ? 0 : Math.max(0, Date.UTC(anio, 0, 1) + LIMA - Date.now());
    [864e5, 36e5, 6e4, 1e3].forEach((u, i) => {
      const v = String(Math.floor(falta / u) % [1e4, 24, 60, 60][i]).padStart(2, '0'), b = casillas[i];
      if (b.textContent !== v) { b.textContent = v; b.classList.remove('is-tic'); void b.offsetWidth; b.classList.add('is-tic'); }
    });
    $('.cuenta', sec).hidden = yaEs;
    if (!yaEs && falta < 1000) setTimeout(() => fuegos(18), 900); // ¡medianoche!
  };
  tick(); const iv = setInterval(tick, 1000);
  $('[data-fuegos]', sec).addEventListener('click', () => { fuegos(8); buzz([10, 40, 10, 40, 20]); });
  $('.arbol', sec).addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { b.classList.toggle('is-luz'); buzz(8); sonar('salto'); } });
  if (lima().getUTCMonth() === 0 && !session.get('jx-fuegos')) { session.set('jx-fuegos', '1'); setTimeout(() => fuegos(10), 2500); }
  // la cinta de palabras también celebra
  $$('.marquee__track', root).forEach((m) => {
    const w = m.children, mitad = w[w.length / 2]; const saludo = '<span class="marquee__fiesta">felices fiestas</span><i>✦</i>';
    mitad.insertAdjacentHTML('beforebegin', saludo); m.insertAdjacentHTML('beforeend', saludo);
  });
  return () => clearInterval(iv);
}
