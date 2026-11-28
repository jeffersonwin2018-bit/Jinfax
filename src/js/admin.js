// Panel de JinfaX: publicar fotos, videos y textos en el feed, en Belleza o en Memes; decidir qué es público.
import { upload } from '@vercel/blob/client';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SEC = { feed: 'Feed', belleza: 'Belleza', memes: 'Memes' };
const HINT = { feed: 'Aparece en el inicio y en la página Feed.', belleza: 'Aparece al final de Inspiración, en la sección Belleza.', memes: 'Aparece en Baje de pepa, en la pestaña Memes.' };
const PH = { feed: 'Escribe algo…', belleza: '¿Qué te pareció hermoso? (opcional)', memes: 'Texto del meme (opcional)' };

let toastT;
function toast(msg, ms = 2800) { const t = $('#toast'); t.textContent = msg; t.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-on'), ms); }

async function api(path, { method = 'GET', body } = {}) {
  const r = await fetch(path, { method, headers: { 'content-type': 'application/json', 'x-jx': '1' }, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin' });
  let data = {}; try { data = await r.json(); } catch { /* sin cuerpo */ }
  if (!r.ok) throw Object.assign(new Error(data.error || `Error ${r.status}`), { status: r.status });
  return data;
}

/* ---------------- Sesión ---------------- */
async function boot() {
  try {
    const s = await api('/api/session/');
    if (!s.configured) { showLogin('El panel todavía no está configurado en Vercel.'); return; }
    if (s.admin) showApp(); else showLogin();
  } catch { showLogin('No se pudo conectar. Revisa tu internet y recarga.'); }
}
function showLogin(msg = '') { $('#app').hidden = true; $('#login').hidden = false; $('#loginError').textContent = msg; setTimeout(() => $('#loginPass').focus(), 50); }
function showApp() { $('#login').hidden = true; $('#app').hidden = false; loadPosts(); }

$('#showPass').addEventListener('click', () => { const i = $('#loginPass'); const v = i.type === 'password'; i.type = v ? 'text' : 'password'; $('#showPass').textContent = v ? 'ocultar' : 'ver'; });
$('#loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = $('#loginBtn'); btn.disabled = true; btn.textContent = 'Entrando…'; $('#loginError').textContent = '';
  try { await api('/api/session/', { method: 'POST', body: { password: $('#loginPass').value } }); $('#loginPass').value = ''; showApp(); toast('Bienvenido de vuelta ✦'); }
  catch (err) { $('#loginError').textContent = err.message; $('#loginPass').select(); }
  finally { btn.disabled = false; btn.textContent = 'Entrar'; }
});
$('#logout').addEventListener('click', async () => { await api('/api/session/', { method: 'DELETE' }).catch(() => {}); showLogin(); });

/* ---------------- Crear publicación ---------------- */
let section = 'feed';
let items = []; // { id, file, kind, url (preview), w, h }
const setSection = (s) => {
  section = s;
  $$('#secSeg button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.sec === s)));
  $('#secHint').textContent = HINT[s]; $('#body').placeholder = PH[s];
};
$('#secSeg').addEventListener('click', (e) => { const b = e.target.closest('[data-sec]'); if (b) setSection(b.dataset.sec); });
const setVis = () => {
  const pub = $('#isPublic').checked;
  $('#visLabel').textContent = pub ? 'Público' : 'Solo yo';
  $('#visHint').textContent = pub ? 'Lo verá todo el que entre a tu página' : 'Queda guardado y solo tú lo ves aquí';
};
$('#isPublic').addEventListener('change', setVis);
const body = $('#body');
body.addEventListener('input', () => { body.style.height = 'auto'; body.style.height = `${Math.min(body.scrollHeight, 360)}px`; });

const loadImage = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
const videoMeta = (src) => new Promise((res) => {
  const v = document.createElement('video'); v.preload = 'metadata'; v.muted = true; v.playsInline = true; v.src = src;
  v.onloadedmetadata = () => { v.currentTime = Math.min(0.5, (v.duration || 1) / 3); };
  v.onseeked = () => {
    const c = document.createElement('canvas'); const s = Math.min(1, 1280 / Math.max(v.videoWidth, v.videoHeight));
    c.width = Math.round(v.videoWidth * s); c.height = Math.round(v.videoHeight * s);
    try { c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); c.toBlob((b) => res({ w: v.videoWidth, h: v.videoHeight, poster: b }), 'image/jpeg', 0.82); }
    catch { res({ w: v.videoWidth, h: v.videoHeight, poster: null }); }
  };
  v.onerror = () => res({ w: null, h: null, poster: null });
  setTimeout(() => res({ w: v.videoWidth || null, h: v.videoHeight || null, poster: null }), 8000);
});
// Fotos: se reducen a 2000 px y se guardan en JPEG de buena calidad (los GIF quedan tal cual para no perder la animación)
async function prepareImage(file) {
  const url = URL.createObjectURL(file);
  const img = await loadImage(url);
  if (file.type === 'image/gif') return { blob: file, w: img.naturalWidth, h: img.naturalHeight, ext: 'gif' };
  const s = Math.min(1, 2000 / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.86));
  URL.revokeObjectURL(url);
  return { blob: blob || file, w: c.width, h: c.height, ext: 'jpg' };
}

function renderMedia() {
  $('#mediaGrid').innerHTML = items.map((it) => `
    <div class="ad-thumb" data-id="${it.id}">
      ${it.kind === 'video' ? `<video src="${it.url}" muted playsinline preload="metadata"></video><span class="ad-thumb__tag">video</span>` : `<img src="${it.url}" alt="">`}
      <button type="button" class="ad-thumb__x" aria-label="Quitar"><svg><use href="#i-close"/></svg></button>
    </div>`).join('');
  $('#drop').classList.toggle('is-compact', items.length > 0);
}
$('#mediaGrid').addEventListener('click', (e) => {
  const x = e.target.closest('.ad-thumb__x'); if (!x) return;
  const id = x.closest('.ad-thumb').dataset.id;
  const it = items.find((i) => i.id === id); if (it) URL.revokeObjectURL(it.url);
  items = items.filter((i) => i.id !== id); renderMedia();
});
$('#files').addEventListener('change', (e) => {
  const files = [...e.target.files];
  for (const f of files) {
    if (items.length >= 10) { toast('Máximo 10 archivos por publicación'); break; }
    const kind = f.type.startsWith('video/') ? 'video' : f.type.startsWith('image/') ? 'image' : null;
    if (!kind) { toast(`${f.name}: formato no admitido`); continue; }
    if (f.size > 200 * 1024 * 1024) { toast(`${f.name}: pesa más de 200 MB`); continue; }
    items.push({ id: Math.random().toString(36).slice(2), file: f, kind, url: URL.createObjectURL(f) });
  }
  e.target.value = ''; renderMedia();
});

function setProgress(p, txt) {
  $('#progress').hidden = p == null;
  if (p == null) return;
  $('#progressBar').style.transform = `scaleX(${Math.max(0.02, Math.min(1, p))})`;
  $('#progressTxt').textContent = txt || '';
}

$('#composer').addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = body.value.trim();
  if (!text && !items.length) { toast('Escribe algo o agrega una foto o video'); return; }
  const btn = $('#publish'); btn.disabled = true;
  try {
    const media = [];
    // Pesos para la barra de progreso total
    const total = items.reduce((s, it) => s + it.file.size, 0) || 1;
    let done = 0;
    for (const [n, it] of items.entries()) {
      setProgress(done / total, `Subiendo ${n + 1} de ${items.length}…`);
      const stamp = Date.now();
      if (it.kind === 'image') {
        const p = await prepareImage(it.file);
        const r = await upload(`jinfax/${section}/${stamp}.${p.ext}`, p.blob, { access: 'public', handleUploadUrl: '/api/upload/', contentType: p.ext === 'gif' ? 'image/gif' : 'image/jpeg',
          onUploadProgress: (ev) => setProgress((done + ev.loaded * (it.file.size / (p.blob.size || 1))) / total, `Subiendo ${n + 1} de ${items.length}…`) });
        media.push({ url: r.url, type: 'image', w: p.w, h: p.h });
      } else {
        const meta = await videoMeta(it.url);
        let poster = null;
        if (meta.poster) poster = (await upload(`jinfax/${section}/${stamp}-poster.jpg`, meta.poster, { access: 'public', handleUploadUrl: '/api/upload/', contentType: 'image/jpeg' })).url;
        const ext = (it.file.name.split('.').pop() || 'mp4').toLowerCase().replace(/[^a-z0-9]/g, '') || 'mp4';
        const r = await upload(`jinfax/${section}/${stamp}.${ext}`, it.file, { access: 'public', handleUploadUrl: '/api/upload/', contentType: it.file.type || 'video/mp4', multipart: it.file.size > 8 * 1024 * 1024,
          onUploadProgress: (ev) => setProgress((done + ev.loaded) / total, `Subiendo video ${n + 1} de ${items.length}…`) });
        media.push({ url: r.url, type: 'video', w: meta.w, h: meta.h, poster });
      }
      done += it.file.size;
    }
    setProgress(1, 'Publicando…');
    const { post } = await api('/api/posts/', { method: 'POST', body: { section, body: text, media, visibility: $('#isPublic').checked ? 'public' : 'private' } });
    posts.unshift(post); renderPosts();
    items.forEach((it) => URL.revokeObjectURL(it.url)); items = []; renderMedia();
    body.value = ''; body.style.height = '';
    toast(post.visibility === 'public' ? `Publicado en ${SEC[post.section]} ✦` : 'Guardado solo para ti ✦');
  } catch (err) {
    if (err.status === 401) { showLogin('Tu sesión expiró. Vuelve a entrar.'); return; }
    toast(`No se pudo publicar: ${err.message}`, 4500);
  } finally { btn.disabled = false; setProgress(null); }
});

