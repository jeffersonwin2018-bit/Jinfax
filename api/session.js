// Inicio y cierre de sesión del panel /admin. Máximo 8 intentos fallidos cada 15 minutos por IP.
import { sql, json, isAdmin, makeSession, sessionCookie, passwordOk, ipOf, sameOrigin, configured } from './_lib.js';

export function GET(req) {
  return json({ admin: isAdmin(req), configured: configured() });
}

export async function POST(req) {
  if (!configured()) return json({ error: 'El panel aún no está configurado en Vercel.' }, 503);
  if (!sameOrigin(req)) return json({ error: 'Solicitud no permitida.' }, 403);
  const ip = ipOf(req);
  try {
    const [{ n }] = await sql`SELECT count(*)::int AS n FROM login_attempts WHERE ip = ${ip} AND ok = false AND at > now() - interval '15 minutes'`;
    if (n >= 8) return json({ error: 'Demasiados intentos. Espera 15 minutos.' }, 429);
  } catch { return json({ error: 'No se pudo conectar con la base de datos.' }, 500); }
  let pw = '';
  try { ({ password: pw } = await req.json()); } catch { /* cuerpo inválido */ }
  const ok = passwordOk(pw);
  await sql`INSERT INTO login_attempts (ip, ok) VALUES (${ip}, ${ok})`.catch(() => {});
  if (!ok) {
    await new Promise((r) => setTimeout(r, 700)); // frena los intentos automáticos
    return json({ error: 'Contraseña incorrecta.' }, 401);
  }
  const s = makeSession(30);
  return json({ admin: true }, 200, { 'set-cookie': sessionCookie(s.value, s.maxAge) });
}

export function DELETE(req) {
  if (!sameOrigin(req)) return json({ error: 'Solicitud no permitida.' }, 403);
  return json({ admin: false }, 200, { 'set-cookie': sessionCookie('', 0) });
}
