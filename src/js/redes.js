// Detecta desde qué red llegó la visita (Facebook, Instagram, TikTok…). El tambor de la portada
// muestra esa bala percutida («estás aquí») y empieza por las demás.
const REDES = ['facebook', 'instagram', 'tiktok', 'youtube', 'x', 'spotify', 'whatsapp'];

export function origen() {
  const ua = navigator.userAgent || '';
  const q = new URLSearchParams(location.search);
  const utm = (q.get('utm_source') || q.get('from') || '').toLowerCase();
  const alias = { fb: 'facebook', ig: 'instagram', twitter: 'x', yt: 'youtube', wa: 'whatsapp' };
  if (utm) { const k = alias[utm] || REDES.find((r) => utm.includes(r)); if (k) return k; }
  if (/Instagram/i.test(ua)) return 'instagram';
  if (/FBAN|FBAV|FB_IAB|FBIOS|\[FB/i.test(ua) || q.has('fbclid')) return 'facebook';
  if (/musical_ly|Bytedance|TikTok/i.test(ua)) return 'tiktok';
  let ref = '';
  try { ref = new URL(document.referrer).hostname.replace(/^(www|m|l|lm)\./, ''); } catch { /* sin referer */ }
  if (/facebook\.com|fb\.com|fb\.me/.test(ref)) return 'facebook';
  if (/instagram\.com/.test(ref)) return 'instagram';
  if (/tiktok\.com/.test(ref)) return 'tiktok';
  if (/youtube\.com|youtu\.be/.test(ref)) return 'youtube';
  if (/(^|\.)x\.com$|^t\.co$|twitter\.com/.test(ref)) return 'x';
  return null;
}
