// Homenaje a Michael Jackson (Música): el escenario y la vitrina en 3D, las palabras que se encienden
// al leer y el tema favorito, «Liberian Girl». El texto vive en src/pages/musica.html.
import { $, $$, reduced, finePointer, buzz } from './util.js';
import { onFrame } from './loop.js';

const ADELANTO = 'https://p.scdn.co/mp3-preview/7940e1d06e78e1de9ab3bc82539f42fda95df313'; // 30 s oficiales de Spotify
let audio = null;

export function homenaje(root, on) {
  const rey = $('#mj', root), off = [];
  if (!rey) return () => {};
  let escena = null, vitrina = null, vivo = true;

  /* ---------- Liberian Girl ---------- */
  const botones = $$('[data-rey-play]', rey);
  const pintar = (si) => {
    rey.classList.toggle('is-playing', si); escena?.sonar(si);
    botones.forEach((b) => { b.classList.toggle('is-playing', si); $('use', b).setAttribute('href', si ? '#i-pause' : '#i-play'); b.setAttribute('aria-label', si ? 'Pausar Liberian Girl' : 'Escuchar 30 segundos de Liberian Girl'); });
  };
  const barra = $('.rey-tema__barra', rey), avance = () => { if (audio?.duration) barra.style.setProperty('--p', String(audio.currentTime / audio.duration)); };
  const alSonar = () => { dispatchEvent(new CustomEvent('jx:audio', { detail: 'mj' })); pintar(true); }, alParar = () => pintar(false);
  if (!audio) { audio = new Audio(); audio.preload = 'none'; audio.src = ADELANTO; }
  on(audio, 'play', alSonar); on(audio, 'pause', alParar); on(audio, 'ended', alParar); on(audio, 'timeupdate', avance);
  botones.forEach((b) => on(b, 'click', () => { buzz(10); if (audio.paused) audio.play().catch(() => {}); else audio.pause(); }));
  on(window, 'jx:audio', (e) => { if (e.detail !== 'mj' && !audio.paused) audio.pause(); });
  off.push(() => audio.pause());

  /* ---------- Mis palabras: se encienden al ritmo de la lectura ---------- */
  const texto = $('.rey-voz__texto', rey), palabras = [];
  if (!reduced) {
    $$('p', texto).forEach((p) => { p.innerHTML = p.textContent.trim().split(/\s+/).map((w) => `<span>${w}</span>`).join(' '); palabras.push(...$$('span', p)); });
    texto.classList.add('is-viva');
  }
  let hasta = -1;
  const leer = () => {
    if (!palabras.length) return;
    const r = texto.getBoundingClientRect(), p = (innerHeight * 0.86 - r.top) / (r.height + innerHeight * 0.1), n = Math.round(Math.max(0, Math.min(1, p)) * palabras.length);
    if (n === hasta) return; hasta = n; palabras.forEach((w, i) => w.classList.toggle('is-on', i < n));
  };

  /* las mascotas se apartan mientras se lee el homenaje */
  const paso = new IntersectionObserver((es) => document.documentElement.classList.toggle('en-rey', es[0].isIntersecting), { rootMargin: '-45% 0px -45% 0px' });
  paso.observe(rey); off.push(() => { paso.disconnect(); document.documentElement.classList.remove('en-rey'); });

  /* ---------- 3D: se carga cuando hace falta y solo pinta si se ve ---------- */
  const cE = $('[data-rey-escena]', rey), cV = $('[data-rey-vitrina]', rey), cajaE = cE.parentElement, cajaV = cV.parentElement, ve = { e: false, v: false };
  const montar = (cual) => import('./mj3d.js').then((m) => {
    if (!vivo) return;
    if (cual === 'e' && !escena) { escena = m.crearEscenario(cE, { movil: !finePointer }); cajaE.classList.add('is-gl'); if (!audio.paused) escena.sonar(true); }
    if (cual === 'v' && !vitrina) { vitrina = m.crearVitrina(cV, { movil: !finePointer }); cajaV.classList.add('is-gl'); if (cajaV.classList.contains('is-ver')) vitrina.encender(); if (reduced) { vitrina.encender(); vitrina.pintar(9, 0); } }
    if (cual === 'e' && reduced) escena.pintar(0.01, 0);
  }).catch(() => { (cual === 'e' ? cajaE : cajaV).classList.remove('is-gl'); }); // sin WebGL quedan los dibujos
  const io = new IntersectionObserver((es) => es.forEach((x) => { const k = x.target === cajaE ? 'e' : 'v'; ve[k] = x.isIntersecting; if (x.isIntersecting && !(k === 'e' ? escena : vitrina)) montar(k); }), { rootMargin: '200px' });
  io.observe(cajaE); io.observe(cajaV); off.push(() => io.disconnect());
  const ver = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('is-ver'); if (x.target === cajaV) vitrina?.encender(); ver.unobserve(x.target); } }), { threshold: 0.35 });
  [cajaV, ...$$('.rey-hito, .rey-cine__sala', rey)].forEach((x) => ver.observe(x)); off.push(() => ver.disconnect());
  if (finePointer) on(rey, 'pointermove', (e) => { const x = (e.clientX / innerWidth) * 2 - 1, y = (e.clientY / innerHeight) * 2 - 1; escena?.mirar(x, y); vitrina?.mirar(x); });

  let prev = 0;
  if (!reduced) off.push(onFrame((t) => {
    leer(); const dt = Math.min(0.05, (t - prev) / 1000); if (dt < 0.011) return; prev = t;
    if (escena && ve.e) { if (escena.perdido()) { cajaE.classList.remove('is-gl'); escena = null; } else escena.pintar(dt, t / 1000, Math.min(1, Math.max(0, -cajaE.getBoundingClientRect().top / innerHeight))); }
    if (vitrina && ve.v) { if (vitrina.perdido()) { cajaV.classList.remove('is-gl'); vitrina = null; } else vitrina.pintar(dt, t / 1000); }
  }));
  if (!audio.paused) pintar(true);
  return () => { vivo = false; off.forEach((f) => f()); escena?.tirar(); vitrina?.tirar(); escena = vitrina = null; };
}
