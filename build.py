#!/usr/bin/env python3
"""Compila Jinfax page: arma las páginas HTML y minifica CSS/JS con esbuild.
Uso:  python build.py        (requiere `npm install` una vez)
Salida: carpeta sitio/ (la sirve Vercel). La IA vive aparte en api/fer.js (Vercel Function).
Después de compilar: git add -A && git commit && git push → Vercel publica solo.
"""
import json, os, subprocess, shutil, re
from laminas import lamina
from revolver import revolver
from mascotas import actores, pandilla
ROOT = os.path.dirname(os.path.abspath(__file__))
SRC, OUT = os.path.join(ROOT, 'src'), os.path.join(ROOT, 'sitio')
SITE = 'https://jinfax.vercel.app'  # cámbialo si usas otro dominio
read = lambda p: open(os.path.join(SRC, p), encoding='utf-8').read()

PAGES = [
    # slug, archivo, título, descripción, data-page
    ('', 'home.html', 'JinfaX — entra en la frecuencia', 'Música, código, inspiración y filosofía desde Lima y Arequipa. «Lo que no me mata me hace más fuerte.»', 'home'),
    ('musica/', 'musica.html', 'Música — JinfaX', 'La biblioteca de JinfaX al estilo Spotify: mis canciones favoritas, 26 playlists por vibra, adelantos de 30 s y un reproductor que se tiñe con cada portada.', 'musica'),
    ('inspiracion/', 'inspiracion.html', 'Inspiración — JinfaX', 'Grades, ideas y referencias para la próxima foto.', 'inspiracion'),
    ('baje-de-pepa/', 'baje.html', 'Baje de pepa — JinfaX', 'Juegos rápidos, memes y una ruleta para cuando no sabes qué hacer.', 'baje'),
    ('universo/', 'universo.html', 'Universo — JinfaX', 'El moodboard de JinfaX: cuadros, personajes, looks y escenarios que dejaron marca, cada uno con la idea que me llevo.', 'universo'),
    ('feed/', 'feed.html', 'Feed — JinfaX', 'Fotos, videos y lo último de JinfaX, en el orden en que pasa.', 'feed'),
    ('filosofia/', 'filosofia.html', 'Filosofía — JinfaX', 'Frases de Nietzsche, Marco Aurelio, Séneca y más para no rendirse. Léelas a pantalla completa y compártelas en tu estado.', 'filosofia'),
]
NAV = [('/', '00', 'Inicio', 'Hero, índice y mapa'), ('/musica/', '01', 'Música', 'Favoritas y 26 playlists'),
       ('/inspiracion/', '02', 'Inspiración', 'Grades e ideas'), ('/baje-de-pepa/', '03', 'Baje de pepa', 'Ajedrez, juegos y memes'),
       ('/filosofia/', '04', 'Filosofía', 'Frases que sostienen'),
       ('/universo/', '05', 'Universo', 'Arte, personajes y estilo'), ('/feed/', '06', 'Feed', 'Lo último que publiqué')]
SOCIAL = [('https://www.instagram.com/jinfaxzz/', 'instagram', 'Instagram'), ('https://open.spotify.com/user/31gklt2b5hemwskot6hznydvma3q', 'spotify', 'Spotify'),
          ('https://www.tiktok.com/@jinfaxzz', 'tiktok', 'TikTok'), ('https://www.youtube.com/@JeffDaloi-H2O', 'youtube', 'YouTube'),
          ('https://x.com/JeffersonluneIC', 'x', 'X'), ('https://www.facebook.com/profile.php?id=61574070666802', 'facebook', 'Facebook')]
YIN = '<svg class="yin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M12 2a5 5 0 1 1 0 10a5 5 0 1 0 0 10a10 10 0 0 0 0-20Z" fill="#0A0A0C"/><circle cx="12" cy="7" r="1.5" fill="#0A0A0C"/><circle cx="12" cy="17" r="1.5" fill="currentColor"/></svg>'
TABS = [('/', 'home', 'Inicio'), ('/musica/', 'music', 'Música'), ('/inspiracion/', 'camera', 'Inspira'),
        ('/baje-de-pepa/', 'game', 'Relajo'), ('/filosofia/', 'quote', 'Filosofía')]
