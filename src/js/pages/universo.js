// UNIVERSO: moodboard personal. Héroe con niebla y paralaje, carrusel de arquetipos,
// galería filtrable con inclinación 3D y lightbox con la nota de cada imagen.
import { $, $$, getJSON, buzz, escapeHTML, reduced, finePointer, lerp } from '../util.js';
import { onFrame } from '../loop.js';
import { openLightbox } from '../lightbox.js';
import { scan } from '../fx.js';

export function init(root) {
  const off = [];
  const on = (el, ev, fn, o) => { el.addEventListener(ev, fn, o); off.push(() => el.removeEventListener(ev, fn, o)); };

  /* ---------- Héroe: paralaje con el scroll y el cursor ---------- */
  const hero = $('#uvHero', root), media = $('#uvMedia', root);
  const p = { y: 0, mx: 0, my: 0, tx: 0, ty: 0 };
  if (!reduced) {
    if (finePointer) on(hero, 'pointermove', (e) => { p.tx = (e.clientX / innerWidth - 0.5) * -16; p.ty = (e.clientY / innerHeight - 0.5) * -10; });
    off.push(onFrame(() => {
      const y = scrollY; if (y > innerHeight * 1.2) return;
      p.mx = lerp(p.mx, p.tx, 0.08); p.my = lerp(p.my, p.ty, 0.08);
      media.style.transform = `translate3d(${p.mx.toFixed(1)}px, ${(y * 0.28 + p.my).toFixed(1)}px, 0)`;
      hero.style.setProperty('--fade', Math.min(1, y / (innerHeight * 0.8)).toFixed(3));
    }));
  }

  getJSON('/assets/data/universo.json').then((data) => {
    if (!root.isConnected) return;
    const cats = Object.fromEntries(data.categorias.map((c) => [c.id, c.label]));
    const all = data.imagenes.map((it) => ({ ...it, kicker: cats[it.cat] || '' }));
    const byId = Object.fromEntries(all.map((it) => [it.id, it]));
    let visible = all;

    $('#uvStats', root).insertAdjacentHTML('beforeend', `<span>${all.length} imágenes · ${data.categorias.length} capas · ${data.arquetipos.length} arquetipos</span>`);

    /* ---------- Arquetipos ---------- */
    const arch = $('#uvArch', root);
    arch.innerHTML = data.arquetipos.map((a, i) => {
      const it = byId[a.id]; if (!it) return '';
      return `<li class="arch reveal-card" style="--d:${i}">
        <button class="arch__btn" type="button" data-id="${it.id}" aria-label="${escapeHTML(`${a.virtud}: ${it.titulo}`)}" data-cursor="VER">
          <span class="arch__img"><img src="${it.src}" alt="" width="${it.w}" height="${it.h}" loading="lazy" decoding="async"></span>
          <span class="arch__n">${String(i + 1).padStart(2, '0')}</span>
          <span class="arch__txt"><strong>${escapeHTML(a.virtud)}</strong><span>${escapeHTML(it.titulo)}</span><em>${escapeHTML(it.nota)}</em></span>
        </button></li>`;
    }).join('');
    on(arch, 'click', (e) => {
      const b = e.target.closest('.arch__btn'); if (!b) return;
      const list = data.arquetipos.map((a) => byId[a.id]).filter(Boolean);
      openLightbox(list, list.findIndex((x) => x.id === b.dataset.id)); buzz(6);
    });
    // Las tarjetas del carrusel se revelan con el mismo sistema que el resto del sitio
    scan(arch);

    /* ---------- Filtros ---------- */
    const chips = $('#uvChips', root), grid = $('#uvGrid', root);
    const count = (id) => all.filter((it) => it.cat === id).length;
    chips.innerHTML = [{ id: 'all', label: 'Todo' }, ...data.categorias].map((c, i) =>
      `<button class="chip" type="button" role="tab" data-cat="${c.id}" aria-selected="${i === 0}">${escapeHTML(c.label)}<small>${c.id === 'all' ? all.length : count(c.id)}</small></button>`).join('');

    /* ---------- Galería ---------- */
    grid.innerHTML = all.map((it, i) => `
      <figure class="uv-card" data-i="${i}" data-cat="${it.cat}" id="img-${it.id}" tabindex="0" role="button" aria-label="${escapeHTML(`Ver ${it.titulo}`)}">
        <div class="uv-card__in">
          <img src="${it.src}" alt="${escapeHTML(it.titulo)}" width="${it.w}" height="${it.h}" loading="lazy" decoding="async">
          <figcaption><span class="uv-card__k">${escapeHTML(it.kicker)}</span><strong>${escapeHTML(it.titulo)}</strong>${it.autor ? `<small>${escapeHTML(it.autor)}</small>` : ''}<em>${escapeHTML(it.nota)}</em></figcaption>
        </div>
      </figure>`).join('');
    $$('img', grid).forEach((img) => { if (img.complete && img.naturalWidth) img.classList.add('is-loaded'); else img.addEventListener('load', () => img.classList.add('is-loaded'), { once: true }); });

    const setCat = (cat) => {
      $$('.chip', chips).forEach((c) => c.setAttribute('aria-selected', String(c.dataset.cat === cat)));
      visible = cat === 'all' ? all : all.filter((it) => it.cat === cat);
      let k = 0;
      $$('.uv-card', grid).forEach((f) => {
        const show = cat === 'all' || f.dataset.cat === cat;
        f.classList.toggle('is-hidden', !show);
        if (show) { f.classList.remove('is-entering'); void f.offsetWidth; f.style.setProperty('--k', k++); f.classList.add('is-entering'); }
      });
      $('#uvMeta', root).textContent = cat === 'all' ? 'Filtra por capa y toca una imagen para leer su nota' : `${visible.length} en ${cats[cat]}`;
    };
    on(chips, 'click', (e) => {
      const c = e.target.closest('.chip'); if (!c || c.getAttribute('aria-selected') === 'true') return;
      setCat(c.dataset.cat); buzz(5);
      const sec = grid.closest('.section'); if (sec.getBoundingClientRect().top < 0) sec.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    });

    const openAt = (it) => { openLightbox(visible, Math.max(0, visible.indexOf(it))); buzz(6); };
    on(grid, 'click', (e) => { const f = e.target.closest('.uv-card'); if (f) openAt(all[+f.dataset.i]); });
    on(grid, 'keydown', (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; const f = e.target.closest('.uv-card'); if (f) { e.preventDefault(); openAt(all[+f.dataset.i]); } });

    /* Inclinación 3D + brillo que sigue al cursor */
    if (finePointer && !reduced) {
      on(grid, 'pointermove', (e) => {
        const f = e.target.closest('.uv-card'); if (!f) return;
        const r = f.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        f.style.setProperty('--rx', `${((0.5 - y) * 9).toFixed(2)}deg`); f.style.setProperty('--ry', `${((x - 0.5) * 11).toFixed(2)}deg`);
        f.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`); f.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
      });
      on(grid, 'pointerout', (e) => {
        const f = e.target.closest('.uv-card'); if (!f || f.contains(e.relatedTarget)) return;
        f.style.setProperty('--rx', '0deg'); f.style.setProperty('--ry', '0deg');
      });
    }

    on($('#uvPlay', root), 'click', () => { openLightbox(visible, 0); buzz(8); });
    on($('#uvShuffle', root), 'click', () => { openLightbox(visible, Math.floor(Math.random() * visible.length)); buzz([8, 30, 8]); });

    // Enlace directo: /universo/#escenario abre esa imagen
    const id = decodeURIComponent(location.hash.slice(1));
    if (byId[id]) setTimeout(() => root.isConnected && openLightbox(visible, visible.indexOf(byId[id])), 500);
  }).catch(() => { $('#uvGrid', root).textContent = 'No se pudo cargar el universo. Recarga la página.'; });

  return () => off.forEach((f) => f());
}
