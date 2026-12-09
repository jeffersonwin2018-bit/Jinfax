// Tambor de revólver con las 6 redes. Al llegar, las balas entran una a una y el tambor se cierra
// girando; después avanza una recámara cada pocos segundos con un "clic" mecánico.
// Si la visita viene de una red, esa bala aparece percutida («estás aquí») y se salta.
import { $, $$, reduced, buzz } from './util.js';
import { onFrame } from './loop.js';
import { origen } from './redes.js';

const ease = {
  clic: (t) => { const c = 2.2; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; }, // con rebote corto
  giro: (t) => 1 - (1 - t) ** 4,
};

export function bindRevolver(root = document) {
  const el = $('[data-rev]', root);
  if (!el || el.dataset.on) return;
  el.dataset.on = '1';
  const cil = $('[data-rev-cil]', el);
  const balas = $$('.bala', el);
  const ics = $$('.rev__ic', el);
  const recs = balas.map((b) => b.parentElement);
  const capa = (i) => [recs[i], ics[i]];
  const info = {
    n: $('[data-rev-n]', el), estado: $('[data-rev-estado]', el), nombre: $('[data-rev-nombre]', el),
    user: $('[data-rev-user]', el), links: $$('[data-rev-link]', el),
  };
  const datos = balas.map((b) => {
    const [nombre, user] = b.getAttribute('aria-label').split(': ');
    return { red: b.dataset.red, url: b.getAttribute('href'), nombre, user, c: b.style.getPropertyValue('--c') };
  });

  // bala percutida: la red de la que viene la visita
  const de = origen();
  const gastada = datos.findIndex((d) => d.red === de);
  if (gastada >= 0) { balas[gastada].classList.add('is-percutida'); ics[gastada].classList.add('is-percutida'); }
  const vivas = datos.map((_, i) => i).filter((i) => i !== gastada);

  let a = 0, anim = null, activa = -1, ultimoToque = 0, encima = false, visible = true;
  const aplicar = (ang) => {
    a = ang;
    // solo transform: el navegador lo compone sin repintar
    cil.style.transform = `rotate(${ang.toFixed(2)}deg)`;
    ics.forEach((ic) => { ic.style.transform = `translate(-50%, -50%) rotate(${(-ang).toFixed(2)}deg)`; });
    const k = ((Math.round(-ang / 60) % 6) + 6) % 6;
    if (k !== activa) marcar(k);
  };
  const marcar = (k) => {
    activa = k;
    balas.forEach((b, i) => b.classList.toggle('is-activa', i === k));
    ics.forEach((ic, i) => ic.classList.toggle('is-activa', i === k));
    const d = datos[k];
    el.style.setProperty('--c', d.c);
    info.n.textContent = k + 1;
    info.estado.textContent = k === gastada ? 'percutida · estás aquí' : 'cargada';
    el.classList.toggle('is-gastada', k === gastada);
    info.nombre.textContent = d.nombre; info.user.textContent = d.user;
    info.links.forEach((l) => { l.href = d.url; });
    info.nombre.classList.remove('is-in'); void info.nombre.offsetWidth; info.nombre.classList.add('is-in');
    el.classList.remove('is-clic'); void el.offsetWidth; el.classList.add('is-clic');
  };
  const ir = (destino, ms, fn = ease.clic) => {
    if (reduced) { aplicar(destino); return; }
    anim = { de: a, a: destino, t0: performance.now(), ms, fn };
  };
  // ángulo para que la recámara k quede arriba, girando siempre hacia adelante (sentido horario del tambor)
  const hacia = (k, vueltas = 0) => {
    let dest = -k * 60;
    while (dest > a - 0.01) dest -= 360;
    while (dest < a - 360 - 0.01) dest += 360;
    return dest - vueltas * 360;
  };
  const siguiente = () => {
    const pos = vivas.indexOf(activa);
    const k = vivas[(pos + 1) % vivas.length];
    ir(hacia(k), 900);
  };

  // entrada: balas que se cargan una a una y el tambor que se cierra girando
  const primera = vivas[0];
  aplicar(-primera * 60 + 300);
  const cargar = () => {
  if (reduced) { el.classList.add('is-cargado'); aplicar(-primera * 60); }
  else {
    recs.forEach((r, i) => setTimeout(() => capa(i).forEach((n) => n.classList.add('is-cargada')), 650 + i * 120));
    setTimeout(() => { el.classList.add('is-cargado'); ir(-primera * 60, 1500, ease.giro); }, 650 + 6 * 120 + 150);
  }
  };
  // si la intro está en pantalla, las balas se cargan cuando se abre la puerta
  if (document.documentElement.classList.contains('con-intro')) addEventListener('jx:intro', () => setTimeout(cargar, 250), { once: true });
  else cargar();

  const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; });
  io.observe(el);
  let proximo = performance.now() + 5200;
  let beatPrevio = 0;
  const fin = onFrame((t, st) => {
    if (!el.isConnected) { fin(); io.disconnect(); return; }
    if (Math.abs(st.beat - beatPrevio) > 0.02) { beatPrevio = st.beat; el.style.setProperty('--beat', st.beat.toFixed(2)); }
    if (anim) {
      const p = Math.min(1, (t - anim.t0) / anim.ms);
      aplicar(anim.de + (anim.a - anim.de) * anim.fn(p));
      if (p >= 1) { anim = null; el.classList.remove('is-girando'); }
    } else if (!reduced && visible && !encima && t > proximo && t - ultimoToque > 7000 && document.visibilityState === 'visible') {
      siguiente(); proximo = t + 3400;
    }
  });

  // interacción
  el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') encima = true; });
  el.addEventListener('pointerleave', () => { encima = false; });
  balas.forEach((b, k) => {
    b.addEventListener('focus', () => { ultimoToque = performance.now(); if (k !== activa) ir(hacia(k), 700); });
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && k !== activa) { ultimoToque = performance.now(); ir(hacia(k), 700); } });
    b.addEventListener('click', () => disparo(k)); // el enlace se abre solo (target _blank)
  });
  info.links.forEach((l) => l.addEventListener('click', () => disparo(activa)));
  const disparo = (k) => {
    ultimoToque = performance.now();
    buzz([12, 30, 8]);
    balas[k].classList.remove('is-disparo'); void balas[k].getBoundingClientRect(); balas[k].classList.add('is-disparo');
    el.classList.remove('is-fuego'); void el.offsetWidth; el.classList.add('is-fuego');
  };
  $('[data-rev-girar]', el).addEventListener('click', () => {
    ultimoToque = performance.now();
    const opciones = vivas.filter((k) => k !== activa);
    const k = opciones[Math.floor(Math.random() * opciones.length)];
    el.classList.add('is-girando');
    buzz([6, 20, 6, 20, 6, 40, 14]);
    ir(hacia(k, 2), 2300, ease.giro);
  });
}
