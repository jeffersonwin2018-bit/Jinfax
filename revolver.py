"""Revólver de las redes: un arma de perfil, grabada y con adornos, que dispara redes sociales.
Las redes solo salen del tambor: se abre, se elige la bala y el gatillo la dispara. O se juega a la ruleta rusa
contra Claude o Codex: queda una sola bala, nadie sabe de qué red es, y se turnan hasta que suena.
build.py lo inserta en <!--REVOLVER-->. Todo es SVG generado aquí, sin imágenes.
La animación vive en src/js/revolver.js y src/css/revolver.css.
"""
import math
from html import escape as e
from mascotas import titere

# (red, url, nombre, usuario, color de marca en RGB)
REDES = [
    ('instagram', 'https://www.instagram.com/jinfaxzz/', 'Instagram', '@jinfaxzz', '225, 48, 108'),
    ('tiktok', 'https://www.tiktok.com/@jinfaxzz', 'TikTok', '@jinfaxzz', '37, 244, 238'),
    ('youtube', 'https://www.youtube.com/@JeffDaloi-H2O', 'YouTube', '@JeffDaloi-H2O', '255, 40, 60'),
    ('spotify', 'https://open.spotify.com/user/31gklt2b5hemwskot6hznydvma3q', 'Spotify', 'Mis playlists', '30, 215, 96'),
    ('facebook', 'https://www.facebook.com/profile.php?id=61574070666802', 'Facebook', 'JinfaX', '24, 119, 242'),
    ('x', 'https://x.com/JeffersonluneIC', 'X', '@JeffersonluneIC', '237, 234, 227'),
]
f = lambda v: f'{v:.1f}'.rstrip('0').rstrip('.')


def pol(r, grados):
    a = math.radians(grados - 90)
    return r * math.cos(a), r * math.sin(a)


def voluta(x, y, k=1, s=1):
    """Un roleo de grabador para el cañón y el armazón."""
    return (f'<g transform="translate({x} {y}) scale({k * s} {s})"><path d="M0 0C10 -12 28 -12 32 0C34 9 24 13 20 7C18 3 22 0 25 2"/>'
            f'<path d="M4 2C16 12 34 14 46 4C52 -2 62 -4 66 2C68 7 62 10 60 6"/><path d="M14 -7C16 -13 22 -15 27 -13M38 8C42 13 48 13 52 9"/></g>')


