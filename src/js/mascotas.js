// Claude y Codex corren por la pantalla: pasean, se persiguen, se tiran bolas de nieve, siguen el
// scroll y, en PC, van a mirar el cursor. Al tocarlos saltan y hablan. Se apagan desde el menú.
import { $, $$, reduced, finePointer, buzz, local } from './util.js';
import { onFrame } from './loop.js';
import { sonar } from './sonido.js';

const zona = $('#pandilla'), html = document.documentElement;
const fiesta = html.classList.contains('fiesta');
const DICE = {
  home: ['¡Abre el tambor y elige una red!', 'Desliza, hay más abajo', '¿Ya probaste el gatillo?', 'Pasa el dedo por la escarcha'],
  musica: ['¡Sube el volumen!', 'Esta la bailo yo', 'Dale play a una favorita'],
  inspiracion: ['Di «whisky»', 'Esa luz está brutal'],
  baje: ['Te gano en ajedrez', '¿Una partidita?'],
  filosofia: ['Pienso, luego compilo', 'Guárdate una frase'],
  universo: ['Me quedaría a vivir aquí'],
  feed: ['¿Qué hay de nuevo?'],
};
const NAVIDAD = ['¡Felices fiestas!', '¿Hay panetón con chocolate?', '¡Guerra de nieve!', 'Yo ya pedí mi regalo'];
const elige = (l) => l[Math.floor(Math.random() * l.length)];

const boton = $('[data-mascotas]');
const pinta = () => {
  const si = local.get('jx-mascotas') !== '0';
  html.classList.toggle('sin-mascotas', !si);
  if (boton) { boton.textContent = `Mascotas: ${si ? 'sí' : 'no'}`; boton.setAttribute('aria-pressed', String(si)); }
};
pinta();
boton?.addEventListener('click', () => { local.set('jx-mascotas', local.get('jx-mascotas') === '0' ? '1' : '0'); pinta(); });

if (zona) {
  const ancho = () => innerWidth - (innerWidth < 900 ? 136 : 300); // deja libre el botón del chat
  const mm = $$('.masc', zona).map((el, i) => ({ el, x: -90 - i * 70, meta: 40 + i * 90, v: 0, vel: i ? 118 : 138, izq: false, globo: $('.masc__globo', el), t: 0 }));
  const poner = (m) => { m.el.style.transform = `translate3d(${m.x.toFixed(1)}px,0,0)`; };
  const hablar = (m, txt, ms = 2600) => {
    m.globo.textContent = txt; m.globo.classList.toggle('is-der', m.x > innerWidth * 0.45); m.globo.classList.add('is-on');
    clearTimeout(m.t); m.t = setTimeout(() => m.globo.classList.remove('is-on'), ms);
  };
  const gesto = (m, c, ms) => { m.el.classList.remove('is-salta', 'is-baila'); void m.el.offsetWidth; m.el.classList.add(c); setTimeout(() => m.el.classList.remove(c), ms); };
  const frase = () => elige([...(DICE[document.body.dataset.page] || DICE.home), ...(fiesta ? NAVIDAD : [])]);
  const lanzar = (a, b) => { // bola de nieve de una mascota a la otra
    const ra = a.el.getBoundingClientRect(), rb = b.el.getBoundingClientRect(), n = document.createElement('i');
    n.className = 'bola-nieve'; document.body.append(n);
    const x0 = ra.left + ra.width / 2, y0 = ra.top + 14, x1 = rb.left + rb.width / 2, y1 = rb.top + rb.height / 2, alto = 60 + Math.abs(x1 - x0) * 0.16;
    const pasos = Array.from({ length: 13 }, (_, i) => {
      const p = i / 12;
      return { transform: `translate(${x0 + (x1 - x0) * p}px, ${y0 + (y1 - y0) * p - Math.sin(p * Math.PI) * alto}px) scale(${p === 1 ? 2.2 : 1})`, opacity: p === 1 ? 0 : 1 };
    });
    n.animate(pasos, { duration: 720, easing: 'linear' }).onfinish = () => { n.remove(); gesto(b, 'is-salta', 720); hablar(b, elige(['¡Oye!', '¡Brrr!', '¡Ya vas a ver!']), 1300); };
  };

  if (reduced) { mm.forEach((m, i) => { m.x = 16 + i * 70; poner(m); }); zona.classList.add('is-viva'); } else {
    mm.forEach(poner);
    const salir = () => { zona.classList.add('is-viva'); setTimeout(() => hablar(mm[1], fiesta ? '¡Hola! ¡Felices fiestas!' : '¡Hola! Pasa, pasa', 3200), 1900); };
    if (html.classList.contains('con-intro')) addEventListener('jx:intro', () => setTimeout(salir, 500), { once: true }); else setTimeout(salir, 700);
    let raton = null, plan = performance.now() + 5000, antes = 0;
    if (finePointer) addEventListener('pointermove', (e) => { raton = e.clientY > innerHeight * 0.8 ? e.clientX : null; }, { passive: true });
    onFrame((t, s) => {
      const dt = Math.min(0.05, (t - antes) / 1000); antes = t;
      if (!zona.classList.contains('is-viva') || html.classList.contains('sin-mascotas')) return;
      const max = ancho();
      if (t > plan) { // cada pocos segundos, una idea nueva
        plan = t + 3800 + Math.random() * 3800;
        const r = Math.random(), [a, b] = Math.random() < 0.5 ? mm : [mm[1], mm[0]];
        const cerca = (x) => (x + 76 > max ? x - 76 : x + 76);
        if (r < 0.36) { a.meta = Math.random() * max; b.meta = cerca(a.meta); }
        else if (r < 0.58) { a.meta = a.x < max / 2 ? max : 0; b.meta = cerca(a.meta); }
        else if (r < 0.74 && fiesta && Math.abs(a.x - b.x) > 60) lanzar(a, b);
        else if (r < 0.88) hablar(a, frase());
        else mm.forEach((m) => gesto(m, 'is-baila', 2000));
      }
      if (raton != null) mm.forEach((m, i) => { m.meta = Math.max(0, Math.min(max, raton - 40 + (i ? 60 : -60))); });
      const apuro = Math.min(2.2, 1 + Math.abs(s.scrollVel) / 26);
      mm.forEach((m) => {
        m.meta = Math.min(m.meta, Math.max(0, max));
        const d = m.meta - m.x, quiere = Math.abs(d) < 5 ? 0 : Math.sign(d) * m.vel * apuro * Math.min(1, Math.abs(d) / 46 + 0.3);
        m.v += (quiere - m.v) * Math.min(1, dt * 7);
        const corre = Math.abs(m.v) > 14;
        if (corre) { m.x += m.v * dt; m.izq = m.v < 0; poner(m); }
        if (corre !== m.corre) { m.corre = corre; m.el.classList.toggle('is-corre', corre); }
        if (m.izq !== m.gira) { m.gira = m.izq; m.el.classList.toggle('is-izq', m.izq); }
      });
    });
  }
  mm.forEach((m) => m.el.addEventListener('click', () => { gesto(m, 'is-salta', 720); hablar(m, frase()); buzz(12); sonar('salto'); }));
  addEventListener('jx:disparo', () => mm.forEach((m) => { gesto(m, 'is-salta', 720); hablar(m, elige(['¡Pum!', '¡Buen tiro!', '¡Al piso!']), 1200); }));
  addEventListener('jx:fuegos', () => mm.forEach((m) => { gesto(m, 'is-baila', 2000); hablar(m, '¡Salud!', 2200); }));
}
