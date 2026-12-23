// Portada: imágenes que se relevan solas, frases que se componen letra a letra y lluvia de código.
// Solo se animan opacidad y transform (los compone la GPU): nada repinta la pantalla entera,
// por eso no parpadea en el celular.
import { $, $$, reduced, finePointer } from './util.js';
import { onFrame } from './loop.js';

const DURA = 7200; // ms por diapositiva
const KANA = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789';

/* ---------- Lluvia de código ---------- */
function lluvia(cv) {
  const ctx = cv.getContext('2d');
  const movil = !finePointer;
  const dpr = Math.min(devicePixelRatio || 1, movil ? 1.5 : 2);
  const cel = movil ? 15 : 17, fuente = movil ? 13 : 14;
  // atlas: cada glifo prerenderizado en dos tintas (cola jade, cabeza casi blanca) + glifos de cazador
  const glifos = [...KANA].slice(0, 52);
  const extra = 8;
  const n = glifos.length + extra;
  const atlas = document.createElement('canvas');
  atlas.width = n * cel * dpr; atlas.height = cel * 2 * dpr;
  const g = atlas.getContext('2d');
  g.scale(dpr, dpr);
  g.font = `${fuente}px "IBM Plex Mono", ui-monospace, monospace`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  ['#6FAE8C', '#E6F4EA'].forEach((col, fila) => {
    g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 1.1; g.lineCap = 'round';
    glifos.forEach((ch, i) => g.fillText(ch, i * cel + cel / 2, fila * cel + cel / 2 + 1));
    let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let j = 0; j < extra; j++) { // símbolos de cazador: trazos y puntos
      const cx = (glifos.length + j) * cel + cel / 2, cy = fila * cel + cel / 2;
      g.beginPath();
      for (let c = 0; c < 2; c++) { const x = cx - 3 + c * 6; g.moveTo(x, cy - 5 + rnd() * 3); g.lineTo(x, cy + 2 + rnd() * 3); }
      g.moveTo(cx - 4, cy - 6); g.lineTo(cx, cy - 3); g.lineTo(cx + 4, cy - 6);
      g.stroke(); g.beginPath(); g.arc(cx + (rnd() - 0.5) * 6, cy + 5, 0.9, 0, 6.3); g.fill();
    }
  });

  let w = 0, h = 0, cols = [], prev = 0, impulso = 0;
  const nueva = (todo) => ({
    y: todo ? Math.random() * (h / cel) : -Math.random() * 20,
    v: 5 + Math.random() * 9, largo: 8 + Math.floor(Math.random() * 16),
    s: Array.from({ length: 40 }, () => Math.floor(Math.random() * n)), viva: Math.random() < 0.7,
  });
  const medir = () => {
    w = cv.clientWidth; h = cv.clientHeight;
    if (!w || !h) return;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Array.from({ length: Math.ceil(w / cel) }, () => nueva(true));
  };
  medir();
  new ResizeObserver(medir).observe(cv);

  const pintar = (t, beat = 0) => {
    if (t - prev < 33) return; // ~30 fps: suave y ligero
    if (beat > 0.55) impulso = Math.max(impulso, beat * 0.6); // con música, la lluvia late
    const dt = Math.min(0.1, (t - prev) / 1000); prev = t;
    impulso *= 0.94;
    ctx.clearRect(0, 0, w, h);
    const filas = h / cel + 2;
    cols.forEach((c, x) => {
      if (!c.viva) { if (Math.random() < 0.004) Object.assign(c, nueva(false), { viva: true }); return; }
      c.y += c.v * dt * (1 + impulso * 3);
      if (Math.random() < 0.05) c.s[Math.floor(Math.random() * c.s.length)] = Math.floor(Math.random() * n);
      const cab = Math.floor(c.y);
      for (let k = 0; k < c.largo; k++) {
        const fila = cab - k;
        if (fila < 0 || fila > filas) continue;
        const gi = c.s[(fila + 400) % c.s.length];
        ctx.globalAlpha = k === 0 ? 0.95 : (1 - k / c.largo) ** 1.7 * (0.55 + impulso * 0.45);
        ctx.drawImage(atlas, gi * cel * dpr, (k === 0 ? cel : 0) * dpr, cel * dpr, cel * dpr, x * cel, fila * cel, cel, cel);
      }
      if (cab - c.largo > filas) Object.assign(c, nueva(false));
    });
    ctx.globalAlpha = 1;
  };
  return { pintar, impulso: () => { impulso = 1; } };
}

/* ---------- Frase que se compone letra a letra ---------- */
function componer(el, texto) {
  let i = 0;
  el.innerHTML = texto.split(' ').map((pal) => `<span class="hx-w">${[...pal].map((ch) => {
    const d = (i++) * 18;
    return `<span class="hx-c" style="--d:${d}ms" data-g="${KANA[Math.floor(Math.random() * KANA.length)]}">${ch}</span>`;
  }).join('')}</span>`).join(' ');
}