# Redes protagonistas de la portada: (red, url, nombre, usuario, color de marca en RGB)
revolver_html = revolver()
socials = ''.join(f'<a href="{u}" target="_blank" rel="noopener" aria-label="{l}"><svg><use href="#i-{i}"/></svg></a>' for u, i, l in SOCIAL)


def layout(slug, body, title, desc, page):
    path = '/' + slug
    cur = ' aria-current="page"'
    nav = ''.join(f'<a href="{h}" style="--i:{k}"{cur if h == path else ""}><small>{n}</small><span>{t}</span><em>{d}</em></a>' for k, (h, n, t, d) in enumerate(NAV))
    tabs = ''.join(f'<a href="{h}"{cur if h == path else ""}><svg><use href="#i-{i}"/></svg><span>{t}</span></a>' for h, i, t in TABS)
    foot_nav = ''.join(f'<a href="{h}">{t}</a>' for h, _, t, _ in NAV)
    preload = ('<link rel="preload" as="image" type="image/webp" href="/assets/hero/nubes-h.webp" media="(min-aspect-ratio: 1/1)">'
               '<link rel="preload" as="image" type="image/webp" href="/assets/hero/nubes-v.webp" media="(max-aspect-ratio: 999/1000)">') if page == 'home' else ''
    return f'''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<script>try{{var h=document.documentElement,d=new Date(Date.now()-18e6),m=d.getUTCMonth(),q=/[?&]fiesta=([01])/.exec(location.search);if(q?q[1]==='1':m===11||(m===0&&d.getUTCDate()<7))h.classList.add('fiesta');if(sessionStorage.getItem('jx-intro')==='1'||location.hash==='#mj'||matchMedia('(prefers-reduced-motion: reduce)').matches)h.classList.add('sin-intro');else h.classList.add('con-intro')}}catch(e){{document.documentElement.classList.add('sin-intro')}}</script>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#0B0C0F">
<link rel="canonical" href="{SITE}{path}">
<meta property="og:type" content="website"><meta property="og:url" content="{SITE}{path}">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}">
<meta property="og:image" content="{SITE}/assets/img/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="/assets/img/favicon.png"><link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/space-grotesk-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/space-grotesk-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/ibm-plex-mono-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
{preload}
<link rel="preconnect" href="https://i.scdn.co" crossorigin>
<link rel="stylesheet" href="/assets/css/app.css?v={VERSION}">
<script type="module" src="/assets/js/core.js?v={VERSION}"></script>
</head>
<body data-page="{page}">
<div class="intro" id="intro" role="dialog" aria-modal="true" aria-label="Bienvenida a JinfaX" data-acto="saludo">
  <div class="intro__respaldo" aria-hidden="true"></div>
  <canvas class="intro__cine" aria-hidden="true"></canvas>
  <video class="intro__peli" data-intro-peli playsinline preload="auto" disablepictureinpicture aria-hidden="true" tabindex="-1"></video>
  <img class="intro__final" data-intro-final alt="">
  <i class="intro__espera" aria-hidden="true"></i>
  <div class="intro__sombra" aria-hidden="true"></div>
  <i class="intro__franja" aria-hidden="true"></i><i class="intro__franja" aria-hidden="true"></i>
  <div class="intro__cab"><button class="intro__op" type="button" data-intro-son aria-pressed="true">Sonido: sí</button><button class="intro__op" type="button" data-intro-saltar>Saltar historia</button></div>
  <p class="intro__marca" aria-hidden="true"><span>J</span><span>I</span><span>N</span><span>F</span><span>A</span><span>X</span></p>
  <div class="intro__elige">
    <h2>¿Cómo quieres entrar?</h2>
    <div class="intro__pildoras">
      <button class="pil pil--roja" type="button" data-pil="roja"><i class="pil__css" aria-hidden="true"></i><strong>Con música</strong><small>Píldora roja. Sube el volumen.</small></button>
      <button class="pil pil--azul" type="button" data-pil="azul"><i class="pil__css" aria-hidden="true"></i><strong>Sin música</strong><small>Píldora azul. Entra en silencio.</small></button>
    </div>
  </div>
  <div class="intro__actores">{actores()}</div>
  <div class="dlg" data-intro-dlg><span class="dlg__quien" data-intro-quien></span><p class="dlg__txt" data-intro-txt></p><p class="sr-only" aria-live="polite" data-intro-voz></p><button class="dlg__sig" type="button" data-intro-sig aria-label="Continuar"><svg viewBox="0 0 20 14" aria-hidden="true"><path d="M2 2L10 12L18 2Z" fill="currentColor"/></svg></button></div>
  <button class="intro__iniciar" type="button" data-intro-iniciar><span>Iniciar partida</span></button>
  <i class="intro__luz" aria-hidden="true"></i>
</div>
{read('partials/sprite.svg')}
<a class="skip" href="#app">Saltar al contenido</a>
<div class="progress" aria-hidden="true"></div>

<header class="topbar" id="topbar">
  <a class="mark" href="/" aria-label="JinfaX, inicio"><img src="/assets/img/logo.webp" alt="" width="120" height="158"><svg class="mark__gorro" viewBox="0 0 36 28" aria-hidden="true"><path d="M4 21C6 8 15 1 26 6C32 9 34 15 33 20C28 14 25 15 25 21Z" fill="#D8372F"/><rect x="1" y="18" width="28" height="8" rx="4" fill="#F7F3EA"/><circle cx="32.500" cy="21" r="3.500" fill="#F7F3EA"/></svg><span class="mark__name">JinfaX</span></a>
  <div class="island" id="island">
    <button class="island__pill" id="islandPill" type="button" aria-label="Reproducir la música de bienvenida">
      <span class="island__orb" id="islandOrb"><svg><use href="#i-play"/></svg></span>
      <span class="island__name" id="islandName">Música</span>
      <span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
    </button>
    <div class="island__panel" aria-hidden="true">
      <div class="island__cover" id="islandCover"></div>
      <div class="island__meta"><strong id="islandTitle">Música de bienvenida</strong><span id="islandArtist">JinfaX</span></div>
      <div class="island__ctrl">
        <button class="icon-btn island__play" id="islandPlay" type="button" aria-label="Reproducir"><svg><use href="#i-play"/></svg></button>
        <button class="icon-btn" id="islandNext" type="button" aria-label="Otra canción"><svg><use href="#i-next"/></svg></button>
        <a class="icon-btn" id="islandLink" href="https://open.spotify.com/track/1PCFkWkIq8IYxvF70RlA0E" target="_blank" rel="noopener" aria-label="Abrir en Spotify"><svg><use href="#i-spotify"/></svg></a>
      </div>
      <div class="island__bar"><i id="islandBar"></i></div>
    </div>
  </div>
  <button class="menu-btn" id="menuBtn" type="button" aria-expanded="false" aria-controls="menu"><span class="menu-btn__label">Menú</span><span class="menu-btn__lines"><i></i><i></i></span></button>
  <div class="luces" id="luces" aria-hidden="true"></div>
</header>

<nav class="menu" id="menu" aria-label="Menú principal" aria-hidden="true">
  <div class="menu__links">{nav}</div>
  <div class="menu__foot">
    <div class="socials">{socials}</div>
    <div class="menu__meta"><span>Lima — Arequipa</span><button class="menu__masc" type="button" data-mascotas aria-pressed="true">Mascotas: sí</button><span id="menuClock"></span></div>
  </div>
</nav>

<nav class="tabbar" id="tabbar" aria-label="Navegación rápida">{tabs}</nav>

<main id="app" data-page="{page}" data-title="{title}" data-desc="{desc}">
{body}
</main>

<section class="noc" data-nocturno aria-labelledby="noc-title">
  <div class="noc__head">
    <span class="eyebrow">// lámina propia</span>
    <h2 id="noc-title">Nocturno de<br><em>dos ciudades.</em></h2>
  </div>
  <div class="noc__lienzo" data-lienzo role="img" aria-label="Grabado nocturno: el volcán Misti, portales de sillar de Arequipa, el océano Pacífico, la Cruz del Sur y la luna"></div>
  <div class="noc__pie">
    <span>Arequipa — Lima · tinta de cobre sobre noche</span>
    <span data-luna></span>
    <span><b data-trazos>0</b> trazos, dibujados ahora mismo en tu pantalla</span>
  </div>
</section>

<footer class="footer">
  <div class="footer__sky" aria-hidden="true"><img src="/assets/universo/bandada.webp" alt="" loading="lazy" decoding="async"><i></i><i></i><i></i><i></i><i></i><i></i></div>
  <div class="footer__cta">
    <span class="eyebrow">// ¿hablamos?</span>
    <p class="footer__big">Creemos algo<br><em>que no se olvide.</em></p>
    <div style="display:flex;flex-wrap:wrap;gap:10px">
      <a class="btn btn--solid" href="https://wa.me/51914300593?text=Hola%20Jinfax%2C%20quiero%20hablar%20contigo." target="_blank" rel="noopener" data-magnetic><svg><use href="#i-whatsapp"/></svg>Escribir por WhatsApp</a>
      <button class="btn btn--ghost" type="button" data-open-chat data-magnetic>{YIN.replace('class="yin"', 'class="yin" style="width:18px;height:18px"')}Preguntarle a Fer</button>
    </div>
  </div>
  <div class="footer__row">
    <nav aria-label="Pie de página">{foot_nav}</nav>
    <div class="socials">{socials}</div>
    <span>© JinfaX — programación &amp; automatización</span>
  </div>
  <img class="footer__logo" src="/assets/img/logo.webp" alt="" loading="lazy" width="120" height="158">
</footer>

<div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="sheetTitle" hidden>
  <div class="sheet__bg" id="sheetBg" aria-hidden="true"></div>
  <div class="sheet__inner" id="sheetInner">
    <div class="sheet__top">
      <button class="icon-btn" id="sheetClose" type="button" aria-label="Cerrar"><svg><use href="#i-close"/></svg></button>
      <span class="sheet__count" id="sheetCount"></span>
      <a class="icon-btn" id="sheetOpen" target="_blank" rel="noopener" aria-label="Abrir en Spotify"><svg><use href="#i-spotify"/></svg></a>
    </div>
    <div class="sheet__stage">
      <button class="icon-btn sheet__nav sheet__nav--prev" id="sheetPrev" type="button" aria-label="Playlist anterior"><svg><use href="#i-prev"/></svg></button>
      <div class="sheet__disc"><canvas class="sheet__viz" id="sheetViz" aria-hidden="true"></canvas><div class="sheet__cover" id="sheetCover"></div></div>
      <button class="icon-btn sheet__nav sheet__nav--next" id="sheetNext" type="button" aria-label="Playlist siguiente"><svg><use href="#i-next"/></svg></button>
    </div>
    <div class="sheet__meta"><span class="sheet__mood" id="sheetMood"></span><h3 id="sheetTitle"></h3><p id="sheetDesc"></p></div>
    <div class="sheet__controls">
      <button class="play" id="sheetPlay" type="button" aria-label="Escuchar adelanto">
        <svg class="play__ring" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30"/><circle class="play__progress" id="sheetRing" cx="32" cy="32" r="30"/></svg>
        <svg class="play__icon"><use href="#i-play"/></svg>
      </button>
      <div class="eq" id="sheetEq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
      <span class="sheet__hint" id="sheetHint">Adelanto de 30 s</span>
    </div>
    <div class="sheet__embed" id="sheetEmbedWrap"></div>
  </div>
</div>

<div class="mini" id="mini" hidden>
  <button class="mini__open" id="miniOpen" type="button"><span class="mini__cover" id="miniCover"></span><span class="mini__text"><strong id="miniTitle"></strong><small>Adelanto · JinfaX</small></span></button>
  <button class="icon-btn" id="miniToggle" type="button" aria-label="Pausar"><svg><use href="#i-pause"/></svg></button>
  <span class="mini__bar" id="miniBar"></span>
</div>

<div class="fdock" id="fdock" hidden role="region" aria-label="Reproductor de favoritas">
  <div class="fdock__head">
    <span class="fdock__k"><svg><use href="#i-heart"/></svg>Favoritas</span>
    <span class="fdock__meta"><strong id="fdockTitle"></strong><span id="fdockArtist"></span></span>
    <div class="fdock__ctrl">
      <button class="icon-btn" id="fdockPrev" type="button" aria-label="Favorita anterior"><svg><use href="#i-prev"/></svg></button>
      <button class="icon-btn" id="fdockNext" type="button" aria-label="Siguiente favorita"><svg><use href="#i-next"/></svg></button>
      <a class="icon-btn" id="fdockOpen" target="_blank" rel="noopener" aria-label="Abrir en Spotify"><svg><use href="#i-spotify"/></svg></a>
      <button class="icon-btn" id="fdockClose" type="button" aria-label="Cerrar reproductor"><svg><use href="#i-close"/></svg></button>
    </div>
  </div>
  <div class="fdock__embed"><div id="fdockEmbed"></div></div>
  <p class="fdock__tap">Toca ▶ en el reproductor para empezar</p>
  <a class="fdock__fb btn btn--solid btn--sm" id="fdockFallback" target="_blank" rel="noopener"><svg><use href="#i-spotify"/></svg>Escuchar en Spotify</a>
</div>

<div class="lightbox" id="lightbox" hidden role="dialog" aria-modal="true" aria-label="Imagen ampliada">
  <div class="lightbox__stage"><img id="lightboxImg" alt=""></div>
  <div class="lightbox__info" id="lightboxInfo" hidden></div>
  <button class="icon-btn lightbox__close" id="lightboxClose" type="button" aria-label="Cerrar"><svg><use href="#i-close"/></svg></button>
  <div class="lightbox__nav"><button class="icon-btn" id="lightboxPrev" type="button" aria-label="Anterior"><svg><use href="#i-prev"/></svg></button><span id="lightboxCap"></span><button class="icon-btn" id="lightboxNext" type="button" aria-label="Siguiente"><svg><use href="#i-next"/></svg></button></div>
</div>

{pandilla()}
<div class="fabs" id="fabs">
  <button class="fab fab--chat" id="chatToggle" type="button" aria-label="Abrir chat con Fer AI" aria-controls="chatPanel" aria-expanded="false">{YIN}<span>Fer AI</span></button>
  <a class="fab fab--wa" href="https://wa.me/51914300593?text=Hola%20Jinfax%2C%20quiero%20hablar%20contigo." target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp"><svg><use href="#i-whatsapp"/></svg><span>WhatsApp</span></a>
</div>
<aside class="chat" id="chatPanel" aria-hidden="true" aria-label="Chat con Fer AI">
  <div class="chat__head">
    <div class="chat__id">{YIN}<div><strong>Fer AI</strong><small><i class="dot"></i>En línea · con Gemini</small></div></div>
    <div class="chat__actions">
      <a class="icon-btn chat__wa" href="https://wa.me/51914300593?text=Hola%20Jinfax%2C%20quiero%20hablar%20contigo." target="_blank" rel="noopener" aria-label="Escribir por WhatsApp"><svg><use href="#i-whatsapp"/></svg></a>
      <button class="icon-btn" id="chatClose" type="button" aria-label="Cerrar chat"><svg><use href="#i-close"/></svg></button>
    </div>
  </div>
  <div class="chat__body" id="chatMessages" aria-live="polite">
    <div class="msg msg--fer">Hola, soy Fer, la IA de JinfaX. Pregúntame lo que quieras: dudas, tareas, código, ideas, o sobre los servicios de JinfaX.</div>
    <div class="chat__chips" id="chatChips"><button type="button">Explícame algo difícil fácil</button><button type="button">Ayúdame con mi tarea</button><button type="button">¿Qué servicios ofrecen?</button><button type="button">Recomiéndame una playlist</button></div>
  </div>
  <form class="chat__foot" id="chatForm">
    <label class="sr-only" for="chatInput">Escribe tu mensaje</label>
    <input id="chatInput" type="text" placeholder="Pregúntame lo que quieras..." autocomplete="off" maxlength="1500" enterkeyhint="send">
    <button type="submit" aria-label="Enviar mensaje"><svg><use href="#i-send"/></svg></button>
  </form>
</aside>

<div class="toast" id="toast" role="status" aria-live="polite"></div>
<div class="cursor" id="cursor" aria-hidden="true"><span class="cursor__ring"><b id="cursorLabel"></b></span><span class="cursor__dot"></span></div>
<div class="curtain is-boot" id="curtain" aria-hidden="true"><div class="curtain__label"><img src="/assets/img/logo.webp" alt=""><span id="curtainLabel">JinfaX</span></div></div>
</body>
</html>
'''


