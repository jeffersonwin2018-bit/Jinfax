// Revólver de las redes. Reglas simples:
// · «Abrir tambor» (o tocar el tambor) lo saca de frente; tocar una bala la carga y cierra el arma.
// · «Disparar» (o tocar el gatillo) lanza la red cargada contra la pantalla y la abre.
// · Los iconos de abajo disparan directo. Nada se mueve bajo el cursor: solo gira cuando tú tocas.
import { $, $$, reduced, finePointer, buzz } from './util.js';
import { onFrame } from './loop.js';
import { origen } from './redes.js';
import { sonar } from './sonido.js';

const NS = 'http://www.w3.org/2000/svg';

function grietas(svg) { // cristal roto: rayos quebrados y anillos, distintos en cada tiro
  const w = innerWidth, h = innerHeight, cx = w / 2, cy = h / 2, R = Math.hypot(w, h) / 2, n = 15;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const rayos = Array.from({ length: n }, (_, i) => {
    let a = (i / n) * Math.PI * 2 + Math.random() * 0.25; const pts = [];
    for (let r = 26; r < R; r += 40 + Math.random() * 70) { a += (Math.random() - 0.5) * 0.16; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return pts;
  });
  let d = rayos.map((p) => `M${p.map((q) => q.map((v) => v.toFixed(0)).join(' ')).join('L')}`).join('');
  for (let k = 0; k < 5; k++) for (let i = 0; i < n; i++) if (Math.random() < 0.72) { const a = rayos[i][k], b = rayos[(i + 1) % n][k]; if (a && b) d += `M${a[0].toFixed(0)} ${a[1].toFixed(0)}L${b[0].toFixed(0)} ${b[1].toFixed(0)}`; }
  const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); svg.append(p);
}