export function initHero(root) {
  const hero = $('.hx', root);
  if (!hero) return () => {};
  const off = [];
  const slides = $$('.hx__slide', hero);
  const frase = $('[data-hx-frase]', hero), autor = $('[data-hx-autor]', hero);
  const barras = $$('.hx__barra', hero);
  const num = $('[data-hx-n]', hero);
  const barrasEl = $('.hx__barras', hero);
  let i = 0, t0 = performance.now(), visible = true, pausa = false, prog = 0;

  // carga perezosa: la siguiente imagen se pide antes de que le toque
  let gl = null;
  const cuadroDe = (k) => { const im = $('img', slides[k]), [x, y] = (slides[k].style.getPropertyValue('--pos') || '50% 40%').split(' ').map(parseFloat); return { url: im.currentSrc || im.dataset.src || im.src, foco: [x / 100, 1 - y / 100], zoom: 1.05 }; };
  const preparar = (k) => { const img = $('img', slides[k]); if (img && img.dataset.src) { img.src = img.dataset.src; img.removeAttribute('data-src'); } };
  preparar(1);

  const mostrar = (k, manual) => {
    if (k === i && !manual) return;
    slides[i].classList.remove('is-on');
    slides[i].classList.add('is-sale');
    const viejo = slides[i];
    setTimeout(() => viejo.classList.remove('is-sale'), 1800);
    i = k; preparar(k); preparar((k + 1) % slides.length);
    slides[k].classList.add('is-on');
    gl?.mostrar(cuadroDe(k), 1700); gl?.bajar(cuadroDe((k + 1) % slides.length).url).catch(() => {});
    const s = slides[k].dataset;
    frase.classList.add('is-sale');
    autor.classList.add('is-sale');
    setTimeout(() => {
      componer(frase, s.frase);
      autor.textContent = `— ${s.autor}`;
      frase.classList.remove('is-sale'); autor.classList.remove('is-sale');
    }, reduced ? 0 : 420);
    barras.forEach((b, j) => { b.classList.toggle('is-on', j === k); b.classList.toggle('is-vista', j < k); b.setAttribute('aria-selected', String(j === k)); });
    if (num) num.textContent = String(k + 1).padStart(2, '0');
    t0 = performance.now();
    rain?.impulso();
  };
  componer(frase, slides[0].dataset.frase);
  // tras la intro, la primera frase se vuelve a descifrar a la vista
  if (document.documentElement.classList.contains('con-intro')) addEventListener('jx:intro', () => { componer(frase, slides[i].dataset.frase); t0 = performance.now(); }, { once: true });
  barras.forEach((b, j) => b.addEventListener('click', () => mostrar(j, true)));

  const cv = $('.hx__matrix', hero);
  const rain = !reduced && cv ? lluvia(cv) : null;

  /* escenas en relieve y con escarcha (WebGL) */
  const lienzo = $('.hx__gl', hero), html = document.documentElement, abajo = () => { gl = null; hero.classList.remove('is-gl'); };
  const montar = () => import('./hero3d.js').then(async (m) => {
    if (!hero.isConnected) return;
    const g = m.crearHero(lienzo, { movil: !finePointer, fiesta: html.classList.contains('fiesta') }); const k = i; await g.mostrar(cuadroDe(k), 0); gl = g; if (i !== k) g.mostrar(cuadroDe(i), 900); hero.classList.add('is-gl');
  }).catch(abajo);
  if (!reduced && lienzo) { if (html.classList.contains('con-intro')) addEventListener('jx:intro', montar, { once: true }); else montar(); }
  hero.addEventListener('pointermove', (e) => { if (gl) { const r = hero.getBoundingClientRect(); gl.mirar(e.clientX - r.left, e.clientY - r.top); } }, { passive: true });
  off.push(() => { gl?.tirar(); gl = null; });
  let prevGl = 0;

  const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; });
  io.observe(hero); off.push(() => io.disconnect());
  const vis = () => { if (document.visibilityState === 'visible') t0 = performance.now() - prog * DURA; };
  document.addEventListener('visibilitychange', vis); off.push(() => document.removeEventListener('visibilitychange', vis));
  const rev = $('.rev', hero); // con el cursor sobre el tambor, la escena espera
  if (rev) {
    rev.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pausa = true; });
    rev.addEventListener('pointerleave', () => { pausa = false; });
  }

  off.push(onFrame((t, s) => {
    if (!visible) { t0 = t - prog * DURA; return; }
    rain?.pintar(t, s.beat);
    if (gl && t - prevGl > 24) { const dt = Math.min(0.05, (t - prevGl) / 1000); prevGl = t; if (gl.perdido()) abajo(); else gl.pintar(dt); }
    if (pausa) { t0 = t - prog * DURA; return; }
    prog = Math.min(1, (t - t0) / DURA);
    barrasEl.style.setProperty('--p', prog.toFixed(4));
    if (prog >= 1) mostrar((i + 1) % slides.length);
  }));
  return () => off.forEach((f) => f());
}
