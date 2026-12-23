// INSPIRACIÓN: cabecera tipo playlist, comparador antes/después con grades, carrusel de ideas y galería.
import { getPosts, tilesHTML, autoplayVideos } from '../posts.js';
import { $, $$, getJSON, buzz, escapeHTML } from '../util.js';
import { crearCollage } from '../collage.js';
import { renderMasonry, openLightbox } from '../lightbox.js';

export function init(root) {
  const off = [];
  const on = (el, ev, fn, o) => { el.addEventListener(ev, fn, o); off.push(() => el.removeEventListener(ev, fn, o)); };

  off.push(crearCollage($('#inspHero', root)));

  /* ---------- Comparador ---------- */
  const cmp = $('#compare', root), handle = $('#compareHandle', root);
  let pos = 50, dragging = false;
  const setPos = (p) => { pos = Math.max(0, Math.min(100, p)); cmp.style.setProperty('--pos', `${pos}%`); handle.setAttribute('aria-valuenow', String(Math.round(pos))); };
  const fromEvent = (x) => { const r = cmp.getBoundingClientRect(); setPos(((x - r.left) / r.width) * 100); };
  on(cmp, 'pointerdown', (e) => { dragging = true; cmp.setPointerCapture?.(e.pointerId); fromEvent(e.clientX); });
  on(cmp, 'pointermove', (e) => { if (dragging || e.pointerType === 'mouse') fromEvent(e.clientX); });
  on(cmp, 'pointerup', () => { dragging = false; });
  on(cmp, 'pointercancel', () => { dragging = false; });
  on(handle, 'keydown', (e) => { if (e.key === 'ArrowLeft') setPos(pos - 5); if (e.key === 'ArrowRight') setPos(pos + 5); });
  // Pequeña animación inicial para que se entienda que se puede arrastrar
  const intro = new IntersectionObserver((es) => {
    if (!es[0].isIntersecting) return; intro.disconnect();
    const t0 = performance.now();
    const anim = (t) => { const p = (t - t0) / 1600; if (p > 1 || dragging) return; setPos(50 + Math.sin(p * Math.PI * 2) * 22 * (1 - p)); requestAnimationFrame(anim); };
    requestAnimationFrame(anim);
  }, { threshold: 0.6 });
  intro.observe(cmp); off.push(() => intro.disconnect());

  getJSON('/assets/data/inspiracion.json').then((data) => {
    if (!root.isConnected) return;
    $('#inspStats', root).insertAdjacentHTML('beforeend', `<span>${data.grades.length} grades · ${data.ideas.length} ideas · <b data-gal-count>${data.galeria.length}</b> referencias</span>`);

    /* Grades: miniaturas con la foto real de cada grade */
    const after = $('#compareAfter', root), tag = $('#compareTag', root), note = $('#gradeNote', root), wrap = $('#grades', root);
    wrap.innerHTML = data.grades.map((g, i) => `<li><button class="grade-tile" type="button" data-id="${g.id}" aria-pressed="${i === 0}">
      <img src="/assets/inspiracion/grades/${g.id}.webp" alt="" decoding="async"><span>${escapeHTML(g.nombre)}</span></button></li>`).join('');
    note.textContent = data.grades[0].nota;
    on(wrap, 'click', (e) => {
      const b = e.target.closest('.grade-tile'); if (!b || b.getAttribute('aria-pressed') === 'true') return;
      const g = data.grades.find((x) => x.id === b.dataset.id);
      $$('.grade-tile', wrap).forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
      after.style.opacity = '0';
      setTimeout(() => { after.src = `/assets/inspiracion/grades/${g.id}.webp`; after.onload = () => { after.style.opacity = '1'; }; }, 180);
      tag.textContent = g.nombre; note.textContent = g.nota; buzz(6);
    });

    /* Ideas: carrusel de tarjetas; la "portada" es la paleta de la toma */
    const ideas = $('#ideas', root);
    ideas.innerHTML = data.ideas.map((it, i) => `
      <li class="idea" data-i="${i}">
        <div class="idea__art" style="--c1:${it.paleta[0]};--c2:${it.paleta[1]};--c3:${it.paleta[2]};--c4:${it.paleta[3] || it.paleta[2]}">${it.ref ? `<img class="idea__ref" src="${it.ref}" alt="" loading="lazy" decoding="async">` : ''}
          <span class="idea__num">${String(i + 1).padStart(2, '0')}</span>
          <div class="idea__palette">${it.paleta.map((c) => `<i style="background:${c}" title="${c}"></i>`).join('')}</div>
        </div>
        <h3>${escapeHTML(it.titulo)}</h3>
        <p>${escapeHTML(it.texto)}</p>
        <div class="idea__specs">${it.specs.map((x) => `<span>${escapeHTML(x)}</span>`).join('')}</div>
      </li>`).join('');
    $('#ideasMeta', root).textContent = `${data.ideas.length} ideas con ajustes de cámara y paleta`;
    on($('#inspShuffle', root), 'click', () => {
      const cards = $$('.idea', ideas), k = Math.floor(Math.random() * cards.length);
      cards.forEach((c, j) => c.classList.toggle('is-picked', j === k));
      ideas.closest('.section').scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => ideas.scrollTo({ left: cards[k].offsetLeft - ideas.offsetLeft - 16, behavior: 'smooth' }), 350);
      buzz([8, 30, 8]);
    });

    /* Galería: mis fotos + looks + todo el Universo, con filtros */
    let gal = data.galeria.map((g) => ({ ...g, kicker: g.kicker || 'Mis fotos' }));
    let shown = gal;
    const chips = $('#galChips', root), grid = $('#gallery', root);
    const renderGal = () => {
      const labels = ['Todo', ...new Set(gal.map((g) => g.kicker))];
      chips.innerHTML = labels.map((l, i) => `<button class="chip" type="button" role="tab" data-k="${escapeHTML(l)}" aria-selected="${i === 0}">${escapeHTML(l)}<small>${l === 'Todo' ? gal.length : gal.filter((g) => g.kicker === l).length}</small></button>`).join('');
      shown = gal; renderMasonry(grid, shown);
      const cnt = $('[data-gal-count]', root); if (cnt) cnt.textContent = String(gal.length);
    };
    on(chips, 'click', (e) => {
      const c = e.target.closest('.chip'); if (!c) return;
      $$('.chip', chips).forEach((x) => x.setAttribute('aria-selected', String(x === c)));
      shown = c.dataset.k === 'Todo' ? gal : gal.filter((g) => g.kicker === c.dataset.k);
      renderMasonry(grid, shown); buzz(5);
    });
    renderGal();
    getJSON('/assets/data/universo.json').then((u) => {
      if (!root.isConnected) return;
      const cats = Object.fromEntries(u.categorias.map((c) => [c.id, c.label]));
      const seen = new Set(gal.map((g) => g.src));
      gal = gal.concat(u.imagenes.filter((im) => !seen.has(im.src)).map((im) => ({ src: im.src, w: im.w, h: im.h, titulo: im.titulo, autor: im.autor, nota: im.nota, kicker: im.cat === 'estilo' ? 'Look' : cats[im.cat] })));
      renderGal();
    }).catch(() => {});
    on($('#inspPlay', root), 'click', () => shown.length && openLightbox(shown, 0));
  }).catch(() => { $('#ideas', root).textContent = 'No se pudieron cargar las ideas.'; });

  /* Belleza: lo que publicas desde tu panel */
  getPosts('belleza', 60).then((posts) => {
    if (!root.isConnected || !posts.some((p) => p.media.length)) return;
    const grid = $('#bellezaGrid', root);
    grid.innerHTML = tilesHTML(posts, 'Belleza');
    $('#belleza', root).hidden = false;
    off.push(autoplayVideos(grid));
  });

  return () => off.forEach((f) => f());
}