def esbuild(args):
    exe = os.path.join(ROOT, 'node_modules', '.bin', 'esbuild.cmd' if os.name == 'nt' else 'esbuild')
    subprocess.run([exe, *args], check=True, cwd=ROOT)


if __name__ == '__main__':
    import hashlib, time
    # JS: núcleo + páginas en módulos separados (se cargan solo cuando hacen falta)
    shutil.rmtree(os.path.join(OUT, 'assets/js'), ignore_errors=True)
    esbuild(['src/js/core.js', '--bundle', '--splitting', '--format=esm', '--minify', '--target=es2020',
             '--outdir=sitio/assets/js', '--entry-names=[name]', '--chunk-names=c/[name]-[hash]', '--legal-comments=none'])
    esbuild(['src/css/main.css', '--bundle', '--minify', '--outfile=sitio/assets/css/app.css', '--external:/assets/*'])
    # Panel privado /admin (bundle aparte: no carga nada del sitio público)
    esbuild(['src/js/chess-worker.js', '--bundle', '--format=iife', '--minify', '--target=es2020', '--outfile=sitio/assets/js/chess-worker.js', '--legal-comments=none'])
    esbuild(['src/js/admin.js', '--bundle', '--format=esm', '--minify', '--target=es2020', '--outfile=sitio/assets/js/admin.js', '--legal-comments=none'])
    esbuild(['src/css/admin.css', '--bundle', '--minify', '--outfile=sitio/assets/css/admin.css', '--external:/assets/*'])
    h = hashlib.sha1()
    for p in ('sitio/assets/css/app.css', 'sitio/assets/js/core.js'):
        h.update(open(os.path.join(ROOT, p), 'rb').read())
    VERSION = h.hexdigest()[:8]
    mp = read('partials/map.svg')
    for slug, f, title, desc, page in PAGES:
        body = re.sub(r'<!--LAM:(\w+)-->', lambda m: lamina(m.group(1)), read('pages/' + f).replace('<!--MAP-->', mp).replace('<!--REVOLVER-->', revolver_html).replace('<!--PROYECTOS-->', read('partials/proyectos.html')))
        d = os.path.join(OUT, slug)
        os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(layout(slug, body, title, desc, page))
    nf = '''<header class="page-head" style="min-height:52vh;align-content:end">
  <span class="eyebrow">// error 404</span>
  <h1 class="display">Te <em>perdiste.</em></h1>
  <p class="lead">Esta página no existe, pero la música sigue. Vuelve al inicio o elige un mundo.</p>
  <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:10px"><a class="btn btn--solid" href="/">Volver al inicio</a><a class="btn btn--ghost" href="/musica/">Ir a Música</a></div>
</header>
''' + lamina('piranesi')
    ah = hashlib.sha1(open(os.path.join(ROOT, 'sitio/assets/js/admin.js'), 'rb').read() + open(os.path.join(ROOT, 'sitio/assets/css/admin.css'), 'rb').read()).hexdigest()[:8]
    os.makedirs(os.path.join(OUT, 'admin'), exist_ok=True)
    open(os.path.join(OUT, 'admin', 'index.html'), 'w', encoding='utf-8').write(read('admin.html').replace('{VERSION}', ah).replace('<!--SPRITE-->', read('partials/sprite.svg')))
    # /mj/: enlace corto para compartir el homenaje, con su propia vista previa; lleva directo a la sección
    os.makedirs(os.path.join(OUT, 'mj'), exist_ok=True); tmj, dmj = 'Michael Jackson, el Rey del Pop — JinfaX', 'El artista número 1 de mi vida y de la de muchos. Mi homenaje a Michael Jackson.'
    open(os.path.join(OUT, 'mj', 'index.html'), 'w', encoding='utf-8').write(f'''<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{tmj}</title><meta name="description" content="{dmj}">
<link rel="canonical" href="{SITE}/musica/"><meta property="og:type" content="website"><meta property="og:url" content="{SITE}/mj/"><meta property="og:title" content="{tmj}"><meta property="og:description" content="{dmj}">
<meta property="og:image" content="{SITE}/assets/mj/og.jpg?v=2"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta http-equiv="refresh" content="0;url=/musica/#mj"><script>location.replace('/musica/#mj')</script><style>body{{margin:0;min-height:100vh;display:grid;place-items:center;background:#050304;color:#E9BE63;font:600 18px system-ui}}a{{color:inherit}}</style></head>
<body><a href="/musica/#mj">Ver el homenaje a Michael Jackson</a></body></html>''')
    open(os.path.join(OUT, '404.html'), 'w', encoding='utf-8').write(layout('404', nf, 'Página no encontrada — JinfaX', 'Esta página no existe.', 'notfound'))
    print('OK · versión', VERSION)
