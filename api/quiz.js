// Quiz de cultura: registra cada participación (nombre + puntaje) y devuelve el ranking.
// GET  /api/quiz/            → top 10 de siempre y las 8 participaciones más recientes
// POST /api/quiz/ {name, score, correct, total, category}
import crypto from 'node:crypto';
import { sql, json, ipOf } from './_lib.js';

const CATS = ['mixto', 'historia', 'arte', 'musica', 'filosofia', 'ciencia', 'geografia', 'cine'];
const MAX_POR_PREGUNTA = 200; // 100 por acertar + hasta 100 por rapidez (sin contar racha)
const hits = new Map();
const limitado = (ip) => {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 10 * 60_000);
  arr.push(now); hits.set(ip, arr);
  return arr.length > 12; // máximo 12 envíos cada 10 minutos por IP
};
const limpio = (s) => String(s || '').normalize('NFC').replace(/[<>"'`\\\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20);

export async function GET() {
  try {
    const top = await sql`SELECT name, score, correct, total, grade, category, created_at FROM quiz_results ORDER BY score DESC, created_at ASC LIMIT 10`;
    const recientes = await sql`SELECT name, score, grade, category, created_at FROM quiz_results ORDER BY created_at DESC LIMIT 8`;
    const [{ n }] = await sql`SELECT count(*)::int AS n FROM quiz_results`;
    return json({ top, recientes, total: n }, 200, { 'cache-control': 'public, max-age=0, s-maxage=5, stale-while-revalidate=30' });
  } catch {
    return json({ top: [], recientes: [], total: 0, error: 'No se pudo cargar el ranking.' }, 500);
  }
}

export async function POST(req) {
  if (req.headers.get('x-jx') !== '1') return json({ error: 'Solicitud no permitida.' }, 403);
  const ip = ipOf(req);
  if (limitado(ip)) return json({ error: 'Demasiados intentos. Respira y vuelve en unos minutos.' }, 429);
  let b; try { b = await req.json(); } catch { return json({ error: 'Solicitud inválida.' }, 400); }
  const name = limpio(b.name);
  const total = Math.trunc(Number(b.total));
  const correct = Math.trunc(Number(b.correct));
  const score = Math.trunc(Number(b.score));
  const category = CATS.includes(b.category) ? b.category : 'mixto';
  if (name.length < 2) return json({ error: 'Escribe un nombre de al menos 2 letras.' }, 400);
  if (!(total >= 5 && total <= 20) || !(correct >= 0 && correct <= total)) return json({ error: 'Resultado inválido.' }, 400);
  // tope generoso con la racha (x2 como máximo)
  if (!(score >= 0 && score <= total * MAX_POR_PREGUNTA * 2) || (correct === 0 && score > 0)) return json({ error: 'Resultado inválido.' }, 400);
  const grade = Math.round((correct / total) * 200) / 10; // nota sobre 20
  const ipHash = crypto.createHash('sha256').update(`${ip}::${process.env.SESSION_SECRET || 'jx'}`).digest('hex').slice(0, 16);
  try {
    await sql`INSERT INTO quiz_results (name, score, correct, total, grade, category, ip_hash) VALUES (${name}, ${score}, ${correct}, ${total}, ${grade}, ${category}, ${ipHash})`;
    const [{ puesto }] = await sql`SELECT (count(*) + 1)::int AS puesto FROM quiz_results WHERE score > ${score}`;
    return json({ ok: true, puesto, grade });
  } catch {
    return json({ error: 'No se pudo guardar tu participación.' }, 500);
  }
}
