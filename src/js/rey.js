// Homenaje a Michael Jackson (Música): la mirada que se abre, la vitrina en 3D, las palabras que se encienden
// al leer y el tema favorito, «Liberian Girl». El texto vive en src/pages/musica.html.
import { $, $$, reduced, finePointer, buzz } from './util.js';
import { onFrame } from './loop.js';
import { crearMirada } from './mirada.js';

const ADELANTO = 'https://p.scdn.co/mp3-preview/7940e1d06e78e1de9ab3bc82539f42fda95df313'; // 30 s oficiales de Spotify
let audio = null;

export function homenaje(root, on) {
  const rey = $('#mj', root), off = [];
  if (!rey) return () => {};
  let mirada = null, vitrina = null, vivo = true;

  /* ---------- Liberian Girl ---------- */
  const botones = $$('[data-rey-play]', rey);
  const pintar = (si) => {
    rey.classList.toggle('is-playing', si);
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

  /* ---------- Compartir: el enlace corto trae directo aquí, sin pasar por la entrada ---------- */
  const comp = $('[data-rey-comparte]', rey), letra = $('span', comp); let relojC = 0;
  on(comp, 'click', async () => {
    buzz(10); const url = `${location.origin}/mj/`;
    if (navigator.share && !finePointer) { try { await navigator.share({ title: 'Michael Jackson, en JinfaX', text: 'Mira este homenaje a Michael Jackson.', url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    let bien = true; try { await navigator.clipboard.writeText(url); } catch { const t = document.createElement('textarea'); t.value = url; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); bien = document.execCommand('copy'); t.remove(); }
    if (!bien) { prompt('Copia el enlace:', url); return; }
    letra.textContent = 'Enlace copiado'; comp.classList.add('is-listo'); clearTimeout(relojC); relojC = setTimeout(() => { letra.textContent = 'Compartir'; comp.classList.remove('is-listo'); }, 2200);
  });
  off.push(() => clearTimeout(relojC));

  /* ---------- La mirada y la vitrina: solo pintan si se ven ---------- */
  const cE = $('[data-rey-mirada]', rey), cV = $('[data-rey-vitrina]', rey), cajaE = $('.rey-esc', rey), cajaV = cV.parentElement, ve = { e: false, v: false };
  const montar = (cual) => {
    if (cual === 'e') { mirada = crearMirada(cE, { quieta: reduced }); cajaE.classList.toggle('is-gl', !!mirada); if (reduced) mirada?.fija(); else { const abre = () => setTimeout(() => mirada?.abrir(), 700); if (document.documentElement.classList.contains('con-intro')) addEventListener('jx:intro', abre, { once: true }); else abre(); } return; } // sin WebGL queda la imagen
    import('./mj3d.js').then((m) => { if (!vivo || vitrina) return; vitrina = m.crearVitrina(cV, { movil: !finePointer }); cajaV.classList.add('is-gl'); if (cajaV.classList.contains('is-ver')) vitrina.encender(); if (reduced) { vitrina.encender(); vitrina.pintar(9, 0); } }).catch(() => cajaV.classList.remove('is-gl')); // sin WebGL quedan los dibujos
  };
  const visto = new Set(), io = new IntersectionObserver((es) => es.forEach((x) => { const k = x.target === cajaE ? 'e' : 'v'; ve[k] = x.isIntersecting; if (x.isIntersecting && !visto.has(k)) { visto.add(k); montar(k); } }), { rootMargin: '200px' });
  io.observe(cajaE); io.observe(cajaV); off.push(() => io.disconnect());
  const ver = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('is-ver'); if (x.target === cajaV) vitrina?.encender(); ver.unobserve(x.target); } }), { threshold: 0.35 });
  [cajaV, ...$$('.rey-hito, .rey-cine__sala', rey)].forEach((x) => ver.observe(x)); off.push(() => ver.disconnect());
  if (finePointer) on(rey, 'pointermove', (e) => { const x = (e.clientX / innerWidth) * 2 - 1; const q = cE.getBoundingClientRect(); mirada?.mirar(Math.max(-1, Math.min(1, (e.clientX - q.left - q.width / 2) / (innerWidth * 0.42))), Math.max(-1, Math.min(1, (q.top + q.height / 2 - e.clientY) / (innerHeight * 0.42)))); vitrina?.mirar(x); });

  let prev = 0;
  if (!reduced) off.push(onFrame((t) => {
    leer(); const dt = Math.min(0.05, (t - prev) / 1000); if (dt < 0.011) return; prev = t;
    if (mirada && ve.e) { if (mirada.perdido()) { cajaE.classList.remove('is-gl'); mirada = null; } else mirada.pintar(dt, t / 1000); }
    if (vitrina && ve.v) { if (vitrina.perdido()) { cajaV.classList.remove('is-gl'); vitrina = null; } else vitrina.pintar(dt, t / 1000); }
  }));
  if (!audio.paused) pintar(true);
  return () => { vivo = false; off.forEach((f) => f()); mirada?.tirar(); vitrina?.tirar(); mirada = vitrina = null; };
}
