// Redes en la portada: detecta desde qué red llegó la visita (Facebook, Instagram, TikTok…)
// y le muestra primero las demás. La red de origen pasa al final, marcada «estás aquí».
import { $, $$ } from './util.js';

const NOMBRE = { facebook: 'Facebook', instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube', x: 'X', spotify: 'Spotify', whatsapp: 'WhatsApp' };

export function origen() {
  const ua = navigator.userAgent || '';
  const q = new URLSearchParams(location.search);
  const utm = (q.get('utm_source') || q.get('from') || '').toLowerCase();
  for (const k of Object.keys(NOMBRE)) if (utm.includes(k === 'x' ? 'twitter' : k) || utm === k || (k === 'facebook' && utm === 'fb') || (k === 'instagram' && utm === 'ig')) return k;
  if (q.has('fbclid') && !/Instagram/i.test(ua)) return 'facebook';
  if (/Instagram/i.test(ua)) return 'instagram';
  if (/FBAN|FBAV|FB_IAB|FBIOS|\[FB/i.test(ua)) return 'facebook';
  if (/musical_ly|Bytedance|TikTok/i.test(ua)) return 'tiktok';
  let ref = '';
  try { ref = new URL(document.referrer).hostname.replace(/^www\.|^m\.|^l\.|^lm\./, ''); } catch { /* sin referer */ }
  if (/facebook\.com|fb\.com|fb\.me/.test(ref)) return 'facebook';
  if (/instagram\.com/.test(ref)) return 'instagram';
  if (/tiktok\.com/.test(ref)) return 'tiktok';
  if (/youtube\.com|youtu\.be/.test(ref)) return 'youtube';
  if (/(^|\.)x\.com|t\.co|twitter\.com/.test(ref)) return 'x';
  if (/whatsapp|wa\.me/.test(ref)) return 'whatsapp';
  return null;
}

export function bindRedes(root = document) {
  const caja = $('[data-redes]', root);
  if (!caja || caja.dataset.on) return;
  caja.dataset.on = '1';
  const de = origen();
  const lista = $('.redes__grid', caja);
  const items = $$('.red', caja);
  if (de && NOMBRE[de]) {
    $('[data-redes-k]', caja).innerHTML = `Vienes de <b>${NOMBRE[de]}</b> · sígueme en las demás`;
    const propia = items.find((a) => a.dataset.red === de);
    if (propia) { propia.classList.add('is-aqui'); $('small', propia).textContent = 'Estás aquí'; lista.append(propia.parentElement); }
  }
  // la primera red que no es la de origen se lleva el brillo principal
  const top = $$('.red', caja).find((a) => !a.classList.contains('is-aqui'));
  top?.classList.add('is-top');
  $$('.red', caja).forEach((a, i) => a.style.setProperty('--i', i));
  caja.classList.add('is-listo');
}
