// INTRO de JinfaX: una vez por sesión. Mientras se carga la página de verdad (fuentes, imágenes,
// evento load), las letras JINFAX se descifran, el anillo marca el porcentaje real y cae código.
// Al tocar «Entrar» suena un golpe cinematográfico sintetizado (sin archivos) y arranca la música
// de la isla; dos puertas se abren y aparece el sitio.
const html = document.documentElement;
const intro = document.getElementById('intro');
const KANA = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎ0123456789';

if (!intro || !html.classList.contains('con-intro')) {
  intro?.remove();
} else {
  intro.classList.add('intro--js'); // apaga el seguro CSS que la oculta si el JS fallara
  const $ = (s) => intro.querySelector(s);
  const pctEl = $('[data-intro-pct]'), barra = $('[data-intro-barra]'), msg = $('[data-intro-msg]'), arco = $('[data-intro-arco]');
  const letras = [...intro.querySelectorAll('[data-l]')];
  const LARGO = 2 * Math.PI * 72;
  arco.style.strokeDasharray = `${LARGO}`;
  arco.style.strokeDashoffset = `${LARGO}`;
  const MENSAJES = [[0, 'afinando la frecuencia'], [30, 'cargando el tambor'], [55, 'revelando la tinta'], [80, 'encendiendo el escenario'], [100, 'listo']];

  /* ---------- progreso real ---------- */
  const tareas = [];
  const esperar = (p) => { tareas.push(false); const k = tareas.length - 1; Promise.resolve(p).catch(() => {}).finally(() => { tareas[k] = true; }); };
  esperar(document.fonts?.ready);
  esperar(new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true }))));
  const imgs = () => [...document.querySelectorAll('#app img')].filter((im) => im.getAttribute('src') && im.loading !== 'lazy').slice(0, 12);
  const armarImgs = () => imgs().forEach((im) => esperar(im.complete ? null : new Promise((r) => { im.addEventListener('load', r, { once: true }); im.addEventListener('error', r, { once: true }); })));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', armarImgs, { once: true }); else armarImgs();
  setTimeout(() => tareas.fill(true), 9000); // nunca más de 9 s esperando

  /* ---------- letras que se descifran ---------- */
  const t0 = performance.now();
  letras.forEach((l, i) => { l.dataset.fija = ''; l.dataset.desde = String(250 + i * 170); });

  /* ---------- lluvia de código ---------- */
  const cv = $('.intro__lluvia'), ctx = cv.getContext('2d');
  const dpr = Math.min(devicePixelRatio || 1, 1.5), cel = 16;
  let w = 0, h = 0, cols = [];
  const medir = () => {
    w = innerWidth; h = innerHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Array.from({ length: Math.ceil(w / cel) }, () => ({ y: Math.random() * -40, v: 8 + Math.random() * 14 }));
    ctx.font = `13px "IBM Plex Mono", ui-monospace, monospace`; ctx.textAlign = 'center';
  };
  medir(); addEventListener('resize', medir);

  let mostrado = 0, listo = false, prev = 0, vivo = true, salida = false;
  const frame = (t) => {
    if (!vivo) return;
    requestAnimationFrame(frame);
    const real = tareas.length ? tareas.filter(Boolean).length / tareas.length : 1;
    const minimo = Math.min(1, (t - t0) / 2600); // la animación dura al menos 2,6 s
    const meta = Math.min(real, minimo) * 100;
    mostrado += (meta - mostrado) * 0.08;
    if (meta >= 100 && mostrado > 99.4) mostrado = 100;
    const p = Math.floor(mostrado);
    pctEl.textContent = String(p).padStart(3, '0');
    barra.style.transform = `scaleX(${mostrado / 100})`;
    arco.style.strokeDashoffset = `${LARGO * (1 - mostrado / 100)}`;
    for (let i = MENSAJES.length - 1; i >= 0; i--) if (p >= MENSAJES[i][0]) { if (msg.textContent !== MENSAJES[i][1]) msg.textContent = MENSAJES[i][1]; break; }
    letras.forEach((l) => {
      if (l.dataset.fija) return;
      const e = t - t0 - +l.dataset.desde;
      if (e < 0) return;
      if (e > 700) { l.textContent = l.dataset.l; l.dataset.fija = '1'; l.classList.add('is-fija'); }
      else if (Math.random() < 0.5) { l.textContent = KANA[Math.floor(Math.random() * KANA.length)]; l.classList.add('is-on'); }
    });
    if (p >= 100 && !listo) { listo = true; intro.classList.add('is-listo'); }
    // lluvia a ~30 fps
    if (t - prev > 33) {
      const dt = Math.min(0.1, (t - prev) / 1000); prev = t;
      ctx.fillStyle = 'rgba(5,6,7,.18)'; ctx.fillRect(0, 0, w, h);
      cols.forEach((c, x) => {
        c.y += c.v * dt * (salida ? 4 : 1);
        const ch = KANA[Math.floor(Math.random() * KANA.length)];
        ctx.fillStyle = Math.random() < 0.08 ? '#E6F4EA' : 'rgba(111,174,140,.75)';
        ctx.fillText(ch, x * cel + cel / 2, c.y * cel);
        if (c.y * cel > h && Math.random() < 0.04) c.y = Math.random() * -10;
      });
    }
  };
  requestAnimationFrame(frame);

  /* ---------- sonido de entrada (sintetizado) ---------- */
  const golpe = () => {
    try {
      const a = new (window.AudioContext || window.webkitAudioContext)();
      const t = a.currentTime + 0.02;
      const master = a.createGain(); master.gain.value = 0.9; master.connect(a.destination);
      // whoosh: ruido filtrado que sube
      const n = a.createBuffer(1, a.sampleRate * 1.2, a.sampleRate), d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const ruido = a.createBufferSource(); ruido.buffer = n;
      const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2;
      bp.frequency.setValueAtTime(300, t); bp.frequency.exponentialRampToValueAtTime(4200, t + 0.55);
      const gw = a.createGain(); gw.gain.setValueAtTime(0.0001, t); gw.gain.exponentialRampToValueAtTime(0.35, t + 0.45); gw.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      ruido.connect(bp); bp.connect(gw); gw.connect(master); ruido.start(t); ruido.stop(t + 0.8);
      // impacto grave
      const sub = a.createOscillator(); sub.type = 'sine';
      sub.frequency.setValueAtTime(110, t + 0.55); sub.frequency.exponentialRampToValueAtTime(32, t + 1.8);
      const gs = a.createGain(); gs.gain.setValueAtTime(0.0001, t + 0.55); gs.gain.exponentialRampToValueAtTime(0.9, t + 0.58); gs.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
      sub.connect(gs); gs.connect(master); sub.start(t + 0.55); sub.stop(t + 2.3);
      // brillo: arpegio cristalino
      [880, 1318.5, 1760, 2637].forEach((f, i) => {
        const o = a.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
        const g = a.createGain(); const ti = t + 0.6 + i * 0.07;
        g.gain.setValueAtTime(0.0001, ti); g.gain.exponentialRampToValueAtTime(0.07, ti + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, ti + 1.4);
        o.connect(g); g.connect(master); o.start(ti); o.stop(ti + 1.5);
      });
      setTimeout(() => a.close(), 3000);
    } catch { /* sin audio */ }
  };

  /* ---------- salida ---------- */
  const entrar = (conSonido) => {
    if (salida) return; salida = true;
    try { sessionStorage.setItem('jx-intro', '1'); } catch { /* modo privado */ }
    if (conSonido) {
      golpe();
      // la música de la isla arranca dentro del mismo toque (el navegador lo permite)
      dispatchEvent(new CustomEvent('jx:musica'));
    }
    try { navigator.vibrate?.([20, 40, 60]); } catch { /* sin vibración */ }
    intro.classList.add('is-saliendo');
    setTimeout(() => {
      html.classList.remove('con-intro');
      dispatchEvent(new CustomEvent('jx:intro'));
    }, 700);
    setTimeout(() => { vivo = false; intro.remove(); removeEventListener('resize', medir); }, 1700);
  };
  $('[data-intro-entrar]').addEventListener('click', () => entrar(true));
  $('[data-intro-silencio]').addEventListener('click', () => entrar(false));
  addEventListener('keydown', function tecla(e) {
    if (!listo || salida) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); removeEventListener('keydown', tecla); entrar(true); }
    if (e.key === 'Escape') { removeEventListener('keydown', tecla); entrar(false); }
  });
}