/* ---------------- Mis publicaciones ---------------- */
let posts = [], filter = 'all';
const ago = (d) => {
  const s = (Date.now() - new Date(d)) / 1000;
  if (s < 60) return 'ahora'; if (s < 3600) return `hace ${Math.floor(s / 60)} min`; if (s < 86400) return `hace ${Math.floor(s / 3600)} h`;
  return new Date(d).toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' });
};
async function loadPosts() {
  try { ({ posts } = await api('/api/posts/?all=1&limit=60')); renderPosts(); }
  catch (err) { if (err.status === 401) showLogin(); else toast('No se pudieron cargar tus publicaciones'); }
}
function renderPosts() {
  const list = posts.filter((p) => filter === 'all' || (filter === 'private' ? p.visibility === 'private' : p.section === filter));
  const pub = posts.filter((p) => p.visibility === 'public').length;
  $('#stats').innerHTML = `<b>${posts.length}</b> publicaciones · <b>${pub}</b> públicas · <b>${posts.length - pub}</b> solo para ti`;
  $('#empty').hidden = list.length > 0;
  $('#posts').innerHTML = list.map((p) => `
    <li class="ad-post${p.visibility === 'private' ? ' is-private' : ''}" data-id="${p.id}">
      ${p.media.length ? `<div class="ad-post__media">${p.media.map((m) => m.type === 'video' ? `<video src="${esc(m.url)}" ${m.poster ? `poster="${esc(m.poster)}"` : ''} muted playsinline preload="metadata" controls></video>` : `<img src="${esc(m.url)}" alt="" loading="lazy">`).join('')}</div>` : ''}
      <div class="ad-post__body">
        <div class="ad-post__meta"><span class="ad-tag ad-tag--${p.section}">${SEC[p.section]}</span>${p.pinned ? '<span class="ad-tag">Fijado</span>' : ''}<time>${ago(p.created_at)}</time></div>
        <p class="ad-post__text" data-text>${esc(p.body) || '<i>Sin texto</i>'}</p>
        <div class="ad-post__actions">
          <label class="ad-switch ad-switch--sm"><input type="checkbox" data-act="vis" ${p.visibility === 'public' ? 'checked' : ''}><span class="ad-switch__ui"></span><span class="ad-switch__txt"><b>${p.visibility === 'public' ? 'Público' : 'Solo yo'}</b></span></label>
          <button type="button" class="ad-ibtn" data-act="pin" aria-label="${p.pinned ? 'Desfijar' : 'Fijar arriba'}" title="${p.pinned ? 'Desfijar' : 'Fijar arriba'}" aria-pressed="${p.pinned}"><svg><use href="#i-arrow"/></svg></button>
          <button type="button" class="ad-ibtn" data-act="edit" aria-label="Editar texto" title="Editar texto"><svg><use href="#i-copy"/></svg></button>
          <select class="ad-move" data-act="move" aria-label="Mover a otra sección">${Object.entries(SEC).map(([k, v]) => `<option value="${k}" ${k === p.section ? 'selected' : ''}>${v}</option>`).join('')}</select>
          <button type="button" class="ad-ibtn ad-ibtn--danger" data-act="del" aria-label="Borrar" title="Borrar"><svg><use href="#i-close"/></svg></button>
        </div>
      </div>
    </li>`).join('');
}
$('#filters').addEventListener('click', (e) => {
  const b = e.target.closest('[data-f]'); if (!b) return;
  filter = b.dataset.f; $$('#filters button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); renderPosts();
});
const patch = async (id, data) => {
  const { post } = await api('/api/posts/', { method: 'PATCH', body: { id, ...data } });
  posts = posts.map((p) => (p.id === id ? post : p)); renderPosts(); return post;
};
function confirmDel(text) {
  const d = $('#confirm'); $('#confirmTxt').textContent = text;
  return new Promise((res) => {
    const done = (v) => { d.close(); $('#confirmYes').onclick = null; $('#confirmNo').onclick = null; res(v); };
    $('#confirmYes').onclick = () => done(true); $('#confirmNo').onclick = () => done(false);
    if (d.showModal) d.showModal(); else res(window.confirm(text));
  });
}
$('#posts').addEventListener('change', async (e) => {
  const li = e.target.closest('.ad-post'); if (!li) return; const id = Number(li.dataset.id);
  try {
    if (e.target.dataset.act === 'vis') { const p = await patch(id, { visibility: e.target.checked ? 'public' : 'private' }); toast(p.visibility === 'public' ? 'Ahora es público' : 'Ahora solo lo ves tú'); }
    if (e.target.dataset.act === 'move') { const p = await patch(id, { section: e.target.value }); toast(`Movido a ${SEC[p.section]}`); }
  } catch (err) { toast(err.message); loadPosts(); }
});
$('#posts').addEventListener('click', async (e) => {
  const b = e.target.closest('button[data-act]'); if (!b) return;
  const li = b.closest('.ad-post'); const id = Number(li.dataset.id); const p = posts.find((x) => x.id === id);
  try {
    if (b.dataset.act === 'pin') { await patch(id, { pinned: !p.pinned }); toast(p.pinned ? 'Desfijado' : 'Fijado arriba'); }
    if (b.dataset.act === 'del') {
      if (!(await confirmDel('¿Borrar esta publicación? También se borran sus fotos y videos. No se puede deshacer.'))) return;
      await api(`/api/posts/?id=${id}`, { method: 'DELETE' }); posts = posts.filter((x) => x.id !== id); renderPosts(); toast('Borrado');
    }
    if (b.dataset.act === 'edit') {
      const t = li.querySelector('[data-text]');
      if (li.classList.contains('is-editing')) return;
      li.classList.add('is-editing');
      t.outerHTML = `<div class="ad-edit"><textarea rows="3" maxlength="5000">${esc(p.body)}</textarea><div><button type="button" class="ad-btn" data-edit="cancel">Cancelar</button><button type="button" class="ad-btn ad-btn--solid" data-edit="save">Guardar</button></div></div>`;
      li.querySelector('.ad-edit textarea').focus();
    }
  } catch (err) { toast(err.message); }
});
$('#posts').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-edit]'); if (!b) return;
  const li = b.closest('.ad-post'); const id = Number(li.dataset.id);
  if (b.dataset.edit === 'cancel') { renderPosts(); return; }
  try { await patch(id, { body: li.querySelector('.ad-edit textarea').value }); toast('Texto actualizado'); } catch (err) { toast(err.message); }
});

setSection('feed'); setVis(); boot();
