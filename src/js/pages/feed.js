// FEED: las publicaciones públicas del panel, de la más nueva a la más antigua (las fijadas primero).
import { $ } from '../util.js';
import { getPosts, postHTML, bindCarousels } from '../posts.js';

export function init(root) {
  getPosts('feed', 60).then((posts) => {
    if (!root.isConnected) return;
    const list = $('#feedList', root);
    if (!posts.length) { list.innerHTML = ''; $('#feedEmpty', root).hidden = false; return; }
    list.innerHTML = posts.map(postHTML).join('');
    bindCarousels(list);
    const fotos = posts.reduce((n, p) => n + p.media.filter((m) => m.type === 'image').length, 0);
    const videos = posts.reduce((n, p) => n + p.media.filter((m) => m.type === 'video').length, 0);
    $('#feedStats', root).insertAdjacentHTML('beforeend', `<span>${posts.length} publicaciones · ${fotos} fotos · ${videos} videos</span>`);
    const first = posts.find((p) => p.media.some((m) => m.type === 'image'));
    if (first) { const img = $('.feed-cover img', root); img.src = first.media.find((m) => m.type === 'image').url; }
  });
  return () => {};
}
