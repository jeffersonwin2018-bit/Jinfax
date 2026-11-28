// Utilidades compartidas del panel /admin (los archivos con "_" no son rutas en Vercel).
// Sesión: cookie HttpOnly firmada con HMAC (SESSION_SECRET + contraseña: si cambias la contraseña, se cierran todas las sesiones).
import crypto from 'node:crypto';
import { neon } from '@neondatabase/serverless';

export const sql = neon(process.env.DATABASE_URL || 'postgresql://x:x@localhost/x');

export const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
});

const COOKIE = 'jx_admin';
const secret = () => `${process.env.SESSION_SECRET || ''}::${process.env.ADMIN_PASSWORD || ''}`;
const sign = (p) => crypto.createHmac('sha256', secret()).update(p).digest('base64url');
const eq = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

export const configured = () => Boolean(process.env.SESSION_SECRET && process.env.ADMIN_PASSWORD && process.env.DATABASE_URL);

export function makeSession(days = 30) {
  const exp = Date.now() + days * 864e5;
  const p = `v1.${exp}`;
  return { value: `${p}.${sign(p)}`, maxAge: days * 86400 };
}
export const sessionCookie = (value, maxAge) => `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;

export function isAdmin(req) {
  if (!configured()) return false;
  const m = (req.headers.get('cookie') || '').match(/(?:^|;\s*)jx_admin=([^;]+)/);
  if (!m) return false;
  const [v, exp, sig] = decodeURIComponent(m[1]).split('.');
  if (v !== 'v1' || !exp || !sig || Number(exp) < Date.now()) return false;
  return eq(sig, sign(`v1.${exp}`));
}

// Las acciones que cambian datos exigen el encabezado x-jx y el mismo origen (protección CSRF además de SameSite=Strict)
export function sameOrigin(req) {
  if (req.headers.get('x-jx') !== '1') return false;
  const origin = req.headers.get('origin');
  if (!origin) return true;
  try { return new URL(origin).host === new URL(req.url).host; } catch { return false; }
}

export const passwordOk = (pw) => {
  const a = crypto.createHash('sha256').update(String(pw || '')).digest();
  const b = crypto.createHash('sha256').update(String(process.env.ADMIN_PASSWORD || '')).digest();
  return Boolean(process.env.ADMIN_PASSWORD) && crypto.timingSafeEqual(a, b);
};

export const ipOf = (req) => (req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'x').split(',')[0].trim();

// Solo se aceptan archivos subidos al almacenamiento propio (Vercel Blob)
export const isOwnBlob = (u) => {
  try { const x = new URL(u); return x.protocol === 'https:' && x.hostname.endsWith('.public.blob.vercel-storage.com'); } catch { return false; }
};

export const SECTIONS = ['feed', 'belleza', 'memes'];

export function cleanMedia(list) {
  if (!Array.isArray(list)) return [];
  return list.slice(0, 10).filter((m) => m && isOwnBlob(m.url) && (m.type === 'image' || m.type === 'video')).map((m) => ({
    url: m.url,
    type: m.type,
    w: Number.isFinite(+m.w) ? Math.round(+m.w) : null,
    h: Number.isFinite(+m.h) ? Math.round(+m.h) : null,
    poster: m.poster && isOwnBlob(m.poster) ? m.poster : null,
  }));
}

export const rowOut = (r) => ({
  id: Number(r.id), section: r.section, body: r.body, media: r.media || [], visibility: r.visibility,
  pinned: r.pinned, created_at: r.created_at, updated_at: r.updated_at,
});
