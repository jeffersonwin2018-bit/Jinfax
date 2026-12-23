// ENTRADA de JinfaX (una vez por sesión): el duelo de Kuntur y Ukhu de fondo, código y nieve que caen,
// y dos esferas para elegir: roja = con música, azul = en silencio. Se puede elegir desde el primer
// segundo; la barra (donde corren Kipu y Bit) mide la carga real y nunca bloquea el mouse.
import { crearDuelo } from './duelo.js';
import { sonar } from './sonido.js';
import { session, buzz } from './util.js';

const html = document.documentElement;
const intro = document.getElementById('intro');
const SIGNOS = '0123456789{}<>/=+*#$;:✦';

if (!intro || !html.classList.contains('con-intro')) {
  intro?.remove();
} else {
  intro.classList.add('intro--js'); // apaga el seguro CSS que la oculta si el JS fallara
  const $ = (s) => intro.querySelector(s);
  const pctEl = $('[data-intro-pct]'), pista = $('.intro__pista'), msg = $('[data-intro-msg]');
  const letras = [...intro.querySelectorAll('[data-l]')], pildoras = [...intro.querySelectorAll('[data-pil]')];
  const MENSAJES = [[0, 'despertando a las bestias'], [35, 'cargando el tambor'], [60, 'colgando las luces'], [85, 'casi, casi'], [100, 'todo listo, elige']];

  /* ---------- progreso real ---------- */
  const tareas = [];
  const esperar = (p) => { tareas.push(false); const k = tareas.length - 1; Promise.resolve(p).catch(() => {}).finally(() => { tareas[k] = true; }); };
  esperar(document.fonts?.ready);
  esperar(new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true }))));
  document.querySelectorAll('#app img').forEach((im) => {
    if (!im.getAttribute('src') || im.loading === 'lazy' || tareas.length > 13) return;
    esperar(im.complete ? null : new Promise((r) => { im.addEventListener('load', r, { once: true }); im.addEventListener('error', r, { once: true }); }));
  });
  setTimeout(() => tareas.fill(true), 9000); // nunca más de 9 s esperando

  const duelo = crearDuelo($('.intro__duelo'));
  addEventListener('resize', duelo.medir);
  const t0 = performance.now();
  let mostrado = 0, prev = t0, vivo = true, salida = false, listo = false, lentos = 0;
  const frame = (t) => {
    if (!vivo) return;
    requestAnimationFrame(frame);
    if (t - prev < 20) return; // tope de fotogramas: fluido sin calentar el celular
    const dt = Math.min(0.05, (t - prev) / 1000); prev = t;
    lentos = dt > 0.036 ? lentos + 1 : Math.max(0, lentos - 0.5); if (lentos > 14) { lentos = 0; duelo.aligerar(); }
    duelo.pintar(dt * (salida ? 0.45 : 1)); // cámara lenta al elegir
    const real = tareas.filter(Boolean).length / tareas.length;
    const meta = Math.min(real, (t - t0) / 2600) * 100;
    mostrado += (meta - mostrado) * 0.1; if (meta >= 100 && mostrado > 99.3) mostrado = 100;
    const p = Math.floor(mostrado);
    pctEl.textContent = `${p}%`; pista.style.setProperty('--p', (mostrado / 100).toFixed(3));
    const m = MENSAJES.filter(([n]) => p >= n).pop()[1]; if (msg.textContent !== m) msg.textContent = m;
    if (p >= 100 && !listo) { listo = true; intro.classList.add('is-listo'); }
    letras.forEach((l, i) => {
      if (l.dataset.fija) return;
      const e = t - t0 - 150 - i * 130; if (e < 0) return;
      if (e > 560) { l.textContent = l.dataset.l; l.dataset.fija = '1'; l.classList.add('is-fija'); }
      else if (Math.random() < 0.5) { l.textContent = SIGNOS[Math.floor(Math.random() * SIGNOS.length)]; l.classList.add('is-on'); }
    });
  };
  requestAnimationFrame(frame);

  /* ---------- interacción: la escena sigue el dedo o el mouse, y tocarla lanza un rayo ---------- */
  intro.addEventListener('pointermove', (e) => duelo.apuntar(e.clientX, e.clientY), { passive: true });
  intro.addEventListener('pointerdown', (e) => {
    if (salida || e.target.closest('button')) return;
    duelo.golpe(e.clientX, Math.min(e.clientY, duelo.suelo())); buzz(15);
  });
  const entrar = (b, conMusica) => {
    if (salida) return; salida = true;
    session.set('jx-intro', '1'); session.set('jx-son', conMusica ? '1' : '0');
    duelo.elegir(conMusica ? -1.6 : 1.6);
    if (conMusica) { sonar('disparo'); dispatchEvent(new CustomEvent('jx:musica')); } // dentro del toque: el navegador lo permite
    buzz([20, 40, 60]);
    const r = b.getBoundingClientRect();
    intro.style.setProperty('--ox', `${r.left + r.width / 2}px`); intro.style.setProperty('--oy', `${r.top + r.height * 0.32}px`);
    b.classList.add('is-elegida'); intro.classList.add('is-saliendo'); intro.dataset.mira = b.dataset.pil;
    setTimeout(() => { html.classList.remove('con-intro'); html.classList.add('saliendo-intro'); dispatchEvent(new CustomEvent('jx:intro')); }, 950);
    setTimeout(() => { vivo = false; html.classList.remove('saliendo-intro'); intro.remove(); removeEventListener('resize', duelo.medir); removeEventListener('keydown', tecla); }, 1900);
  };
  const tecla = (e) => {
    if (salida) return;
    if (e.key === 'Escape') entrar(pildoras[1], false);
    if (e.key === 'ArrowLeft') pildoras[0].focus();
    if (e.key === 'ArrowRight') pildoras[1].focus();
    if (e.key === 'Tab') { e.preventDefault(); pildoras[document.activeElement === pildoras[0] ? 1 : 0].focus(); } // el foco no se escapa detrás
  };
  addEventListener('keydown', tecla);
  pildoras.forEach((b) => {
    const v = b.dataset.pil === 'roja' ? -1 : 1;
    const mirar = () => { if (!salida) { duelo.elegir(v); intro.dataset.mira = b.dataset.pil; } };
    const soltar = () => { if (!salida) { duelo.elegir(0); delete intro.dataset.mira; } };
    b.addEventListener('pointerenter', mirar); b.addEventListener('focus', mirar);
    b.addEventListener('pointerleave', soltar); b.addEventListener('blur', soltar);
    b.addEventListener('click', () => entrar(b, v < 0));
  });
}