def arma():
    """Perfil del revólver, dibujado hacia la izquierda; .gun__espejo lo voltea para que apunte hacia afuera
    de la foto (por eso el texto y el icono van contra-volteados). Lienzo 700×430."""
    estrias = ''.join(f'<path d="M352 {y}H436C446 {y} 446 {y + 15} 436 {y + 15}H352Z" fill="url(#gEstria)"/>' for y in range(60, 236, 29))
    ranuras = ''.join(f'<rect x="{x}" y="77" width="26" height="6" rx="3" fill="#050607"/>' for x in range(98, 300, 42))
    picado = ''.join(f'M{520 + i * 9} {214 + i * 3}L{486 + i * 9} {300 + i * 8}M{506 + i * 10} {200 + i * 9}L{572 + i * 6} {236 + i * 15}' for i in range(0, 9))
    luces = [(96, 178), (134, 187), (174, 190), (214, 187), (252, 179), (290, 172)]
    colores = ['#FF5A48', '#F2C14E', '#4FD39A', '#6FB4FF', '#FF5A48', '#F2C14E']
    foquitos = ''.join(f'<g class="gun-foco" style="--k:{i}"><circle cx="{x}" cy="{y + 9}" r="13" fill="{c}" opacity=".28"/><rect x="{x - 3}" y="{y - 1}" width="6" height="5" rx="1.5" fill="#2d6b4e"/><ellipse cx="{x}" cy="{y + 9}" rx="5" ry="7" fill="{c}"/><ellipse cx="{x - 1.6}" cy="{y + 7}" rx="1.4" ry="2.4" fill="#fff" opacity=".8"/></g>' for i, ((x, y), c) in enumerate(zip(luces, colores)))
    return f'''<svg class="gun__svg" viewBox="0 0 700 430" aria-hidden="true">
<defs>
<linearGradient id="gCanon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d98a6"/><stop offset=".12" stop-color="#e9eff4"/><stop offset=".26" stop-color="#78828f"/><stop offset=".55" stop-color="#2b3038"/><stop offset=".82" stop-color="#12151a"/><stop offset=".94" stop-color="#4c5560"/><stop offset="1" stop-color="#1a1d23"/></linearGradient>
<linearGradient id="gArmazon" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#a5b0bc"/><stop offset=".16" stop-color="#5a636f"/><stop offset=".5" stop-color="#2a2f37"/><stop offset="1" stop-color="#101318"/></linearGradient>
<linearGradient id="gTambor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2026"/><stop offset=".16" stop-color="#7d8794"/><stop offset=".3" stop-color="#eef3f6"/><stop offset=".44" stop-color="#6b7582"/><stop offset=".72" stop-color="#242930"/><stop offset="1" stop-color="#0b0d10"/></linearGradient>
<linearGradient id="gEstria" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050608"/><stop offset=".6" stop-color="#20252c"/><stop offset="1" stop-color="#8f9aa6"/></linearGradient>
<linearGradient id="gCobre" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#FFD7AE"/><stop offset=".35" stop-color="#E99B63"/><stop offset="1" stop-color="#7c4320"/></linearGradient>
<linearGradient id="gMadera" x1="0" y1="0" x2="1" y2=".7"><stop offset="0" stop-color="#8a3f22"/><stop offset=".4" stop-color="#5e2513"/><stop offset="1" stop-color="#250c06"/></linearGradient>
</defs>
<g class="gun-martillo"><path d="M520 118C528 96 526 74 545 58C556 50 574 50 580 58C570 62 566 70 566 80C568 98 562 116 556 134Z" fill="url(#gArmazon)" stroke="#0a0b0e" stroke-width="2"/><path d="M548 60C556 55 566 54 573 57M546 66C553 61 560 60 566 61" stroke="#c8d2dc" stroke-width="2" fill="none"/></g>
<path d="M352 232C350 292 392 312 432 304C462 298 476 274 478 238" fill="none" stroke="#0a0b0e" stroke-width="17" stroke-linecap="round"/><path d="M352 232C350 292 392 312 432 304C462 298 476 274 478 238" fill="none" stroke="#4d5662" stroke-width="11" stroke-linecap="round"/><path d="M349 238C349 288 390 307 430 300" fill="none" stroke="#c3ced8" stroke-width="2" opacity=".8"/>
<g class="gun-gatillo"><path d="M422 222C424 246 416 262 402 274C398 278 404 282 410 278C430 266 440 246 440 222Z" fill="url(#gCobre)" stroke="#3a1c0a" stroke-width="1.5"/></g>
<path d="M478 176C520 160 566 172 584 200C606 238 634 300 652 366C658 392 640 410 612 412C580 414 556 408 548 388C532 344 512 296 478 252Z" fill="url(#gMadera)" stroke="#1a0804" stroke-width="3"/>
<path d="{picado}" stroke="#E99B63" stroke-opacity=".2" stroke-width="1.2" fill="none"/>
<path d="M572 194C596 236 620 300 636 362" fill="none" stroke="#d98a5f" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/>
<path d="M546 384C566 398 624 396 654 372C660 396 640 411 612 412C580 414 554 408 546 384Z" fill="url(#gCobre)"/>
<circle cx="560" cy="270" r="19" fill="url(#gCobre)" stroke="#3a1c0a" stroke-width="2"/><path d="M560 256L564 266L574 270L564 274L560 284L556 274L546 270L556 266Z" fill="#3a1c0a"/>
<path d="M66 62H338V160H92C78 160 66 152 66 138Z" fill="url(#gCanon)" stroke="#0a0b0e" stroke-width="2.5"/>
<path d="M108 158H338V200H142C126 200 112 186 108 170Z" fill="url(#gArmazon)" stroke="#0a0b0e" stroke-width="2.5"/><path d="M150 180H322" stroke="#07080a" stroke-width="9" stroke-linecap="round"/><path d="M152 178H320" stroke="#8b96a3" stroke-width="3" stroke-linecap="round"/>
<path d="M66 62H338V72H66Z" fill="#c9d3dc" opacity=".5"/>{ranuras}
<path d="M78 62L88 36H104L116 62Z" fill="url(#gArmazon)" stroke="#0a0b0e" stroke-width="2"/><rect x="87" y="41" width="13" height="9" rx="2" fill="#FF6A55"/>
<ellipse cx="66" cy="102" rx="8" ry="36" fill="#7c8793"/><ellipse cx="64" cy="102" rx="5.5" ry="22" fill="#040506"/>
<g fill="none" stroke="#E99B63" stroke-width="1.8" stroke-linecap="round">{voluta(92, 122, 1, .72)}{voluta(326, 122, -1, .72)}</g>
<text transform="translate(209 129) scale(-1 1)" text-anchor="middle" class="gun-firma">JINFAX</text>
<path d="M334 50H466C500 50 524 72 536 104L560 156C566 178 540 196 512 204L486 250H346L334 236Z M352 74V222H452V74Z" fill-rule="evenodd" fill="url(#gArmazon)" stroke="#0a0b0e" stroke-width="2.5"/>
<path d="M340 56H464C492 57 512 76 524 102" fill="none" stroke="#e4ebf1" stroke-opacity=".7" stroke-width="2.5"/>
<rect x="352" y="74" width="100" height="148" fill="#040506"/>
<g class="gun-tambor"><rect x="346" y="58" width="110" height="180" rx="9" fill="url(#gTambor)" stroke="#07080a" stroke-width="2.5"/><svg x="346" y="60" width="110" height="176" viewBox="346 60 110 176" overflow="hidden"><g class="gun-estrias">{estrias}</g></svg><path d="M450 62V234" stroke="#E99B63" stroke-width="3" opacity=".8"/>
<circle cx="398" cy="148" r="31" fill="#0b0d11" stroke="rgb(var(--c))" stroke-width="3"/><g transform="translate(796 0) scale(-1 1)"><use class="gun-red" data-rev-icono href="#i-{REDES[0][0]}" x="381" y="131" width="34" height="34"/></g></g>
<path d="M334 50H466C478 50 488 53 496 58L488 74H334Z" fill="url(#gArmazon)" stroke="#0a0b0e" stroke-width="1.5"/>
<g fill="none" stroke="#E99B63" stroke-width="1.6" stroke-linecap="round">{voluta(470, 128, 1, .82)}{voluta(470, 178, 1, .62)}</g>
<circle cx="478" cy="214" r="7" fill="#9aa5b1" stroke="#0a0b0e" stroke-width="1.5"/><path d="M473 214H483" stroke="#15181d" stroke-width="2"/>
<g class="gun-fiesta"><path d="M74 158C110 196 146 190 190 190C236 190 270 170 330 172" fill="none" stroke="#2d6b4e" stroke-width="3"/>{foquitos}
<g transform="translate(330 176)"><path d="M0 0C-26 -22 -40 -4 -30 10C-22 18 -8 10 0 0C8 10 22 18 30 10C40 -4 26 -22 0 0Z" fill="#D8372F" stroke="#7a120e" stroke-width="1.5"/><path d="M-3 4L-16 44L-4 38L2 48L6 6Z" fill="#B82A24"/><circle r="6.5" fill="#F2C14E"/></g></g>
</svg>'''


