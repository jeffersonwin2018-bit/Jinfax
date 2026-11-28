// Reproductor de favoritas: una barra fija con el reproductor oficial de Spotify (IFrame API).
// Vive fuera de <main>, así que la canción sigue sonando al cambiar de página.
// Con sesión de Spotify suena completa; sin sesión, Spotify da un adelanto de 30 s.
import { $, buzz, toast, escapeHTML } from './util.js';
import { FAVORITES } from './library.js';
import { getSpotifyApi } from './spotify-api.js';
import { addBeatSource } from './loop.js';

export { FAVORITES };
const N = FAVORITES.length;
const dock = $('#fdock');
let ctrl = null, creating = null, cur = -1, playing = false, endGuard = '', blockedT;

const emit = () => dispatchEvent(new CustomEvent('jx:fav', { detail: { index: cur, playing } }));
export const favState = () => ({ index: cur, playing });

function onUpdate(e) {
  const d = e.data || {};
  const now = !d.isPaused && !d.isBuffering;
  if (now) clearTimeout(blockedT);
  if (now !== playing) {
    playing = now;
    dock.classList.toggle('is-playing', playing);
    if (playing) dispatchEvent(new CustomEvent('jx:audio', { detail: 'fav' }));
    emit();
  }
  // Al terminar una canción pasa sola a la siguiente favorita
  if (d.duration && d.position >= d.duration - 350 && endGuard !== `${cur}`) { endGuard = `${cur}`; setTimeout(() => playFav(cur + 1), 400); }
}

function ensure(uri) {
  if (ctrl) return Promise.resolve({ c: ctrl, fresh: false });
  if (!creating) {
    const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 9000));
    creating = Promise.race([timeout, getSpotifyApi()]).then((API) => new Promise((resolve) => {
      API.createController($('#fdockEmbed'), { uri, width: '100%', height: 80 }, (c) => {
        ctrl = c;
        c.addListener('playback_update', onUpdate);
        c.addListener('ready', () => resolve({ c, fresh: true }));
      });
    })).catch((err) => { creating = null; throw err; });
  }
  return creating;
}

function show(f) {
  dock.hidden = false;
  dock.classList.remove('is-fallback');
  $('#fdockFallback').href = `https://open.spotify.com/track/${f.id}`;
  document.body.classList.add('has-fav');
  $('#fdockTitle').textContent = f.name;
  $('#fdockArtist').textContent = f.artist;
  $('#fdockOpen').href = `https://open.spotify.com/track/${f.id}`;
}

export function playFav(i) {
  if (!N) return;
  cur = ((i % N) + N) % N;
  const f = FAVORITES[cur], uri = `spotify:track:${f.id}`;
  endGuard = '';
  show(f); emit(); buzz(8);
  dispatchEvent(new CustomEvent('jx:audio', { detail: 'fav' }));
  ensure(uri).then(({ c, fresh }) => {
    if (!fresh) c.loadUri(uri);
    c.play();
    // Si el navegador bloquea la reproducción automática, el reproductor queda visible para tocar play ahí
    clearTimeout(blockedT);
    blockedT = setTimeout(() => { if (!playing) dock.classList.add('needs-tap'); }, 2800);
  }).catch(() => { dock.classList.add('is-fallback'); toast('Spotify no cargó aquí: ábrela en la app ↗'); });
}
export function toggleFav(i) {
  if (i === cur && ctrl) { ctrl.togglePlay(); buzz(6); return; }
  playFav(i);
}
function close() {
  if (ctrl && playing) ctrl.pause();
  dock.hidden = true; dock.classList.remove('needs-tap', 'is-playing');
  document.body.classList.remove('has-fav');
  playing = false; emit();
}

$('#fdockPrev').addEventListener('click', () => playFav(cur - 1));
$('#fdockNext').addEventListener('click', () => playFav(cur + 1));
$('#fdockClose').addEventListener('click', close);
dock.addEventListener('pointerdown', () => dock.classList.remove('needs-tap'));
addEventListener('jx:audio', (e) => { if (e.detail !== 'fav' && playing && ctrl) ctrl.pause(); });
// Clicks en cualquier [data-fav] del sitio (inicio, música…)
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-fav]'); if (!b) return;
  e.preventDefault(); toggleFav(+b.dataset.fav);
});
addBeatSource((t) => (playing ? Math.exp(-((t / 500) % 1) * 5) * 0.7 : null));

// Tarjeta de favorita reutilizable
export const favCardHTML = (f, i) => `
  <li class="fcard" data-fav-i="${i}"><button class="fcard__btn" type="button" data-fav="${i}" aria-label="${escapeHTML(`Reproducir ${f.name}, de ${f.artist}`)}" data-cursor="PLAY">
    <span class="fcard__art"><img src="${f.cover ? f.cover.s : ''}" alt="" loading="lazy" decoding="async"><span class="fcard__play"><svg><use href="#i-play"/></svg></span></span>
    <span class="fcard__name">${escapeHTML(f.name)}</span><span class="fcard__artist">${escapeHTML(f.artist)}</span></button></li>`;
export function syncFavUI(root = document) {
  root.querySelectorAll('[data-fav-i]').forEach((el) => {
    const on = +el.dataset.favI === cur;
    el.classList.toggle('is-current', on);
    el.classList.toggle('is-playing', on && playing);
    const use = el.querySelector('.fcard__play use, .frow__ic use');
    if (use) use.setAttribute('href', on && playing ? '#i-pause' : '#i-play');
  });
}
addEventListener('jx:fav', () => syncFavUI());
