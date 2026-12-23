// HOME: portada (el Caminante), ruleta de redes, índice, teaser de música, mapa y reloj.
import { getPosts, postHTML, bindCarousels } from '../posts.js';
import { $, $$, reduced, finePointer, lerp, buzz, session } from '../util.js';
import { onFrame } from '../loop.js';
import { PLAYLISTS, cardHTML, renderFeatured, syncUI } from '../player.js';
import { bindMarquee } from '../fx.js';
import { FAVORITES, favCardHTML, syncFavUI } from '../favs.js';
import { initHero } from '../hero.js';
import { bindRevolver } from '../revolver.js';
import { initFiesta } from '../fiesta.js';

export function init(root) {
  const off = []; // funciones de limpieza
  const on = (el, ev, fn, opt) => { el.addEventListener(ev, fn, opt); off.push(() => el.removeEventListener(ev, fn, opt)); };
  session.set('jx-boot', '1');

  /* ---------- Portada (el Caminante) y ruleta de redes ---------- */
  off.push(initHero(root));
  bindRevolver(root);
  off.push(initFiesta(root));

  /* ---------- Proyectos: cada foco se enciende cuando llegas a su cuadro ---------- */
  const focos = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-ver'); focos.unobserve(e.target); } }), { threshold: 0.35 });
  $$('.obra', root).forEach((o) => focos.observe(o)); off.push(() => focos.disconnect());

  /* ---------- Del simio al ángel ---------- */
  const evo = $('[data-evo]', root);
  if (evo) {
    const rango = $('.evo__rango', evo), poner = (v) => evo.style.setProperty('--v', v); let tocado = false;
    on(rango, 'input', () => { tocado = true; poner(rango.value); });
    on($('[data-evo-historia]', evo), 'click', (e) => { e.preventDefault(); e.stopPropagation(); session.set('jx-intro', '0'); location.assign('/'); });
    const eo = new IntersectionObserver((es) => { if (!es[0].isIntersecting) return; eo.disconnect(); if (reduced) return; const t0 = performance.now(), fin = onFrame((t) => { const p = (t - t0) / 2600; if (tocado || p >= 1) { fin(); return; } const v = 32 + Math.sin(p * Math.PI * 2) * 30 * (1 - p); rango.value = v; poner(v.toFixed(1)); }); off.push(fin); }, { threshold: 0.45 }); // se mueve sola una vez para invitar
    eo.observe(evo); off.push(() => eo.disconnect());
  }

  /* ---------- Índice: imagen flotante que sigue al cursor ---------- */
  const float = $('#indexFloat', root);
  if (finePointer && float) {
    const idx = $('#index', root); const fp = { x: 0, y: 0, tx: 0, ty: 0 };
    on(idx, 'pointermove', (e) => { fp.tx = e.clientX; fp.ty = e.clientY; });
    on(idx, 'pointerover', (e) => {
      const row = e.target.closest('.index__row'); if (!row) return;
      float.classList.add('is-on');
      $$('img', float).forEach((img) => img.classList.toggle('is-on', img.dataset.k === row.dataset.img));
    });
    on(idx, 'pointerleave', () => float.classList.remove('is-on'));
    off.push(onFrame(() => {
      fp.x = lerp(fp.x || fp.tx, fp.tx, 0.12); fp.y = lerp(fp.y || fp.ty, fp.ty, 0.12);
      float.style.left = `${fp.x}px`; float.style.top = `${fp.y}px`;
    }));
  }

  /* ---------- Teaser de música ---------- */
  renderFeatured($('#featured', root));
  const picks = PLAYLISTS.map((p, i) => [p, i]).filter(([p]) => !p.featured && p.cover).slice(0, 10);
  $('#teaserRail', root).innerHTML = picks.map(([p, i]) => cardHTML(p, i)).join('');
  $('#favRail', root).innerHTML = FAVORITES.slice(0, 14).map((f, i) => favCardHTML(f, i)).join('');
  getPosts('feed', 8).then((posts) => {
    if (!root.isConnected || !posts.length) return;
    const sec = $('#homeFeed', root), rail = $('#hfRail', root);
    rail.innerHTML = posts.map((p) => `<li class="hf-item">${postHTML(p)}</li>`).join('');
    bindCarousels(rail); sec.hidden = false;
  });
  syncFavUI(root);
  syncUI();

  /* ---------- Servicios: brillo que sigue al cursor ---------- */
  if (finePointer) $$('.service', root).forEach((s) => on(s, 'pointermove', (e) => {
    const r = s.getBoundingClientRect();
    s.style.setProperty('--mx', `${e.clientX - r.left}px`); s.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));

  /* ---------- Mapa + reloj ---------- */
  const sec = $('#ubicacion', root);
  const mio = new IntersectionObserver((es) => { if (es[0].isIntersecting) { sec.classList.add('is-in'); mio.disconnect(); } }, { threshold: 0.2 });
  mio.observe(sec); off.push(() => mio.disconnect());
  const setCity = (c) => {
    $$('.map__pin', sec).forEach((p) => p.classList.toggle('is-active', p.dataset.city === c));
    $$('.place', sec).forEach((p) => p.classList.toggle('is-active', p.dataset.city === c));
  };
  setCity('lima');
  $$('.map__pin', sec).forEach((pin) => on(pin, 'click', () => { setCity(pin.dataset.city); buzz(6); }));
  $$('.place', sec).forEach((pl) => on(pl, 'pointerenter', () => setCity(pl.dataset.city)));
  const fmt = new Intl.DateTimeFormat('es-PE', { timeZone: 'America/Lima', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const hourFmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Lima', hour: 'numeric', hour12: false });
  const statusOf = (h) => (h < 6 ? ['Probablemente durmiendo', '#9AA0A6'] : h < 12 ? ['Mañana productiva', '#6FAE8C'] : h < 19 ? ['En modo creación', '#E99B63'] : ['Editando de noche', '#7EA8D8']);
  const tick = () => {
    const now = new Date();
    $('#clockTime', root).textContent = fmt.format(now);
    const [label, color] = statusOf(+hourFmt.format(now) % 24);
    $('#clockStatus', root).innerHTML = `<i style="background:${color};box-shadow:0 0 10px ${color}"></i>${label}`;
  };
  tick(); const iv = setInterval(tick, 1000); off.push(() => clearInterval(iv));

  bindMarquee(root);
  return () => { off.forEach((f) => f()); bindMarquee(null); };
}
