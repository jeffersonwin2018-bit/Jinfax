// Subida directa de fotos y videos desde el navegador a Vercel Blob (sin pasar el archivo por la función).
// Solo el administrador recibe el permiso de subida.
import { handleUpload } from '@vercel/blob/client';
import { json, isAdmin } from './_lib.js';

const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'video/mp4', 'video/quicktime', 'video/webm'];

export async function POST(req) {
  let body;
  try { body = await req.json(); } catch { return json({ error: 'Solicitud inválida.' }, 400); }
  try {
    const result = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname) => {
        if (!isAdmin(req)) throw new Error('No autorizado.');
        if (!/^jinfax\/(feed|belleza|memes)\//.test(pathname)) throw new Error('Ruta no permitida.');
        return { allowedContentTypes: TYPES, maximumSizeInBytes: 200 * 1024 * 1024, addRandomSuffix: true };
      },
      onUploadCompleted: async () => {},
    });
    return json(result);
  } catch (e) {
    return json({ error: e.message || 'No se pudo subir.' }, /No autorizado/.test(e.message) ? 401 : 400);
  }
}