export function bindRevolver(root = document) {
  const el = $('[data-rev]', root);
  if (!el || el.dataset.on) return;
  el.dataset.on = '1';
  const cil = $('[data-rev-cil]', el), tam = $('[data-rev-tambor]', el), gun = $('[data-rev-gun]', el), chips = $$('[data-chip]', el), balas = $$('[data-bala]', el);
  const txtAbrir = $('[data-rev-abrir-txt]', el), icono = $('[data-rev-icono]', el);
  const datos = chips.map((a) => {
    const [nombre, user] = a.getAttribute('aria-label').replace('Disparar ', '').split(', ');
    return { url: a.href, nombre, user, c: a.style.getPropertyValue('--c').trim(), icono: $('use', a).getAttribute('href') };
  });
  const relojes = new Set();
  const luego = (fn, ms) => { const id = setTimeout(() => { relojes.delete(id); fn(); }, ms); relojes.add(id); };
  const pulso = (c, ms) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); luego(() => el.classList.remove(c), ms); };

  let activa = 0, ang = 0, anim = null, abierto = false, ocupado = false, visible = true;
  let gl = null; // el arma en 3D (revolver3d.js); si el equipo no puede, queda el grabado en SVG
  const girarA = (a) => { ang = a; gl?.angulo(a); cil.style.transform = `rotate(${a.toFixed(2)}deg)`; cil.style.setProperty('--contra', `${(-a).toFixed(2)}deg`); };
  const cargar = (k, vueltas = 0, ms = 420) => {
    activa = k; const d = datos[k];
    el.style.setProperty('--c', d.c); gl?.color(d.c);
    $('[data-rev-nombre]', el).textContent = d.nombre; $('[data-rev-user]', el).textContent = d.user;
    icono.setAttribute('href', d.icono);
    chips.forEach((c, i) => c.classList.toggle('is-activa', i === k)); balas.forEach((b, i) => b.classList.toggle('is-activa', i === k));
    let dest = -k * 60; while (dest > ang + 180) dest -= 360; while (dest < ang - 180) dest += 360;
    dest -= vueltas * 360;
    if (reduced) girarA(dest); else anim = { de: ang, a: dest, t0: performance.now(), ms };
    if (!vueltas) pulso('is-paso', 340);
  };
  const abrir = (si) => {
    if (abierto === si) return;
    abierto = si; gl?.abrir(si); el.classList.toggle('is-abierto', si); tam.setAttribute('aria-hidden', String(!si));
    txtAbrir.textContent = si ? 'Cerrar tambor' : 'Abrir tambor';
    $('.rev__acc [data-rev-abrir]', el).setAttribute('aria-expanded', String(si));
    sonar(si ? 'abrir' : 'clic'); buzz(si ? [8, 40, 12] : 14);
  };

  /* ---------- Disparo ---------- */
  const disparar = (k) => {
    if (ocupado) return; ocupado = true;
    if (k !== activa) cargar(k, 0, 200);
    const previa = abierto ? (gl ? 420 : 260) : 0; if (abierto) abrir(false);
    const d = datos[k];
    // la pestaña se pide a menos de 1 s del toque: así el navegador no la bloquea
    if (reduced) { open(d.url, '_blank', 'noopener'); ocupado = false; return; }
    const capa = document.createElement('div');
    const [r, g, b] = d.c.split(',').map(Number);
    capa.className = `tiro${(r * 299 + g * 587 + b * 114) / 1000 > 140 ? ' es-claro' : ''}`; capa.style.setProperty('--c', d.c);
    capa.innerHTML = `<i class="tiro__color"></i><svg class="tiro__vidrio" aria-hidden="true"></svg><span class="tiro__bala"><svg aria-hidden="true"><use href="${d.icono}"/></svg></span>
      <div class="tiro__txt"><svg aria-hidden="true"><use href="${d.icono}"/></svg><strong>${d.nombre}</strong><a class="tiro__ir" href="${d.url}" target="_blank" rel="noopener">Abrir ${d.user === d.nombre ? d.nombre : d.user}</a><button class="tiro__cerrar" type="button">Volver a JinfaX</button></div>`;
    grietas($('.tiro__vidrio', capa));
    const cerrar = () => { capa.classList.add('is-fuera'); ocupado = false; setTimeout(() => capa.remove(), 360); removeEventListener('keydown', esc); };
    const esc = (e) => { if (e.key === 'Escape') cerrar(); };
    $('.tiro__cerrar', capa).addEventListener('click', cerrar);
    $('.tiro__ir', capa).addEventListener('click', () => setTimeout(cerrar, 300));
    addEventListener('keydown', esc);

    setTimeout(() => { el.classList.add('is-amartillado'); gl?.amartillar(true); }, previa);
    setTimeout(() => {
      el.classList.remove('is-amartillado'); pulso('is-fuego', 640); pulso('is-humo', 2800); gl?.disparar();
      sonar('disparo'); buzz([30, 30, 60]); dispatchEvent(new CustomEvent('jx:disparo'));
      const q = gun.getBoundingClientRect(), b3 = gl?.boca(), x = b3 ? b3.x : q.right - q.width * 0.08, y = b3 ? b3.y : q.top + q.height * 0.237, cx = innerWidth / 2, cy = innerHeight / 2;
      document.body.append(capa);
      $('.tiro__bala', capa).animate([
        { transform: `translate(${x}px, ${y}px) scale(.16) rotate(0)` },
        { transform: `translate(${x + q.width * 0.1}px, ${y - 12}px) scale(.4) rotate(220deg)`, offset: 0.35 },
        { transform: `translate(${cx}px, ${cy}px) scale(3.4) rotate(720deg)` },
      ], { duration: 380, easing: 'cubic-bezier(.5, 0, .9, .5)', fill: 'forwards' });
    }, previa + 170);
    setTimeout(() => { capa.classList.add('is-golpe'); buzz(40); }, previa + 540);
    setTimeout(() => {
      let w = null; try { w = open(d.url, '_blank'); if (w) w.opener = null; } catch { /* bloqueada */ }
      if (w) setTimeout(cerrar, 1100); // si el navegador la bloqueó, queda el botón «Abrir»
    }, Math.min(960, previa + 780));
  };

  /* ---------- Interacción ---------- */
  $$('[data-rev-abrir]', el).forEach((b) => b.addEventListener('click', () => { if (!ocupado) abrir(!abierto); }));
  $$('[data-rev-disparar]', el).forEach((b) => b.addEventListener('click', () => disparar(activa)));
  balas.forEach((b, k) => b.addEventListener('click', () => { if (ocupado) return; cargar(k); sonar('clic'); buzz(10); luego(() => abrir(false), gl ? 760 : 520); }));
  chips.forEach((a, k) => a.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || reduced) return; // clic especial: enlace normal
    e.preventDefault(); disparar(k);
  }));
  $('[data-rev-azar]', el).addEventListener('click', () => { // a la suerte: gira y se detiene en una red
    if (ocupado) return;
    let k; do k = Math.floor(Math.random() * datos.length); while (k === activa || k === de);
    abrir(true); sonar('girar'); buzz([6, 30, 6, 30, 6, 50, 6, 80, 14]);
    cargar(k, 4, 1900); luego(() => abrir(false), 2350);
  });
  document.addEventListener('keydown', function esc(e) { if (!el.isConnected) document.removeEventListener('keydown', esc); else if (e.key === 'Escape') abrir(false); });

  const de = datos.findIndex((d) => d.icono === `#i-${origen()}`); // la red de la que viene la visita
  if (de >= 0) { chips[de].classList.add('is-origen'); chips[de].title = 'Vienes de aquí'; }
  girarA(0); cargar(de === 0 ? 1 : 0);

  const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; }); io.observe(el);
  /* ---------- Arma en 3D: se descarga cuando ya pasó la entrada ---------- */
  const cv = $('[data-rev-gl]', el), cuna = $('.rev__escena', el), html = document.documentElement;
  const quitar3d = () => { gl = null; el.classList.remove('is-gl'); balas.forEach((b) => b.removeAttribute('style')); datos.forEach((d, k) => { balas[k].style.cssText = estilos[k]; }); };
  const estilos = balas.map((b) => b.style.cssText);
  const montar3d = () => import('./revolver3d.js').then((m) => {
    if (!el.isConnected) return; el.classList.add('is-gl');
    gl = m.crearRevolver(cv, { datos, movil: !finePointer, fiesta: html.classList.contains('fiesta') }); gl.color(datos[activa].c); gl.angulo(ang); gl.abrir(abierto);
  }).catch(() => { el.classList.remove('is-gl'); });
  if (!reduced) { if (html.classList.contains('con-intro')) addEventListener('jx:intro', montar3d, { once: true }); else montar3d(); }
  if (finePointer) addEventListener('pointermove', function seguir(e) { if (!el.isConnected) { removeEventListener('pointermove', seguir); return; } if (gl && visible) { const q = cuna.getBoundingClientRect(); gl.mirar(Math.max(-1, Math.min(1, (e.clientX - q.left - q.width / 2) / (innerWidth * 0.5))), Math.max(-1, Math.min(1, (e.clientY - q.top - q.height / 2) / (innerHeight * 0.5)))); } }, { passive: true });
  let prev3 = 0;

  let mx = 0; if (finePointer) el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); mx = ((e.clientY - r.top) / r.height - 0.5) * -7; });
  el.addEventListener('pointerleave', () => { mx = 0; });
  let gz = 0, latido = 0;
  const fin = onFrame((t, st) => {
    if (!el.isConnected) { fin(); gl?.tirar(); gl = null; io.disconnect(); relojes.forEach(clearTimeout); return; }
    if (anim) { const p = Math.min(1, (t - anim.t0) / anim.ms); girarA(anim.de + (anim.a - anim.de) * (1 - (1 - p) ** 3)); if (p >= 1) anim = null; }
    if (!visible || reduced) return;
    if (gl) {
      const dt = (t - prev3) / 1000; if (dt < (gl.quieto && !anim ? 0.03 : 0.012)) return; prev3 = t;
      if (gl.perdido()) { quitar3d(); return; }
      gl.pintar(Math.min(0.05, dt), t / 1000);
      if (abierto || !gl.quieto) gl.puntos().forEach(([u, v], k) => { balas[k].style.left = `${(u * 128 - 14).toFixed(2)}%`; balas[k].style.top = `${(v * 144 - 22).toFixed(2)}%`; });
      return;
    }
    gz += (mx + Math.sin(t / 1300) * 1.5 - gz) * 0.08; // flota y apunta con el cursor
    gun.style.setProperty('--gz', `${gz.toFixed(2)}deg`);
    if (Math.abs(st.beat - latido) > 0.02) { latido = st.beat; el.style.setProperty('--beat', latido.toFixed(2)); }
  });
}
