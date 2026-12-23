# Jinfax page — guía rápida

Sitio: Vercel, conectado al repositorio de GitHub `jeffersonwin2018-bit/Jinfax`.
Cada `git push` a `main` publica la web sola (Vercel no compila nada: sirve la carpeta `sitio/` tal cual).

## Publicar un cambio
```bash
npm install          # solo la primera vez (necesitas Node.js 20+ y Python 3)
python build.py      # genera sitio/ minificado
git add -A
git commit -m "lo que cambiaste"
git push
```
En ~30 s Vercel publica la nueva versión.

## Fer AI (Gemini, gratis)
Fer es una función de Vercel en `api/fer.js` que usa Gemini con tu clave **gratuita** de Google AI Studio
(sin tarjeta; tiene un límite de mensajes por minuto y por día que sobra para la web).

1. Entra a https://aistudio.google.com/apikey con tu cuenta de Google → **Create API key** → copia la clave (`AIza...`).
2. Vercel → proyecto **jinfax** → **Settings → Environments → Production** → **Environment Variables** → agrega:
   - Key: `GEMINI_API_KEY` · Value: tu clave `AIza...`
3. Vercel → **Deployments** → en el último, menú **⋯ → Redeploy** (las variables solo se aplican en un deploy nuevo).
4. Prueba: abre `https://jinfax.vercel.app/api/fer`. Debe decir `{"status":"ok","key":true}`.

Detalles:
- Modelos: prueba `gemini-3.5-flash`, luego `gemini-2.5-flash` y `gemini-2.5-flash-lite` (si uno se queda sin cupo
  gratuito o no existe, usa el siguiente). Para forzar uno, agrega la variable `FER_MODEL`.
- Si se acaba el cupo gratuito del día, Fer lo dice y ofrece WhatsApp; al día siguiente vuelve solo.
- Nivel gratuito de Google: los mensajes pueden usarse para mejorar sus productos. No pongas datos sensibles.
- Respuesta en streaming. Límite propio: 10 mensajes por minuto por persona.
- Personalidad y datos de JinfaX: constante `SYSTEM` en `api/fer.js`. Errores: Vercel → proyecto → **Logs**.

## Agregar fotos a Inspiración o memes a Baje de pepa
```bash
pip install pillow                       # solo la primera vez
python tools/agregar_fotos.py inspiracion "ruta/a/tu/carpeta-de-fotos"
python tools/agregar_fotos.py memes "ruta/a/tu/carpeta-de-memes"
```
El script optimiza cada imagen (WebP, máx. 1400 px), la copia a `sitio/assets/…` y la registra sola.
Luego `git add -A`, `git commit` y `git push`. Los memes aparecen en cuanto haya al menos uno.

## Tu panel: publicar fotos, videos y textos (solo tú)
Entra a `TU-DOMINIO/admin/` con tu contraseña. Desde ahí publicas en:
- **Feed**: aparece en el inicio y en la página `/feed/`.
- **Belleza**: aparece al final de Inspiración.
- **Memes**: aparece en Baje de pepa, pestaña Memes.
Cada publicación puede ser **Pública** o **Solo yo**, y puedes fijarla arriba, moverla de sección, editar el texto o borrarla
(al borrarla también se borran sus archivos). Las fotos se optimizan solas; los videos hasta 200 MB.

Dónde vive cada cosa:
- Contraseña: Vercel → proyecto jinfax → Settings → Environment Variables → `ADMIN_PASSWORD` (puedes verla o cambiarla;
  después de cambiarla, haz Redeploy). Cambiarla cierra todas las sesiones abiertas.
- Publicaciones: base de datos Neon, proyecto `jinfax` (tabla `posts`).
- Fotos y videos: Vercel Blob, almacén `jinfax-media`.
- Código: `api/session.js`, `api/posts.js`, `api/upload.js`, `src/admin.html`, `src/js/admin.js`.

## Ajedrez con Elo
En Baje de pepa (`/baje-de-pepa/#ajedrez`). Cinco rivales (400 a 1700 de Elo aproximado). El Elo de cada visitante
se calcula con la fórmula Elo clásica contra el nivel del rival y se guarda en su dispositivo. Motor: `src/js/chess-worker.js`.

## Música: favoritas, playlists, artistas y álbumes
Todo vive en `src/js/library.js` con portadas reales de Spotify:
- `FAVORITES`: canciones que te gustan (♥). En Spotify son privadas, por eso se copian aquí. Suenan en la barra fija
  "Favoritas" (reproductor oficial de Spotify) y siguen sonando al cambiar de página.
