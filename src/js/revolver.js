// Revólver de las redes. Las redes solo salen del tambor:
// · «Abrir tambor»: se gira con el dedo, se toca una bala y «Disparar» abre esa red.
// · «Jugar a la ruleta»: contra Claude o Codex. Caen cinco balas, queda una sin rostro y se turnan el gatillo.
//   A quien le toca, cae, y su bala muestra qué red era. Seguirla es opcional.
// El arma en 3D vive en revolver3d.js; sin WebGL queda el grabado en SVG con las mismas reglas.
import { $, $$, reduced, finePointer, buzz } from './util.js';
import { onFrame } from './loop.js';
import { sonar } from './sonido.js';
import { crearNiebla } from './niebla.js';

const NS = 'http://www.w3.org/2000/svg';
const NOMBRE = { claude: 'Claude', codex: 'Codex' };
const elige = (l) => l[Math.floor(Math.random() * l.length)];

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
  const html = document.documentElement, cil = $('[data-rev-cil]', el), tam = $('[data-rev-tambor]', el), gun = $('[data-rev-gun]', el), balas = $$('[data-bala]', el), icono = $('[data-rev-icono]', el);
  const msg = $('[data-rr-msg]', el), sub = $('[data-rr-sub]', el), acc = $('[data-rr-acc]', el), carta = $('[data-rr-carta]', el);
  const rivales = Object.fromEntries($$('[data-rival]', el).map((b) => [b.dataset.rival, { el: b, cuerpo: $('.rr__cuerpo', b), globo: $('.masc__globo', b), t: 0 }]));
  const datos = balas.map((b) => ({ url: b.dataset.url, nombre: b.dataset.nombre, user: b.dataset.user, icono: b.dataset.icono, c: b.style.getPropertyValue('--c').trim() }));
  const relojes = new Set();
  const luego = (fn, ms) => { const id = setTimeout(() => { relojes.delete(id); if (el.isConnected) fn(); }, ms); relojes.add(id); return id; };
  const pausa = (ms) => new Promise((r) => { luego(r, reduced ? Math.min(ms, 350) : ms); });
  const pulso = (c, ms) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); luego(() => el.classList.remove(c), ms); };

  let fase = 'libre', activa = -1, abierto = false, ocupado = false, visible = false, partida = 0;
  let gl = null; // el arma en 3D; si el equipo no puede, queda el grabado

  /* ---------- Tambor con inercia: gira libre, se frena y encaja en una recámara ---------- */
  let ang = 0, w = 0, dest = 0, libre = false, muesca = 0, ultTic = 0;
  const girarA = (a) => {
    ang = a; gl?.angulo(a); cil.style.transform = `rotate(${a.toFixed(2)}deg)`; cil.style.setProperty('--contra', `${(-a).toFixed(2)}deg`);
    const m = Math.round(a / 60); if (m !== muesca) { muesca = m; const t = performance.now(); if (t - ultTic > 42 && visible) { ultTic = t; sonar('tic'); buzz(5); } }
  };
  const encajar = (k) => { libre = false; let d = -k * 60; while (d > ang + 180) d -= 360; while (d < ang - 180) d += 360; dest = d; if (reduced) girarA(d); };
  const impulsar = (v) => { if (reduced) return; w = v; libre = true; };
  const rodar = (dt) => {
    if (libre) { w *= Math.exp(-dt * 1.15); girarA(ang + w * dt); if (Math.abs(w) < 170) { libre = false; dest = Math.round((ang + w * 0.14) / 60) * 60; } return true; }
    const f = dest - ang; if (Math.abs(f) < 0.05 && Math.abs(w) < 1) { if (f) { w = 0; girarA(dest); } return false; }
    w += (f * 150 - w * 13) * dt; girarA(ang + w * dt); return true;
  };

  /* ---------- Panel: un mensaje y, como mucho, tres botones ---------- */
  const panel = (titulo, texto, botones = []) => {
    msg.textContent = titulo; sub.textContent = texto; acc.replaceChildren(...botones.map(([txt, fn, clase = '']) => { const b = document.createElement('button'); b.type = 'button'; b.className = `rev__btn ${clase}`; b.textContent = txt; b.addEventListener('click', fn); return b; }));
  };
  const aFase = (f) => { fase = f; el.dataset.fase = f; };
  const teñir = (c) => { el.style.setProperty('--c', c); gl?.color(c); };
  const ORO = '233, 176, 92';

  const libreYa = () => { // el punto de partida
    partida++; aFase('libre'); delete el.dataset.contra; html.classList.remove('en-ruleta-juego'); gl?.apuntar('libre'); carta.hidden = true; ocupado = false;
    Object.values(rivales).forEach(revivir);
    if (activa >= 0) { teñir(datos[activa].c); panel(datos[activa].nombre, datos[activa].user, [['Disparar', () => disparar(activa), 'rev__btn--fuego'], ['Abrir tambor', () => abrir(true)], ['Ruleta rusa', aElegir]]); } else if (abierto) { teñir(ORO); panel('Elige una bala.', 'Gira el tambor con el dedo y toca la red que quieras.', [['Cerrar tambor', () => abrir(false)], ['Ruleta rusa', aElegir]]); } else { teñir(ORO); panel('Abre el tambor.', 'Cada bala es una de mis redes. O juégatela.', [['Abrir tambor', () => abrir(true), 'rev__btn--fuego'], ['Jugar a la ruleta rusa', aElegir]]); }
  };
  const mover = (si) => { if (abierto === si) return; abierto = si; gl?.abrir(si); el.classList.toggle('is-abierto', si); tam.setAttribute('aria-hidden', String(!si)); sonar(si ? 'abrir' : 'clic'); buzz(si ? [8, 40, 12] : 14); };
  const abrir = (si) => { if (ocupado || (fase !== 'libre' && fase !== 'elige')) return; if (si) { activa = -1; balas.forEach((b) => b.classList.remove('is-activa')); } mover(si); libreYa(); };
  const cargar = (k) => { activa = k; icono.setAttribute('href', datos[k].icono); balas.forEach((b, i) => b.classList.toggle('is-activa', i === k)); encajar(k); };

  /* ---------- Gesto común del arma ---------- */
  const fogonazo = () => { el.classList.remove('is-amartillado'); pulso('is-fuego', 640); pulso('is-humo', 2800); gl?.disparar(); sonar('disparo'); buzz([30, 30, 60]); };
  const amartillar = () => { el.classList.add('is-amartillado'); gl?.amartillar(true); sonar('clic'); };
  const enSeco = () => { el.classList.remove('is-amartillado'); gl?.amartillar(false); sonar('vacio'); buzz(18); encajarSiguiente(); };
  const encajarSiguiente = () => { dest = Math.round(ang / 60) * 60 - 60; libre = false; };

  const vidrio = (d, dentro) => { // la pantalla se rompe con el color de la red
    const capa = document.createElement('div'), [r, g, b] = d.c.split(',').map(Number);
    capa.className = `tiro${(r * 299 + g * 587 + b * 114) / 1000 > 140 ? ' es-claro' : ''}`; capa.style.setProperty('--c', d.c);
    capa.innerHTML = `<i class="tiro__color"></i><svg class="tiro__vidrio" aria-hidden="true"></svg><span class="tiro__bala"><svg aria-hidden="true"><use href="${d.icono}"/></svg></span>${dentro}`;
    grietas($('.tiro__vidrio', capa)); return capa;
  };
  const volar = (capa) => { // de la boca del cañón a la cara
    const q = gun.getBoundingClientRect(), b3 = gl?.boca(), x = b3 ? b3.x : q.right - q.width * 0.08, y = b3 ? b3.y : q.top + q.height * 0.237, cx = innerWidth / 2, cy = innerHeight / 2;
    document.body.append(capa);
    $('.tiro__bala', capa).animate([{ transform: `translate(${x}px, ${y}px) scale(.16) rotate(0)` }, { transform: `translate(${x + (cx - x) * 0.2}px, ${y - 12}px) scale(.4) rotate(220deg)`, offset: 0.35 }, { transform: `translate(${cx}px, ${cy}px) scale(3.4) rotate(720deg)` }], { duration: 380, easing: 'cubic-bezier(.5, 0, .9, .5)', fill: 'forwards' });
  };

  /* ---------- Modo libre: disparar la red elegida ---------- */
  const disparar = (k) => {
    if (ocupado || fase !== 'libre') return; if (k < 0) { abrir(true); return; } ocupado = true;
    const previa = abierto ? (gl ? 420 : 260) : 0; mover(false); const d = datos[k];
    if (reduced) { open(d.url, '_blank', 'noopener'); ocupado = false; return; }
    const capa = vidrio(d, `<div class="tiro__txt"><svg aria-hidden="true"><use href="${d.icono}"/></svg><strong>${d.nombre}</strong><a class="tiro__ir" href="${d.url}" target="_blank" rel="noopener">Abrir ${d.user === d.nombre ? d.nombre : d.user}</a><button class="tiro__cerrar" type="button">Volver a JinfaX</button></div>`);
    const cerrar = () => { capa.classList.add('is-fuera'); ocupado = false; setTimeout(() => capa.remove(), 360); removeEventListener('keydown', esc); };
    const esc = (e) => { if (e.key === 'Escape') cerrar(); };
    $('.tiro__cerrar', capa).addEventListener('click', cerrar); $('.tiro__ir', capa).addEventListener('click', () => setTimeout(cerrar, 300)); addEventListener('keydown', esc);
    setTimeout(amartillar, previa);
    setTimeout(() => { fogonazo(); dispatchEvent(new CustomEvent('jx:disparo')); volar(capa); }, previa + 170);
    setTimeout(() => { capa.classList.add('is-golpe'); buzz(40); }, previa + 540);
    setTimeout(() => { // la pestaña se pide a menos de 1 s del toque: así el navegador no la bloquea
      let v = null; try { v = open(d.url, '_blank'); if (v) v.opener = null; } catch { /* bloqueada */ }
      if (v) setTimeout(cerrar, 1100); // si la bloqueó, queda el botón «Abrir»
    }, Math.min(960, previa + 780));
  };

  /* ---------- Rivales de caricatura ---------- */
  const hablar = (r, txt, ms = 2200) => { r.globo.textContent = txt; r.globo.classList.add('is-on'); clearTimeout(r.t); r.t = setTimeout(() => r.globo.classList.remove('is-on'), ms); };
  const gesto = (r, c, ms) => { r.el.classList.remove('is-salta', 'is-baila', 'is-tiembla'); void r.el.offsetWidth; r.el.classList.add(c); if (ms) luego(() => r.el.classList.remove(c), ms); };
  function revivir(r) { const alma = $('.rr__alma', r.el); if (alma) { alma.remove(); gesto(r, 'is-salta', 720); hablar(r, '¡Estoy vivo!', 1500); } r.cuerpo.getAnimations().forEach((a) => a.cancel()); r.el.classList.remove('is-ko', 'is-tiembla', 'is-corre'); }
  const caer = (r) => { // sale volando, rebota y su fantasma sube con aureola
    r.el.classList.remove('is-tiembla'); r.el.classList.add('is-ko');
    r.cuerpo.animate([{ transform: 'none' }, { transform: 'translate(12%, -70%) rotate(80deg)', offset: 0.25, easing: 'ease-out' }, { transform: 'translate(20%, 4%) rotate(180deg) scale(1.1, .86)', offset: 0.55, easing: 'ease-in' }, { transform: 'translate(22%, -16%) rotate(190deg)', offset: 0.75 }, { transform: 'translate(23%, 6%) rotate(180deg) scale(1.04, .94)' }], { duration: reduced ? 1 : 950, fill: 'forwards' });
    luego(() => { const a = document.createElement('span'); a.className = 'rr__alma'; a.innerHTML = '<i class="rr__aureola"></i>'; a.append($('.tit', r.cuerpo).cloneNode(true)); r.el.append(a); }, 900);
  };

  /* ---------- Ruleta rusa ---------- */
  const aElegir = () => { if (ocupado) return; aFase('elige'); if (abierto) mover(false); activa = -1; teñir(ORO); panel('¿Contra quién juegas?', 'Queda una sola bala y nadie sabe de qué red es. Se turnan hasta que suena.', [['Claude', () => jugar('claude'), 'rr__btn--claude'], ['Codex', () => jugar('codex'), 'rr__btn--codex'], ['Volver', libreYa, 'rev__btn--nada']]); Object.values(rivales).forEach((r) => { gesto(r, 'is-salta', 720); }); hablar(rivales[elige(['claude', 'codex'])], elige(['¡Yo, yo!', '¿Te atreves?', 'Elígeme a mí']), 1800); };
  const jugar = async (cual) => {
    if (ocupado) return; ocupado = true; const yo = ++partida, sigue = () => yo === partida && el.isConnected, r = rivales[cual], red = Math.floor(Math.random() * datos.length), fatal = Math.floor(Math.random() * 6);
    Object.values(rivales).forEach(revivir); carta.hidden = true; aFase('carga'); el.dataset.contra = cual; html.classList.add('en-ruleta-juego'); buzz(14);
    r.el.classList.add('is-corre'); luego(() => { r.el.classList.remove('is-corre'); hablar(r, elige(['Que gane el mejor', 'No tengo miedo… creo', 'Hoy es mi día'])); }, 850);
    gl?.apuntar('libre'); panel('Fuera las balas.', 'Cae una, caen cinco…'); mover(true); await pausa(900); if (!sigue()) return;
    gl?.vaciar(red); balas.forEach((b, i) => { b.classList.toggle('is-fuera', i !== red); b.classList.toggle('is-incognita', i === red); }); for (let i = 0; i < 5; i++) luego(() => { sonar('casquillo'); buzz(6); }, 420 + i * 130);
    await pausa(1500); if (!sigue()) return;
    panel('Queda una.', '¿De qué red es? Nadie lo sabe.'); impulsar(-1500 - Math.random() * 500); await pausa(1900); if (!sigue()) return;
    mover(false); await pausa(650); if (!sigue()) return;
    ocupado = false; turno(r, cual, red, fatal, 0, sigue);
  };
  const turno = (r, cual, red, fatal, n, sigue) => {
    const mio = n % 2 === 0, ultima = n === 5; aFase(mio ? 'tu' : 'rival'); gl?.apuntar(mio ? 'tu' : 'rival'); gatillo = null;
    if (mio) {
      const tirar = async () => { gatillo = null; panel('…', ''); await jalar(r, cual, red, fatal, n, sigue); };
      gatillo = tirar; panel('Te toca.', ultima ? 'Última recámara.' : `Recámara ${n + 1} de 6.`, [['Apretar el gatillo', () => gatillo?.(), 'rev__btn--fuego'], ['Me retiro', () => { retirarse(); }, 'rev__btn--nada']]);
      if (n) hablar(r, elige(['Tu turno, valiente', 'Respira hondo', '¿Seguro?']), 1900);
    } else { panel(`Le toca a ${NOMBRE[cual]}.`, ultima ? 'Última recámara. Uy.' : `Recámara ${n + 1} de 6.`); gesto(r, 'is-tiembla'); hablar(r, elige(['Ay, ay, ay…', 'Mami…', 'No mires, no mires', 'Era broma, ¿no?']), 1700); luego(() => { if (sigue()) jalar(r, cual, red, fatal, n, sigue); }, reduced ? 500 : 1500); }
  };
  let gatillo = null;
  const jalar = async (r, cual, red, fatal, n, sigue) => { // martillo, latidos, y clic o bala
    amartillar(); const latidos = Math.min(3, 1 + Math.floor(n / 2)); for (let i = 0; i < latidos; i++) { sonar('latido'); buzz([14, 120, 10]); pulso('is-late', 420); await pausa(520); if (!sigue()) return; }
    if (n !== fatal) {
      enSeco(); const mio = n % 2 === 0; panel('Clic.', mio ? 'Te salvaste.' : `${NOMBRE[cual]} se salvó.`); if (!mio) { r.el.classList.remove('is-tiembla'); gesto(r, 'is-baila', 1000); hablar(r, elige(['¡JAJA! ¡Vivo!', '¡Uf!', 'Lo tenía calculado']), 1300); }
      await pausa(1250); if (sigue()) turno(r, cual, red, fatal, n + 1, sigue); return;
    }
    const d = datos[red], mio = n % 2 === 0; teñir(d.c); fogonazo(); aFase('fin'); panel('¡Pum!', '');
    if (mio) { gesto(r, 'is-baila', 2200); if (!reduced) { const capa = vidrio(d, ''); volar(capa); setTimeout(() => { capa.classList.add('is-golpe'); buzz([60, 40, 80]); }, 370); setTimeout(() => capa.classList.add('is-fuera'), 1500); setTimeout(() => capa.remove(), 1900); } } else caer(r);
    await pausa(mio ? 1350 : 1700); if (!sigue()) return; mostrarCarta(d, mio, cual);
  };
  const recargar = () => { gl?.llenar(); balas.forEach((b) => b.classList.remove('is-fuera', 'is-incognita')); };
  const retirarse = () => { gatillo = null; el.classList.remove('is-amartillado'); gl?.amartillar(false); recargar(); activa = -1; libreYa(); };
  const mostrarCarta = (d, mio, cual) => {
    carta.innerHTML = `<div class="rr__carta-in" style="--c:${d.c}"><span class="rr__sello"><svg aria-hidden="true"><use href="${d.icono}"/></svg></span><h3>${mio ? 'Te tocó a ti.' : `Cayó ${NOMBRE[cual]}.`}</h3><p>La bala era de <b>${d.nombre}</b>. ${mio ? 'Si te animas, me sigues. Si no, revancha.' : `Ganaste. ${NOMBRE[cual]} te deja la puerta abierta, por si quieres entrar.`}</p>
      <a class="rev__btn rev__btn--fuego" href="${d.url}" target="_blank" rel="noopener">Abrir ${d.nombre}</a><div class="rr__acc"><button class="rev__btn" type="button" data-otra>Revancha</button><button class="rev__btn rev__btn--nada" type="button" data-salir>Dejar el juego</button></div></div>`;
    carta.hidden = false; panel('', ''); sonar('brillo'); const otra = $('[data-otra]', carta); otra.focus({ preventScroll: true });
    otra.addEventListener('click', () => { recargar(); ocupado = false; jugar(cual); }); $('[data-salir]', carta).addEventListener('click', retirarse);
  };

  /* ---------- Interacción ---------- */
  $('[data-rev-abrir]', el).addEventListener('click', () => { if (fase === 'libre') abrir(!abierto); });
  $('[data-rev-gatillo]', el).addEventListener('click', () => { if (fase === 'tu') gatillo?.(); else if (fase === 'libre') disparar(activa); });
  Object.keys(rivales).forEach((k) => rivales[k].el.addEventListener('click', () => { if (fase === 'elige') jugar(k); else if (fase === 'libre') { gesto(rivales[k], 'is-salta', 720); hablar(rivales[k], elige(['¿Una partidita?', 'Te gano fácil', '¿Ruleta?'])); aElegir(); } }));
  let gesto0 = null, arrastro = 0;
  const angulo = (e) => { const q = tam.getBoundingClientRect(); return (Math.atan2(e.clientY - q.top - q.height * 0.5, e.clientX - q.left - q.width / 2) * 180) / Math.PI; };
  tam.addEventListener('pointerdown', (e) => { if (fase !== 'libre' || !abierto) return; gesto0 = { x: e.clientX, y: e.clientY, a: angulo(e), t: performance.now(), v: 0, va: false, id: e.pointerId }; });
  tam.addEventListener('pointermove', (e) => {
    if (!gesto0) return; if (!gesto0.va) { if (Math.hypot(e.clientX - gesto0.x, e.clientY - gesto0.y) < 9) return; gesto0.va = true; tam.setPointerCapture(gesto0.id); }
    const a = angulo(e), t = performance.now(); let d = a - gesto0.a; if (d > 180) d -= 360; if (d < -180) d += 360; const dt = Math.max(8, t - gesto0.t) / 1000; gesto0.v = gesto0.v * 0.6 + (d / dt) * 0.4; gesto0.a = a; gesto0.t = t; libre = false; w = 0; girarA(ang + d); dest = ang;
  });
  const suelta = () => { if (!gesto0) return; if (gesto0.va) { arrastro = performance.now(); if (Math.abs(gesto0.v) > 90) impulsar(Math.max(-1800, Math.min(1800, gesto0.v))); else dest = Math.round(ang / 60) * 60; } gesto0 = null; };
  tam.addEventListener('pointerup', suelta); tam.addEventListener('pointercancel', suelta);
  balas.forEach((b, k) => b.addEventListener('click', () => { if (ocupado || fase !== 'libre' || performance.now() - arrastro < 250) return; cargar(k); sonar('clic'); buzz(10); teñir(datos[k].c); luego(() => { if (fase === 'libre' && activa === k) { mover(false); libreYa(); } }, gl ? 620 : 460); }));
  document.addEventListener('keydown', function esc(e) { if (!el.isConnected) document.removeEventListener('keydown', esc); else if (e.key === 'Escape' && fase === 'libre' && abierto) abrir(false); });
  libreYa();

  /* ---------- Humo, 3D y bucle ---------- */
  let humo = null; const encender = () => { if (!humo && !reduced) humo = crearNiebla($('.rr__humo', el), { modo: 1, tinte: [0.92, 0.74, 0.55, 0.3], escala: 0.22 }); };
  const io = new IntersectionObserver((es) => { visible = es.at(-1).isIntersecting; }, { rootMargin: '60px' }); io.observe(el);
  const medio = new IntersectionObserver((es) => html.classList.toggle('en-ruleta', es.at(-1).isIntersecting), { rootMargin: '-45% 0px -45% 0px' }); medio.observe(el); // aquí las mascotas están sentadas a la mesa
  const cv = $('[data-rev-gl]', el), cuna = $('.rev__escena', el), estilos = balas.map((b) => b.style.cssText);
  const quitar3d = () => { gl = null; el.classList.remove('is-gl'); balas.forEach((b, k) => { b.style.cssText = estilos[k]; }); };
  let pedido = false;
  const montar3d = () => { if (pedido) return; pedido = true; import('./revolver3d.js').then((m) => {
    if (!el.isConnected) return; el.classList.add('is-gl');
    gl = m.crearRevolver(cv, { datos, movil: innerWidth < 900, fiesta: html.classList.contains('fiesta') }); teñir(activa >= 0 ? datos[activa].c : ORO); gl.angulo(ang); gl.abrir(abierto);
  }).catch(() => { el.classList.remove('is-gl'); }); };
  const cerca = new IntersectionObserver((es) => { if (es.at(-1).isIntersecting) { cerca.disconnect(); setTimeout(() => { if (el.isConnected) { encender(); montar3d(); } }, scrollY > 60 ? 0 : 2600); } }, { rootMargin: '900px 0px' }); // se descarga poco antes de llegar
  if (!reduced) { const ya = () => cerca.observe(el); if (html.classList.contains('con-intro')) addEventListener('jx:intro', ya, { once: true }); else ya(); }
  if (finePointer) addEventListener('pointermove', function seguir(e) { if (!el.isConnected) { removeEventListener('pointermove', seguir); return; } if (gl && visible) { const q = cuna.getBoundingClientRect(); gl.mirar(Math.max(-1, Math.min(1, (e.clientX - q.left - q.width / 2) / (innerWidth * 0.5))), Math.max(-1, Math.min(1, (e.clientY - q.top - q.height / 2) / (innerHeight * 0.5)))); } }, { passive: true });

  let prev = 0;
  const fin = onFrame((t) => {
    if (!el.isConnected) { fin(); gl?.tirar(); gl = null; humo?.tirar(); io.disconnect(); medio.disconnect(); cerca.disconnect(); relojes.forEach(clearTimeout); html.classList.remove('en-ruleta', 'en-ruleta-juego'); return; }
    if (!visible || reduced) { prev = t; return; }
    humo?.pintar(t);
    const dt = (t - prev) / 1000; if (dt < (gl?.quieto && !libre ? 0.03 : 0.011)) return; prev = t; const paso = Math.min(0.034, dt); if (!gesto0?.va) rodar(paso);
    if (!gl) return;
    if (gl.perdido()) { quitar3d(); return; }
    gl.pintar(paso, t / 1000);
    if (abierto || !gl.quieto) gl.puntos().forEach(([u, v], k) => { balas[k].style.left = `${(u * 128 - 14).toFixed(2)}%`; balas[k].style.top = `${(v * 144 - 22).toFixed(2)}%`; });
  });
}
