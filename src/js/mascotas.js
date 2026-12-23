// Claude y Codex corren por la pantalla: pasean, se persiguen, se tiran bolas de nieve, siguen el
// scroll y, en PC, van a mirar el cursor. En la portada trepan a los abetos y se sientan en las ramas. Al tocarlos saltan y hablan. Se apagan desde el menú.
import { $, $$, reduced, finePointer, buzz, local } from './util.js';
import { onFrame } from './loop.js';
import { sonar } from './sonido.js';

const zona = $('#pandilla'), html = document.documentElement;
const fiesta = html.classList.contains('fiesta');
const DICE = {
  home: ['Desliza, hay más abajo', '¿Jugamos a la ruleta?', 'Desde aquí se ve todo', 'Prueba a cambiar el horizonte'],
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
  const mm = $$('.masc', zona).map((el, i) => ({ el, x: -90 - i * 70, meta: 40 + i * 90, v: 0, vel: i ? 118 : 138, izq: false, y: 0, vy: 0, sube: null, globo: $('.masc__globo', el), t: 0 }));
  const poner = (m) => { m.el.style.transform = `translate3d(${m.x.toFixed(1)}px,${(-m.y).toFixed(1)}px,0)`; };
  let vivoHabla = 0; // si todavía viene entrando, espera a estar en pantalla para hablar
  const hablar = (m, txt, ms = 2600) => { if (m.x < 2) { if (vivoHabla < 12) { vivoHabla++; setTimeout(() => hablar(m, txt, ms), 500); } return; } vivoHabla = 0;
    mm.forEach((o) => o !== m && o.globo.classList.remove('is-on')); m.globo.textContent = txt; m.globo.classList.toggle('is-der', m.x > innerWidth * 0.45); m.globo.classList.add('is-on');
    clearTimeout(m.t); m.t = setTimeout(() => m.globo.classList.remove('is-on'), ms);
  };
  const gesto = (m, c, ms) => { m.el.classList.remove('is-salta', 'is-baila'); void m.el.offsetWidth; m.el.classList.add(c); setTimeout(() => m.el.classList.remove(c), ms); };
  const frase = () => elige([...(DICE[document.body.dataset.page] || DICE.home), ...(fiesta ? NAVIDAD : [])]);
  // Trepar: camina hasta el abeto, sube, se acomoda en una rama y al rato salta a la nieve
  const RAMAS = innerWidth < 900 ? { i: [[0.80, 0.66], [0.72, 0.42]], d: [[0.44, 0.66], [0.5, 0.36]] } : { i: [[0.80, 0.62], [0.70, 0.40]], d: [[0.24, 0.62], [0.36, 0.38]] }; // x, y dentro del abeto
  const trepar = (m) => {
    const abetos = $$('[data-arbol]').filter((a) => !mm.some((o) => o.sube?.arbol === a)); if (!abetos.length || scrollY > innerHeight * 0.2 || m.sube) return;
    const arbol = elige(abetos), izq = arbol.classList.contains('hx__arbol--i'), rama = elige(RAMAS[izq ? 'i' : 'd']);
    m.sube = { arbol, rama, izq, fase: 'va', hasta: 0 };
  };
  const enArbol = (m, dt, t) => { // devuelve true mientras el abeto manda
    const s = m.sube, r = s.arbol.getBoundingClientRect(), w = m.el.offsetWidth, suelo = zona.getBoundingClientRect().top, bx = Math.max(4, Math.min(innerWidth - w - 4, r.left + r.width * s.rama[0] - w / 2)), by = suelo - (r.top + r.height * s.rama[1]);
    if (!s.arbol.isConnected || (scrollY > innerHeight * 0.3 && s.fase !== 'cae')) { if (m.y > 0) { s.fase = 'cae'; m.vy = 0; } else { m.sube = null; return false; } }
    if (s.fase === 'va') { m.meta = bx; if (Math.abs(m.x - bx) < 8) { s.fase = 'sube'; m.v = 0; m.el.classList.remove('is-corre'); m.corre = false; m.el.classList.add('is-trepa'); } return false; }
    if (s.fase === 'sube') {
      m.y += Math.min(by - m.y, (70 + 40 * Math.abs(Math.sin(t / 170))) * dt);
      if (m.y >= by - 1) {
        s.fase = 'rama'; s.hasta = t + 7000 + Math.random() * 6000; m.el.classList.remove('is-trepa'); m.el.classList.add('is-rama');
        if (s.izq === m.izq) { m.izq = !m.izq; m.gira = m.izq; m.el.classList.toggle('is-izq', m.izq); }
        hablar(m, elige(['¡Qué vista!', 'Desde aquí se ve todo', '¡Feliz Navidad!', '¡Sube, sube!']), 2400);
      }
    } else if (s.fase === 'rama') { m.y = by; m.x = bx; if (t > s.hasta) { s.fase = 'cae'; m.vy = 210; m.el.classList.remove('is-rama'); sonar('salto'); } } else {
      m.vy -= 1500 * dt; m.y += m.vy * dt; m.x += (s.izq ? 1 : -1) * 70 * dt;
      if (m.y <= 0) { m.y = 0; m.sube = null; m.meta = m.x; m.el.classList.remove('is-rama', 'is-trepa'); gesto(m, 'is-salta', 720); }
    }
    poner(m); return true;
  };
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
    const salir = () => { zona.classList.add('is-viva'); setTimeout(() => { if (fiesta) trepar(mm[1]); }, 5200); setTimeout(() => hablar(mm[1], fiesta ? '¡Hola! ¡Felices fiestas!' : '¡Hola! Pasa, pasa', 3200), 1900); };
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
        if (r < 0.42 && $('[data-arbol]') && scrollY < innerHeight * 0.2) trepar(a);
        else if (r < 0.5) { a.meta = Math.random() * max; b.meta = cerca(a.meta); }
        else if (r < 0.64) { a.meta = a.x < max / 2 ? max : 0; b.meta = cerca(a.meta); }
        else if (r < 0.80 && fiesta && Math.abs(a.x - b.x) > 60) lanzar(a, b);
        else if (r < 0.91) hablar(a, frase());
        else mm.forEach((m) => { if (!m.sube) gesto(m, 'is-baila', 2000); });
      }
      if (raton != null) mm.forEach((m, i) => { if (!m.sube) m.meta = Math.max(0, Math.min(max, raton - 40 + (i ? 60 : -60))); });
      const apuro = Math.min(2.2, 1 + Math.abs(s.scrollVel) / 26);
      mm.forEach((m) => {
        if (m.sube && enArbol(m, dt, t)) return;
        if (!m.sube) m.meta = Math.min(m.meta, Math.max(0, max));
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