- `PLAYLISTS`, `ARTISTS`, `ALBUMS`: para agregar una, copia una línea y cambia id, nombre y portada
  (la portada sale de `https://open.spotify.com/oembed?url=<link de Spotify>` → `thumbnail_url`).

## Filosofía: retratos de los autores
`sitio/assets/data/filosofia.json` → `autores`: retrato (`img`, en `sitio/assets/filosofia/`), línea biográfica y enlace
al crédito de la imagen (Wikimedia Commons, dominio público o licencia libre). Si agregas un autor nuevo, súmalo ahí.

## Universo (moodboard)
Las imágenes viven en `sitio/assets/universo/` (WebP) y se describen en `sitio/assets/data/universo.json`:
categoría (`arte`, `personajes`, `estilo`, `escenario`, `pensamiento`), título, autor y una nota corta.
`arquetipos` arma el carrusel de personajes. Las mismas imágenes aparecen también en Inicio (franja y escritorio),
Filosofía (cuadros), Música (banner en vivo) e Inspiración (referencias de look).
Enlace directo a una imagen: `TU-DOMINIO/universo/#<id>` (por ejemplo `#escenario`).

## Editar textos sin programar (archivos JSON en `sitio/assets/data/`)
| Archivo | Qué controla |
|---|---|
| `filosofia.json` | Las frases. Agrega las tuyas con `"autor": "JinfaX"`. |
| `inspiracion.json` | Grades, ideas de foto y la galería. |
| `memes.json` | El muro de memes (lo llena el script). |
| `universo.json` | Imágenes, notas y arquetipos de la sección Universo (`/universo/`). |

Respeta comas y comillas. Si te equivocas, la sección no carga: pega el archivo en https://jsonlint.com para revisarlo.

## Cambiar diseño o código
El código fuente está en `src/` (HTML, CSS, JS). Después de editar, `python build.py` y sube con git.
- Playlists y artistas: `src/js/library.js`
- Canción de la isla (arriba al centro): `TRACK` en `src/js/island.js`
- Dominio para enlaces de redes (og:image, canonical): `SITE` en `build.py`

## Arte propio (taller del grabador)
Todo se dibuja con código, sin imágenes: `src/js/arte/` y `src/css/taller.css`.
- `sellos.js`: el emblema de cada mundo · `nocturno.js`: paisaje Arequipa–Lima con la fase lunar del día
- `mesa.js`: mesa de tinta del inicio · `vectores.js`: astrolabio de la portada y orlas

## Secretos (easter eggs)
- Toca el logo **3 veces** → modo concierto.
- `TU-DOMINIO/#p/<id-de-playlist>` abre una playlist directo en el reproductor.

## Láminas (obras de arte)
Cada página tiene una obra de dominio público con su ficha, como en un museo. Los datos están en `laminas.py`
y en el HTML de la página basta con poner `<!--LAM:clave-->`. Las pinturas se restauran de tinta a color al bajar;
los grabados se muestran en negativo y se imprimen de arriba abajo. Al tocarlas se abren en grande.
Para agregar una: guarda la imagen como `sitio/assets/arte/<clave>-720.webp` y `-1080.webp` (y `-1440.webp` si es pintura),
añade su ficha en `laminas.py` y corre `python build.py`.

## Portada (escenas + revólver de redes)
- Portada: el Caminante de Friedrich, recortado, sobre cuatro horizontes (imágenes en `sitio/assets/hero/`). El fondo solo cambia con el botón «Cambiar horizonte»; las frases cambian solas. Horizontes y frases están en `src/pages/home.html` y `src/js/hero.js`; niebla en `src/js/niebla.js`, estilos en `src/css/portada.css`. Las pinturas recortadas que flotan alrededor (la Tierra, Dios, Babel, la ola…) cambian con cada horizonte: están en `.hx__sueno`.
- Collage vivo (portada, Filosofía e Inspiración): recortes en `sitio/assets/collage/`, movimiento en `src/js/collage.js` y posiciones en `src/css/collage.css`. Son pinturas de dominio público.
- Proyectos: la galería debajo de la ruleta está en `src/partials/proyectos.html` (un `<li class="obra">` por proyecto), sus imágenes en `sitio/assets/proyectos/` (1000 x 625) y su estilo en `src/css/proyectos.css`.
- El revólver tiene su propia sección (`revolver.py`, `src/js/revolver.js`, `src/js/revolver3d.js`, `src/css/revolver.css`). A las redes se llega solo por el tambor: se abre, se gira con el dedo, se elige la bala y se dispara. En «Ruleta rusa» se juega contra Claude o Codex con una sola bala oculta; cuando suena, abre su red. Nombre, enlace, usuario y color se editan en la lista `REDES` de `revolver.py`.
- La música de arriba usa el adelanto de 30 s de Spotify (`PREVIEW` en `src/js/island.js`) y el ritmo real de la canción mueve la lluvia de código.

