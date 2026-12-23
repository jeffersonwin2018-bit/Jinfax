// MÚSICA: biblioteca estilo Spotify — accesos rápidos, estantes por vibra, lista/cuadrícula y artistas.
import { $, $$, reduced, finePointer, buzz, escapeHTML, local, toast } from '../util.js';
import { PLAYLISTS, cardHTML, rowHTML, tileHTML, coverHTML, getTint, syncUI, play, openSheet, FEATURED, moodLabel, hydrateCovers } from '../player.js';
import { MOODS, ARTISTS, ALBUMS, PROFILE_URL } from '../library.js';
import { hueOf } from '../util.js';
import { FAVORITES, playFav, toggleFav, favState, syncFavUI } from '../favs.js';
import { homenaje } from '../rey.js';
import { CANCIONES, elegidas, elegir, deCasa } from '../bienvenida.js';

const idx = PLAYLISTS.map((p, i) => [p, i]);
const inMood = (m) => idx.filter(([p]) => m === 'all' || p.mood === m);

export function init(root) {
  const off = [];
  const on = (el, ev, fn, o) => { el.addEventListener(ev, fn, o); off.push(() => el.removeEventListener(ev, fn, o)); };
  const withPrev = PLAYLISTS.filter((p) => p.preview).length;

  /* ---------- Cabecera tipo playlist ---------- */
  const feat = PLAYLISTS[FEATURED];
  $('#libStats', root).innerHTML = `<span class="by"><img src="/assets/img/logo.webp" alt="" width="20" height="26"><b>JinfaX</b></span><span>${FAVORITES.length} favoritas · ${PLAYLISTS.length} playlists · ${ARTISTS.length} artistas · ${ALBUMS.length} álbumes</span>`;
  $('#profileLink', root).href = PROFILE_URL; $('#profileLink2', root).href = PROFILE_URL;
  getTint(feat).then((t) => root.isConnected && $('#libHero', root).style.setProperty('--h-tint', t));
  on($('#libPlay', root), 'click', () => { const s = favState(); toggleFav(s.index >= 0 ? s.index : 0); });
  on($('#libShuffle', root), 'click', () => playFav(Math.floor(Math.random() * FAVORITES.length)));

  /* ---------- Favoritas (principal) ---------- */
  const favNow = $('#favNow', root), favList = $('#favList', root), favMore = $('#favMore', root);
  const SHOW = 8;
  let expanded = false;
  const renderNow = () => {
    const s = favState(), f = FAVORITES[s.index >= 0 ? s.index : 0], i = s.index >= 0 ? s.index : 0;
    favNow.dataset.favI = i;
    favNow.classList.toggle('is-playing', s.index === i && s.playing);
    favNow.innerHTML = `
      <div class="favs__bg" style="background-image:url('${f.cover.s}')" aria-hidden="true"></div>
      <div class="vinyl"><img class="vinyl__cover" src="${f.cover.l}" alt="" decoding="async"><span class="vinyl__disc" aria-hidden="true"></span></div>
      <div class="favs__meta"><span class="eyebrow eyebrow--signal">${s.index >= 0 ? (s.playing ? '// sonando ahora' : '// en pausa') : '// empieza por aquí'}</span>
        <strong>${escapeHTML(f.name)}</strong><span>${escapeHTML(f.artist)}</span></div>
      <div class="favs__ctrl">
        <button class="icon-btn" type="button" data-fav="${(i - 1 + FAVORITES.length) % FAVORITES.length}" aria-label="Anterior"><svg><use href="#i-prev"/></svg></button>
        <button class="play-big play-big--lg" type="button" data-fav="${i}" aria-label="${s.index === i && s.playing ? 'Pausar' : 'Reproducir'} ${escapeHTML(f.name)}"><svg><use href="#i-${s.index === i && s.playing ? 'pause' : 'play'}"/></svg></button>
        <button class="icon-btn" type="button" data-fav="${(i + 1) % FAVORITES.length}" aria-label="Siguiente"><svg><use href="#i-next"/></svg></button>
        <a class="icon-btn" href="https://open.spotify.com/track/${f.id}" target="_blank" rel="noopener" aria-label="Abrir en Spotify"><svg><use href="#i-spotify"/></svg></a>
      </div>`;
  };
  favList.innerHTML = FAVORITES.map((f, i) => `
    <li class="frow${i >= SHOW ? ' is-extra' : ''}" data-fav-i="${i}" style="--i:${i}"><button type="button" class="frow__btn" data-fav="${i}" aria-label="${escapeHTML(`Reproducir ${f.name}, de ${f.artist}`)}">
      <span class="frow__n"><b>${i + 1}</b><span class="frow__ic"><svg><use href="#i-play"/></svg></span><span class="eq" aria-hidden="true"><i></i><i></i><i></i></span></span>
      <img class="frow__img" src="${f.cover.s}" alt="" loading="lazy" decoding="async">
      <span class="frow__t"><strong>${escapeHTML(f.name)}</strong><small>${escapeHTML(f.artist)}</small></span>
      <svg class="frow__heart" aria-hidden="true"><use href="#i-heart"/></svg>
    </button></li>`).join('');
  $('#favMeta', root).textContent = `${FAVORITES.length} canciones guardadas con ♥ en Spotify`;
  const setExpanded = (v) => { expanded = v; favList.classList.toggle('is-open', v); favMore.textContent = v ? 'Ver menos' : `Ver las ${FAVORITES.length}`; };
  setExpanded(false);
  on(favMore, 'click', () => { setExpanded(!expanded); if (!expanded) favList.closest('.section').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); });
  renderNow(); syncFavUI(root);
  on(window, 'jx:fav', (e) => { if (e.detail.index >= SHOW && !expanded) setExpanded(true); renderNow(); syncFavUI(root); });

  /* ---------- Música de bienvenida ---------- */
  const bLista = $('#bienvLista', root);
  bLista.innerHTML = CANCIONES.map((c) => `
    <li><button class="bienv__c" type="button" data-bienv="${c.id}" aria-pressed="false" aria-label="${escapeHTML(`${c.name}, de ${c.artist}`)}">
      <span class="bienv__art"><img src="${c.cover.s}" alt="" loading="lazy" decoding="async"><i aria-hidden="true"></i></span>
      <strong>${escapeHTML(c.corto)}</strong><small>${escapeHTML(c.artist)}</small></button></li>`).join('');
  const pintarB = () => {
    const ids = elegidas();
    $$('[data-bienv]', bLista).forEach((b) => b.setAttribute('aria-pressed', ids.includes(b.dataset.bienv)));
    $('#bienvCuenta', root).textContent = `${ids.length} de ${CANCIONES.length} en la ruleta`;
  };
  on(bLista, 'click', (e) => {
    const b = e.target.closest('[data-bienv]'); if (!b) return;
    const id = b.dataset.bienv, ids = elegidas(), estaba = ids.includes(id);
    if (!elegir(estaba ? ids.filter((x) => x !== id) : [...ids, id])) { toast('Deja al menos una canción'); return; }
    buzz(8);
    if (!estaba) dispatchEvent(new CustomEvent('jx:probar', { detail: id }));
  });
  on($('#bienvProbar', root), 'click', () => dispatchEvent(new CustomEvent('jx:probar')));
  on($('#bienvTodas', root), 'click', () => { buzz(8); elegir(CANCIONES.map((c) => c.id)); });
  on($('#bienvCasa', root), 'click', () => { buzz(8); deCasa(); });
  on(window, 'jx:bienvenida', pintarB);
  pintarB();

  /* ---------- Inicio: accesos rápidos + estantes ---------- */
  $('#quick', root).innerHTML = idx.filter(([p]) => p.cover && !p.featured).slice(0, 6).map(([p, i]) => tileHTML(p, i)).join('');
  $('#shelves', root).innerHTML = MOODS.filter((m) => m.id !== 'all').map((m) => {
    const items = inMood(m.id);
    return `<div class="shelf">
      <div class="shelf__head"><div><h3>${m.label}</h3><p>${items.length} playlist${items.length === 1 ? '' : 's'}</p></div>${items.length > 2 ? `<button class="shelf__more" type="button" data-mood-go="${m.id}">Mostrar todo</button>` : ''}</div>
      <ul class="rail">${items.map(([p, i]) => cardHTML(p, i)).join('')}</ul>
    </div>`;
  }).join('');

  /* ---------- Filtro por vibra + vista lista/cuadrícula ---------- */
  const chips = $('#chips', root), home = $('#libHome', root), moodBox = $('#libMood', root), col = $('#collection', root), toggle = $('#viewToggle', root);
  let mood = 'all', view = local.get('jx-view') || (innerWidth < 900 ? 'list' : 'grid');
  chips.innerHTML = MOODS.map((m) => `<button class="chip" role="tab" type="button" data-mood="${m.id}" aria-selected="${m.id === 'all'}">${m.label}<small>${inMood(m.id).length}</small></button>`).join('');
  const render = () => {
    const items = inMood(mood);
    col.className = view === 'grid' ? 'grid' : 'tracklist';
    col.innerHTML = items.map(([p, i], n) => (view === 'grid' ? cardHTML(p, i, ' is-entering') : rowHTML(p, i, n))).join('');
    $$('.card', col).forEach((c, n) => { c.style.setProperty('--i', n); if (view === 'list') c.classList.add('is-entering'); });
    $$('button', toggle).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
    syncUI();
  };
  const setMood = (m) => {
    if (m === mood) return;
    mood = m; buzz(6);
    $$('.chip', chips).forEach((c) => {
      const sel = c.dataset.mood === m; c.setAttribute('aria-selected', String(sel));
      if (sel) c.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
    });
    const all = m === 'all';
    home.hidden = !all; moodBox.hidden = all; toggle.hidden = all;
    if (!all) {
      $('#moodTitle', root).textContent = moodLabel(m);
      const n = inMood(m).length, pv = inMood(m).filter(([p]) => p.preview).length;
      $('#moodMeta', root).textContent = `${n} playlist${n === 1 ? '' : 's'} · ${pv} con adelanto`;
      render();
    }
    const bar = $('.lib-bar', root);
    if (bar.getBoundingClientRect().top < 0) scrollTo({ top: scrollY + bar.getBoundingClientRect().top - 70, behavior: reduced ? 'auto' : 'smooth' });
  };
  on(chips, 'click', (e) => { const b = e.target.closest('.chip'); if (b) setMood(b.dataset.mood); });
  on(root, 'click', (e) => {
    const g = e.target.closest('[data-mood-go]'); if (g) { setMood(g.dataset.moodGo); return; }
    if (e.target.closest('[data-mood-reset]')) setMood('all');
  });
  on(toggle, 'click', (e) => {
    const b = e.target.closest('[data-view]'); if (!b || b.dataset.view === view) return;
    view = b.dataset.view; local.set('jx-view', view); buzz(6); render();
  });

  /* ---------- Tilt 3D en escritorio ---------- */
  if (finePointer && !reduced) {
    on(root, 'pointermove', (e) => {
      const art = e.target.closest('.card:not(.card--row):not(.card--tile) .card__art'); if (!art) return;
      const r = art.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      art.style.setProperty('--ry', `${(x - 0.5) * 12}deg`); art.style.setProperty('--rx', `${(0.5 - y) * 12}deg`);
      art.style.setProperty('--mx', `${x * 100}%`); art.style.setProperty('--my', `${y * 100}%`);
    });
    on(root, 'pointerout', (e) => {
      const art = e.target.closest('.card__art');
      if (art && !art.contains(e.relatedTarget)) { art.style.setProperty('--rx', '0deg'); art.style.setProperty('--ry', '0deg'); }
    });
  }
  const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { PLAYLISTS.forEach(getTint); io.disconnect(); } }, { rootMargin: '300px' });
  io.observe($('#shelves', root)); off.push(() => io.disconnect());

  $('#artists', root).innerHTML = ARTISTS.map((a) => `
    <li class="artist${a.saved ? ' is-saved' : ''}${a.name === 'Michael Jackson' ? ' is-rey' : ''}"><a href="https://open.spotify.com/artist/${a.id}" target="_blank" rel="noopener" data-cursor="OPEN">
      <div class="artist__img">${a.img ? `<img src="${a.img}" alt="" loading="lazy" decoding="async">` : `<span class="artist__fb" style="--h:${hueOf(a.name)}" data-sp="artist/${a.id}">${escapeHTML(a.name[0])}</span>`}</div>
      <div class="artist__name">${escapeHTML(a.name)}</div><div class="artist__role">${a.name === 'Michael Jackson' ? '♛ Nº 1 · Rey del Pop' : 'Artista'}</div></a></li>`).join('');
  off.push(homenaje(root, on));
  $('#albums', root).innerHTML = ALBUMS.map((a) => `
    <li class="alb"><a href="https://open.spotify.com/album/${a.id}" target="_blank" rel="noopener" data-cursor="OPEN" aria-label="${escapeHTML(`${a.name}, de ${a.artist}: abrir en Spotify`)}">
      <div class="alb__art">${a.cover ? `<img src="${a.cover.l}" alt="" loading="lazy" decoding="async">` : `<span class="gen-cover" style="--h:${hueOf(a.name)}" data-sp="album/${a.id}">${escapeHTML(a.name)}</span>`}</div>
      <div class="alb__name">${escapeHTML(a.name)}</div><div class="alb__meta">Álbum · ${escapeHTML(a.artist)}</div></a></li>`).join('');
  hydrateCovers(root);
  syncUI();
  return () => off.forEach((f) => f());
}