def tambor():
    """El tambor de frente: aparece al abrir el arma. Cada recámara es un botón grande y quieto."""
    dientes = ''.join(f'M{f(pol(148, a)[0])} {f(pol(148, a)[1])}L{f(pol(141, a)[0])} {f(pol(141, a)[1])}' for a in range(0, 360, 4))
    muescas = ''.join(f'<path d="M-13 -151C-11 -128 11 -128 13 -151Z" transform="rotate({k * 60 + 30})" fill="#050608" stroke="rgba(233,155,99,.5)"/>' for k in range(6))
    estrella = ' '.join(f'{f(pol(30 if i % 2 == 0 else 16, i * 30)[0])},{f(pol(30 if i % 2 == 0 else 16, i * 30)[1])}' for i in range(12))
    balas = ''
    for k, (red, url, nombre, usuario, color) in enumerate(REDES):
        x, y = pol(31, k * 60)
        balas += (f'<button class="bala" type="button" data-bala="{k}" data-url="{e(url)}" data-nombre="{e(nombre)}" data-user="{e(usuario)}" data-icono="#i-{red}" style="--c:{color};left:{f(50 + x)}%;top:{f(50 + y)}%" aria-label="Cargar {e(nombre)}, {e(usuario)}">'
                  f'<span class="bala__cara"><svg aria-hidden="true"><use href="#i-{red}"/></svg></span></button>')
    return f'''<div class="tam" data-rev-tambor aria-hidden="true"><div class="tam__gira" data-rev-cil>
<svg class="tam__svg" viewBox="-156 -156 312 312" aria-hidden="true"><defs><radialGradient id="tCuerpo" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#77828f"/><stop offset=".4" stop-color="#323841"/><stop offset="1" stop-color="#0b0d10"/></radialGradient></defs>
<circle r="151" fill="url(#tCuerpo)" stroke="#0a0b0e" stroke-width="3"/><path d="{dientes}" stroke="rgba(233,155,99,.6)" stroke-width="1.4"/>{muescas}<circle r="133" fill="none" stroke="rgba(255,255,255,.12)"/><polygon points="{estrella}" fill="#1a1e24" stroke="#E99B63" stroke-width="1.6"/><circle r="8" fill="#E99B63"/></svg>
{balas}</div><i class="tam__marca" aria-hidden="true"></i></div>'''


