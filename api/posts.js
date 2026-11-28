// Publicaciones (feed, belleza, memes).
// GET público: solo lo marcado como público.  GET ?all=1, POST, PATCH y DELETE: solo el administrador.
import { del } from '@vercel/blob';
import { sql, json, isAdmin, sameOrigin, cleanMedia, rowOut, SECTIONS, isOwnBlob } from './_lib.js';

export async function GET(req) {
  const u = new URL(req.url);
  const section = u.searchParams.get('section');
  const limit = Math.min(60, Math.max(1, Number(u.searchParams.get('limit')) || 24));
  const admin = u.searchParams.get('all') === '1';
  if (section && !SECTIONS.includes(section)) return json({ error: 'Sección inválida.' }, 400);
  if (admin && !isAdmin(req)) return json({ error: 'No autorizado.' }, 401);
  try {
    let rows;
    if (admin) {
      rows = section
        ? await sql`SELECT * FROM posts WHERE section = ${section} ORDER BY pinned DESC, created_at DESC LIMIT ${limit}`
        : await sql`SELECT * FROM posts ORDER BY created_at DESC LIMIT ${limit}`;
    } else {
      rows = section
        ? await sql`SELECT * FROM posts WHERE section = ${section} AND visibility = 'public' ORDER BY pinned DESC, created_at DESC LIMIT ${limit}`
        : await sql`SELECT * FROM posts WHERE visibility = 'public' ORDER BY pinned DESC, created_at DESC LIMIT ${limit}`;
    }
    const headers = admin ? {} : { 'cache-control': 'public, max-age=0, s-maxage=15, stale-while-revalidate=60' };
    return json({ posts: rows.map(rowOut) }, 200, headers);
  } catch {
    return json({ posts: [], error: 'No se pudieron cargar las publicaciones.' }, 500);
  }
}

async function guard(req) {
  if (!isAdmin(req)) return json({ error: 'No autorizado.' }, 401);
  if (!sameOrigin(req)) return json({ error: 'Solicitud no permitida.' }, 403);
  return null;
}

export async function POST(req) {
  const g = await guard(req); if (g) return g;
  let b; try { b = await req.json(); } catch { return json({ error: 'Solicitud inválida.' }, 400); }
  const section = SECTIONS.includes(b.section) ? b.section : 'feed';
  const body = String(b.body || '').slice(0, 5000).trim();
  const media = cleanMedia(b.media);
  const visibility = b.visibility === 'private' ? 'private' : 'public';
  if (!body && !media.length) return json({ error: 'Escribe algo o agrega una foto o video.' }, 400);
  const [row] = await sql`INSERT INTO posts (section, body, media, visibility) VALUES (${section}, ${body}, ${JSON.stringify(media)}::jsonb, ${visibility}) RETURNING *`;
  return json({ post: rowOut(row) }, 201);
}

export async function PATCH(req) {
  const g = await guard(req); if (g) return g;
  let b; try { b = await req.json(); } catch { return json({ error: 'Solicitud inválida.' }, 400); }
  const id = Number(b.id);
  if (!Number.isInteger(id)) return json({ error: 'Falta el id.' }, 400);
  const [cur] = await sql`SELECT * FROM posts WHERE id = ${id}`;
  if (!cur) return json({ error: 'No existe.' }, 404);
  const section = SECTIONS.includes(b.section) ? b.section : cur.section;
  const body = typeof b.body === 'string' ? b.body.slice(0, 5000).trim() : cur.body;
  const visibility = b.visibility === 'private' || b.visibility === 'public' ? b.visibility : cur.visibility;
  const pinned = typeof b.pinned === 'boolean' ? b.pinned : cur.pinned;
  const [row] = await sql`UPDATE posts SET section = ${section}, body = ${body}, visibility = ${visibility}, pinned = ${pinned}, updated_at = now() WHERE id = ${id} RETURNING *`;
  return json({ post: rowOut(row) });
}

export async function DELETE(req) {
  const g = await guard(req); if (g) return g;
  const id = Number(new URL(req.url).searchParams.get('id'));
  if (!Number.isInteger(id)) return json({ error: 'Falta el id.' }, 400);
  const [row] = await sql`DELETE FROM posts WHERE id = ${id} RETURNING media`;
  if (!row) return json({ error: 'No existe.' }, 404);
  const urls = (row.media || []).flatMap((m) => [m.url, m.poster]).filter((u) => u && isOwnBlob(u));
  if (urls.length) await del(urls).catch(() => {}); // borra también los archivos
  return json({ ok: true });
}
