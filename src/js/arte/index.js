// Taller del grabador: coloca el arte propio en cada página.
import { $, $$ } from '../util.js';
import { montarSello } from './sellos.js';
import { montarNocturno } from './nocturno.js';
import { montarMesa } from './mesa.js';
import { astrolabio, orla } from './vectores.js';

const RUTA = { '/musica/': 'musica', '/inspiracion/': 'inspiracion', '/baje-de-pepa/': 'baje', '/filosofia/': 'filosofia', '/universo/': 'universo', '/feed/': 'feed' };

const sello = (nombre, clase) => {
  const s = document.createElement('span');
  s.className = `sello ${clase}`; s.dataset.sello = nombre; s.setAttribute('aria-hidden', 'true');
  return s;
};

const ioOrla = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('is-in'); ioOrla.unobserve(e.target); }
}), { threshold: 0.6 });

export function bindArte(root = document) {
  // sello grande en la cabecera de cada mundo
  const head = root.querySelector?.('.pl-hero, .uv-hero');
  if (head && root.dataset?.page && root.dataset.page !== 'home' && !head.querySelector('.sello')) head.append(sello(root.dataset.page, 'sello--cabecera'));
  // sello pequeño en cada fila del índice del inicio
  $$('.index__row', root).forEach((row) => {
    const n = RUTA[row.getAttribute('href')];
    if (n && !row.querySelector('.sello')) row.append(sello(n, 'sello--fila'));
  });
  $$('[data-sello]', root).forEach((el) => { if (!el._pieza) montarSello(el); });
  // el nocturno vive fuera de <main> y se escanea él mismo, por eso también se mira la raíz
  [...(root.matches?.('[data-nocturno]') ? [root] : []), ...$$('[data-nocturno]', root)].forEach((el) => { if (!el.dataset.on) { el.dataset.on = '1'; montarNocturno(el); } });
  $$('[data-mesa]', root).forEach((el) => { if (!el.dataset.on) { el.dataset.on = '1'; montarMesa(el); } });
  const hero = $('.hero', root);
  if (hero && !hero.querySelector('.astro')) astrolabio(hero);
  $$('.section__head', root).forEach((h) => { if (!h.querySelector('.orla')) { const o = orla(); h.append(o); ioOrla.observe(o); } });
}
