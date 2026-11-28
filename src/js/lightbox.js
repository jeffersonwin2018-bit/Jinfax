// Lightbox compartido (inspiración, memes, universo…): toque para ampliar, deslizar para cambiar.
// Cada item: { src, titulo, kicker?, autor?, nota? }. Si trae nota, se muestra debajo de la imagen.
// En HTML estático basta con <figure data-lb data-src="…" data-titulo="…" data-nota="…"> dentro de [data-lb-group].
import { $, buzz, escapeHTML } from './util.js';

const box = $('#lightbox'), img = $('#lightboxImg'), cap = $('#lightboxCap'), info = $('#lightboxInfo');
let items = [], idx = 0, last = null;
function show(i) {
  idx = (i + items.length) % items.length;
  const it = items[idx];
  img.src = it.src; img.alt = it.titulo || '';
  cap.textContent = items.length > 1 ? `${idx + 1} / ${items.length}` : '';
  if (info) {
    info.innerHTML = it.titulo ? `${it.kicker ? `<span class="lightbox__k">${escapeHTML(it.kicker)}</span>` : ''}<strong>${escapeHTML(it.titulo)}</strong>${it.autor ? `<small>${escapeHTML(it.autor)}</small>` : ''}${it.nota ? `<p>${escapeHTML(it.nota)}</p>` : ''}` : '';
    info.hidden = !it.titulo;
  }
  img.style.animation = 'none'; void img.offsetWidth; img.style.animation = '';
  // Precarga la siguiente para que el cambio sea inmediato
  const nx = items[(idx + 1) % items.length]; if (nx && nx !== it) { const p = new Image(); p.src = nx.src; }
}
export function openLightbox(list, i) {
  if (!list?.length) return;
  items = list; last = document.activeElement;
  box.hidden = false; document.body.classList.add('is-locked');
  box.classList.toggle('is-single', list.length < 2);
  show(i); $('#lightboxClose').focus({ preventScroll: true });
}
function close() { box.hidden = true; document.body.classList.remove('is-locked'); last?.focus?.({ preventScroll: true }); }
$('#lightboxClose').addEventListener('click', close);
$('#lightboxPrev').addEventListener('click', () => show(idx - 1));
$('#lightboxNext').addEventListener('click', () => show(idx + 1));
box.addEventListener('click', (e) => { if (e.target === box || e.target.classList.contains('lightbox__stage')) close(); });
document.addEventListener('keydown', (e) => {
  if (box.hidden) return;
  if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') show(idx + 1); else if (e.key === 'ArrowLeft') show(idx - 1);
});
let sx = 0, sy = 0;
box.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
box.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { show(idx + (dx < 0 ? 1 : -1)); buzz(5); }
  else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) close(); // deslizar hacia abajo cierra
}, { passive: true });

// Figuras estáticas con data-lb (filosofía, inicio, música…): un solo listener para todo el sitio
const fromFig = (f) => ({ src: f.dataset.src, titulo: f.dataset.titulo || '', kicker: f.dataset.kicker || '', autor: f.dataset.autor || '', nota: f.dataset.nota || '' });
const openFig = (f) => {
  const group = f.closest('[data-lb-group]');
  const figs = group ? [...group.querySelectorAll('[data-lb]')] : [f];
  openLightbox(figs.map(fromFig), figs.indexOf(f)); buzz(6);
};
document.addEventListener('click', (e) => { const f = e.target.closest('[data-lb]'); if (f && !e.target.closest('a')) openFig(f); });
document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[data-lb]')) { e.preventDefault(); openFig(e.target); } });

export function renderMasonry(el, list) {
  el.innerHTML = list.map((it, i) => `<figure data-i="${i}" role="button" tabindex="0" aria-label="Ampliar ${escapeHTML(it.titulo || 'imagen')}">
    <img src="${it.src}" alt="${escapeHTML(it.titulo || '')}" width="${it.w || ''}" height="${it.h || ''}" loading="lazy" decoding="async" onload="this.classList.add('is-loaded')">
    ${it.titulo ? `<figcaption>${escapeHTML(it.titulo)}</figcaption>` : ''}</figure>`).join('');
  const open = (e) => { const f = e.target.closest('figure'); if (f) openLightbox(list, +f.dataset.i); };
  el.onclick = open;
  el.onkeydown = (e) => { if (e.key === 'Enter') open(e); };
}