def revolver():
    rivales = ''.join(f'''<button class="rr__rival rr__rival--{n}" type="button" data-rival="{n}" aria-label="Jugar a la ruleta contra {n.capitalize()}"><span class="masc__globo" aria-hidden="true"></span><span class="rr__cuerpo">{titere(n)}</span></button>''' for n in ('claude', 'codex'))
    return f'''<section class="rev rr" id="revolver" data-rev data-fase="libre" aria-labelledby="rr-title">
  <div class="rr__fondo" aria-hidden="true"><i class="rr__luz"></i><i class="rr__mesa"></i><canvas class="rr__humo"></canvas></div>
  <h2 class="rr__tit" id="rr-title">Seis balas, seis redes.</h2>
  <div class="rr__mesa-juego">
    {rivales}
    <div class="rev__escena">
      <canvas class="rev__gl" data-rev-gl aria-hidden="true"></canvas>
      <div class="gun" data-rev-gun><div class="gun__espejo">{arma()}
        <span class="gun__fuego" aria-hidden="true"><i></i><i></i></span><span class="gun__humo" aria-hidden="true"><i></i><i></i><i></i></span>
        <button class="gun__abrir" type="button" data-rev-abrir aria-label="Abrir el tambor"></button>
        <button class="gun__gatillo" type="button" data-rev-gatillo aria-label="Apretar el gatillo"></button></div>
      </div>
      {tambor()}
    </div>
  </div>
  <div class="rr__panel"><p class="rr__msg" aria-live="polite"><strong data-rr-msg>Abre el tambor.</strong><span data-rr-sub>Cada bala es una de mis redes.</span></p><div class="rr__acc" data-rr-acc></div></div>
  <div class="rr__carta" data-rr-carta role="dialog" aria-label="Resultado de la ruleta" hidden></div>
</section>'''