## Intro, quiz y homenaje
- Entrada: sale una vez por sesión y es una película. Claude y Codex saludan con su propia voz; luego narran juntos la película, un collage de pinturas clásicas sobre qué hacer con una sola vida (Nietzsche, Lao Tse y Kierkegaard), y al final se elige píldora (roja = con música y efectos; azul = en silencio). «Ver la historia otra vez», en Inicio, la repite.
- Sonido de la entrada: arranca encendido y se apaga con el botón de arriba. Si el navegador no deja sonar nada antes del primer toque (pasa mucho en celular), el botón dice «Toca y suena» y el sonido entra solo con el primer toque o tecla.
- Archivos de la entrada: `sitio/assets/peli/` (`intro-h.mp4` para pantallas anchas, `intro-v.mp4` para celular, y los saludos en mp3). Los subtítulos y su segundo exacto están en `SALUDO` e `HISTORIA`, en `src/js/intro.js`; el saludo y las píldoras en 3D, en `src/js/cine.js`; el marcado, en `layout()` de `build.py`. Si reemplazas un video, sube el número de `?v=` en `intro.js`.
- Para rehacer la película: el texto hablado está en `tools/guion_intro.json`, las voces salen de `tools/voces_intro.py` (Kokoro, en tu equipo), la música y la mezcla de `tools/banda_intro.py`, y las escenas de `tools/collage/` (`escenas.js` tiene cada toma con su segundo; `serv.py` y `monta.sh` generan los videos y `final-h|v.webp`, la imagen que queda detrás del botón). Las pinturas en alta no van en el repositorio: `recorta.py` y `piezas*.py` dicen cuáles son. En `tools/peli/` queda la película anterior en 3D.
- Pinturas y mascotas de la entrada: `sitio/assets/epica/`, generadas con `tools/arte_epica.py` a partir de las imágenes originales.
- Escenas en 3D: revólver (`src/js/revolver3d.js`) y efecto de los cuadros (`src/js/cuadro3d.js`), con three.js. `src/js/hero3d.js` es la portada anterior y ya no se usa. Si el equipo no puede con 3D, quedan las imágenes y el revólver dibujado.
- Mascotas Claude y Codex: armado en `mascotas.py`, conducta y frases en `src/js/mascotas.js`. Cada visita puede apagarlas desde el menú.
- Fiestas (luces, nieve, gorros, cuenta regresiva, fuegos): se encienden solas del 1 de diciembre al 6 de enero, hora de Lima. Para probar: `?fiesta=1` o `?fiesta=0`. Código en `src/js/fiesta.js` y `src/css/fiesta.css`.
- Quiz de cultura (Amenidades): preguntas en `src/js/quiz.js` (lista `BANCO`). Cada partida se guarda en la tabla `quiz_results` de Neon mediante `api/quiz.js`; nota sobre 20.
- Homenaje a Michael Jackson: es lo primero de Música (`#mj` en `src/pages/musica.html`; estilos en `src/css/rey.css`, conducta en `src/js/rey.js`, corona y gramófonos 3D en `src/js/mj3d.js`). Cuando haya fecha oficial de la segunda película, cámbiala en `.rey-boleto`. «Liberian Girl» va primera en `FAVORITES`. La foto principal es `sitio/assets/mj/michael.webp`; si consigues una más grande, reemplázala con el mismo nombre. El monograma es dibujo propio (`tools/mj/joya.py`). El botón Compartir da el enlace corto `/mj/`, que genera `build.py` con su propia vista previa y lleva directo ahí sin pasar por la entrada.
- Música de bienvenida: en cada visita con música suena una canción al azar. La lista que oye todo el mundo es `DE_CASA`, en `src/js/bienvenida.js`; en Música cada visitante puede armar la suya, que se guarda solo en su equipo. Una favorita nueva necesita también su adelanto en `ADELANTO`.
- Portadas: Música usa la portada de «Bad» servida por Spotify; Amenidades, `sitio/assets/arte/comic-relajo.webp` (se regenera con `python tools/portada_comic.py`); Inspira y Filosofía, el collage vivo; la Venus de Milo sale de una foto de dominio público de Wikimedia Commons (`sitio/assets/inspiracion/venus-de-milo.webp`).
