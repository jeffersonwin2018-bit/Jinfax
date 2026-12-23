// Homenaje a Michael Jackson (Música): su retrato con la corona y los destellos de la chaqueta, la vitrina en 3D, las palabras que se encienden
// al leer y el tema favorito, «Liberian Girl». El texto vive en src/pages/musica.html.
import { $, $$, reduced, finePointer, buzz } from './util.js';
import { onFrame } from './loop.js';

const ADELANTO = 'https://p.scdn.co/mp3-preview/7940e1d06e78e1de9ab3bc82539f42fda95df313'; // 30 s oficiales de Spotify
const LENTEJUELAS = [[95.5,40.7],[71.9,56.8],[59.9,71.6],[71.5,72.9],[99.3,73.9],[67.4,76.4],[98.9,76.9],[61,78.4],[82,80.4],[50.2,84.7],[62.2,86.7],[50.9,87.7],[83.9,91.2],[70.8,94.2],[84.6,94.5],[85.4,99],[93.3,91],[76.4,98.5],[59.9,83.4],[75.3,68.8],[83.9,74.6],[75.3,87.2],[85,40.7],[71.5,90.2],[98.1,53.5],[94,57],[57.3,88.4],[80.5,40.2],[88.4,90.5],[94,95.5],[80.5,64.8],[65.2,63.6],[71.5,53.5],[99.3,98],[76,40.7],[80.5,43.2],[92.1,47.5],[50.9,80.2],[70.8,49.7],[77.9,50.5],[99.6,80.4],[98.9,43.7],[92.9,52.8],[67,91],[76,43.7],[71.2,46]]; // dónde brilla la chaqueta, en % de la foto
let audio = null;

export function homenaje(root, on) {
  const rey = $('#mj', root), off = [];
  if (!rey) return () => {};
  let corona = null, vitrina = null, vivo = true;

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

  /* ---------- Corona, destellos y vitrina: solo pintan si se ven ---------- */
  const cC = $('[data-rey-corona]', rey), cB = $('[data-rey-brillo]', rey), cV = $('[data-rey-vitrina]', rey), cajaE = $('.rey-esc', rey), cajaV = cV.parentElement, ve = { e: false, v: false };
  const montar = (cual) => import('./mj3d.js').then((m) => {
    if (!vivo) return;
    if (cual === 'e') { corona ||= m.crearCorona(cC, { movil: !finePointer }); corona.pintar(0.01, 0.4); cC.parentElement.classList.add('is-gl'); return; }
    if (vitrina) return; vitrina = m.crearVitrina(cV, { movil: !finePointer }); cajaV.classList.add('is-gl'); if (cajaV.classList.contains('is-ver')) vitrina.encender(); if (reduced) { vitrina.encender(); vitrina.pintar(9, 0); }
  }).catch(() => (cual === 'e' ? cC.parentElement : cajaV).classList.remove('is-gl')); // sin WebGL quedan la imagen y los dibujos
  const visto = new Set(), io = new IntersectionObserver((es) => es.forEach((x) => { const k = x.target === cajaE ? 'e' : 'v'; ve[k] = x.isIntersecting; if (x.isIntersecting && !visto.has(k)) { visto.add(k); montar(k); } }), { rootMargin: '200px' });
  io.observe(cajaE); io.observe(cajaV); off.push(() => io.disconnect());
  const ver = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('is-ver'); if (x.target === cajaV) vitrina?.encender(); ver.unobserve(x.target); } }), { threshold: 0.35 });
  [cajaV, ...$$('.rey-hito, .rey-cine__sala', rey)].forEach((x) => ver.observe(x)); off.push(() => ver.disconnect());
  if (finePointer) on(rey, 'pointermove', (e) => { const x = (e.clientX / innerWidth) * 2 - 1; corona?.mirar(x); vitrina?.mirar(x); cajaE.style.setProperty('--mx', x.toFixed(3)); });

  /* las lentejuelas de su chaqueta destellan, cada una a su ritmo */
  const c2 = cB.getContext('2d'), tonos = ['255,244,214', '255,214,120', '190,255,214', '255,190,214', '196,214,255'], semilla = LENTEJUELAS.map((_, i) => [(i * 0.618) % 1, 0.55 + ((i * 0.377) % 1) * 0.9, tonos[i % tonos.length]]);
  const destellar = (t) => {
    const d = Math.min(2, devicePixelRatio || 1), w = Math.round(cB.clientWidth * d), h = Math.round(cB.clientHeight * d); if (!w) return; if (cB.width !== w || cB.height !== h) { cB.width = w; cB.height = h; }
    c2.clearRect(0, 0, w, h); c2.globalCompositeOperation = 'lighter';
    LENTEJUELAS.forEach(([x, y], i) => {
      const [f, v, c] = semilla[i], k = Math.max(0, Math.sin((t * v + f * 6.28) % 6.283)) ** 14; if (k < 0.03) return;
      const X = (x / 100) * w, Y = (y / 100) * h, r = w * (0.012 + 0.03 * f) * (0.4 + k);
      const g = c2.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(${c},${0.85 * k})`); g.addColorStop(0.25, `rgba(${c},${0.3 * k})`); g.addColorStop(1, `rgba(${c},0)`); c2.fillStyle = g; c2.fillRect(X - r, Y - r, r * 2, r * 2);
      c2.strokeStyle = `rgba(255,250,235,${0.8 * k})`; c2.lineWidth = Math.max(1, w * 0.0014); const l = r * 1.5; c2.beginPath(); c2.moveTo(X - l, Y); c2.lineTo(X + l, Y); c2.moveTo(X, Y - l); c2.lineTo(X, Y + l); c2.stroke();
    });
  };

  let prev = 0;
  if (!reduced) off.push(onFrame((t) => {
    leer(); const dt = Math.min(0.05, (t - prev) / 1000); if (dt < 0.011) return; prev = t;
    if (ve.e) { destellar(t / 1000); if (corona?.perdido()) { cC.parentElement.classList.remove('is-gl'); corona = null; } else corona?.pintar(dt, t / 1000); }
    if (vitrina && ve.v) { if (vitrina.perdido()) { cajaV.classList.remove('is-gl'); vitrina = null; } else vitrina.pintar(dt, t / 1000); }
  }));
  if (!audio.paused) pintar(true);
  return () => { vivo = false; off.forEach((f) => f()); corona?.tirar(); vitrina?.tirar(); corona = vitrina = null; };
}
