// Publicaciones del panel (feed, belleza, memes): carga y tarjetas para el sitio público.
import { escapeHTML } from './util.js';

const cache = new Map();
export function getPosts(section, limit = 24) {
  const key = `${section}:${limit}`;
  if (!cache.has(key)) {
    cache.set(key, fetch(`/api/posts/?section=${section}&limit=${limit}`)
      .then((r) => (r.ok ? r.json() : { posts: [] }))
      .then((d) => d.posts || [])
      .catch(() => { cache.delete(key); return []; }));
  }
  return cache.get(key);
}

export const ago = (d) => {
  const s = (Date.now() - new Date(d)) / 1000;
  if (s < 60) return 'ahora';
  if (s < 3600) return `hace ${Math.floor(s / 60)} min`;
  if (s < 86400) return `hace ${Math.floor(s / 3600)} h`;
  if (s < 604800) return `hace ${Math.floor(s / 86400)} d`;
  return new Date(d).toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' });
};
const linkify = (t) => escapeHTML(t).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener nofollow">$1</a>').replace(/(^|\s)#([\wáéíóúñ]+)/gi, '$1<span class="post__tag">#$2</span>');
const ratio = (m) => (m.w && m.h ? Math.max(0.56, Math.min(1.91, m.w / m.h)) : 1);

export function mediaHTML(m, group, caption = '') {
  if (m.type === 'video') {
    return `<div class="pmedia pmedia--video" style="--r:${ratio(m)}"><video src="${escapeHTML(m.url)}" ${m.poster ? `poster="${escapeHTML(m.poster)}"` : ''} controls playsinline preload="metadata"></video></div>`;
  }
  return `<figure class="pmedia" style="--r:${ratio(m)}" data-lb tabindex="0" role="button" aria-label="Ampliar foto" data-src="${escapeHTML(m.url)}" data-titulo="${escapeHTML(caption.slice(0, 80))}" data-kicker="${escapeHTML(group)}" data-cursor="VER">
    <img src="${escapeHTML(m.url)}" alt="" loading="lazy" decoding="async"></figure>`;
}

export function postHTML(p) {
  const media = p.media || [];
  const many = media.length > 1;
  return `<article class="post" data-id="${p.id}">
    <header class="post__head"><img class="post__ava" src="/assets/img/logo.webp" alt="" width="120" height="158"><div><strong>JinfaX</strong><time datetime="${escapeHTML(p.created_at)}">${ago(p.created_at)}</time></div>${p.pinned ? '<span class="post__pin">Fijado</span>' : ''}</header>
    ${media.length ? `<div class="post__media${many ? ' post__media--car' : ''}" data-lb-group>${media.map((m) => mediaHTML(m, 'Feed', p.body || '')).join('')}</div>${many ? `<div class="post__dots" aria-hidden="true">${media.map((_, i) => `<i${i ? '' : ' class="is-on"'}></i>`).join('')}</div>` : ''}` : ''}
    ${p.body ? `<p class="post__body">${linkify(p.body)}</p>` : ''}
  </article>`;
}

// Carrusel: actualiza los puntos al deslizar
export function bindCarousels(root) {
  root.querySelectorAll('.post__media--car').forEach((car) => {
    if (car.dataset.bound) return; car.dataset.bound = '1';
    const dots = car.nextElementSibling?.querySelectorAll('i') || [];
    car.addEventListener('scroll', () => {
      const i = Math.round(car.scrollLeft / car.clientWidth);
      dots.forEach((d, k) => d.classList.toggle('is-on', k === i));
    }, { passive: true });
  });
}

// Mosaico (belleza, memes): cada foto o video es una pieza; el texto de la publicación va como nota
export function tilesHTML(posts, kicker) {
  return posts.flatMap((p) => (p.media || []).map((m) => (m.type === 'video'
    ? `<figure class="ptile ptile--video"><video src="${escapeHTML(m.url)}" ${m.poster ? `poster="${escapeHTML(m.poster)}"` : ''} muted loop playsinline preload="metadata"></video>${p.body ? `<figcaption>${escapeHTML(p.body)}</figcaption>` : ''}</figure>`
    : `<figure class="ptile" data-lb tabindex="0" role="button" aria-label="Ampliar" data-src="${escapeHTML(m.url)}" data-titulo="${escapeHTML((p.body || kicker).slice(0, 90))}" data-kicker="${escapeHTML(kicker)}" data-nota="${escapeHTML(p.body && p.body.length > 90 ? p.body : '')}" data-cursor="VER">
        <img src="${escapeHTML(m.url)}" alt="" loading="lazy" decoding="async" ${m.w && m.h ? `width="${m.w}" height="${m.h}"` : ''}>${p.body ? `<figcaption>${escapeHTML(p.body.slice(0, 120))}</figcaption>` : ''}</figure>`))).join('');
}

// Videos de los mosaicos: se reproducen en silencio solo mientras se ven
export function autoplayVideos(root) {
  const vids = root.querySelectorAll('.ptile video');
  if (!vids.length || !('IntersectionObserver' in window)) return () => {};
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: 0.4 });
  vids.forEach((v) => io.observe(v));
  return () => io.disconnect();
}
