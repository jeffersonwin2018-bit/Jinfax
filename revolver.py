"""Tambor de revólver: las 6 redes de JinfaX son 6 balas. build.py lo inserta en <!--REVOLVER-->.
Todo es SVG generado aquí (sin imágenes). Detalles de diseño originales:
- glifos de cazador: un anillo de símbolos hechos de trazos y puntos, inventados con una semilla fija
- costillas biomecánicas dentro de las estrías del tambor
- anillo de código que gira alrededor
La animación (giro, carga de balas, láser de tres puntos) vive en src/js/revolver.js y src/css/portada.css.
"""
import math, random
from html import escape as e

# (red, url, nombre, usuario, color de marca en RGB)
REDES = [
    ('instagram', 'https://www.instagram.com/jinfaxzz/', 'Instagram', '@jinfaxzz', '225, 48, 108'),
    ('tiktok', 'https://www.tiktok.com/@jinfaxzz', 'TikTok', '@jinfaxzz', '37, 244, 238'),
    ('youtube', 'https://www.youtube.com/@JeffDaloi-H2O', 'YouTube', '@JeffDaloi-H2O', '255, 40, 60'),
    ('spotify', 'https://open.spotify.com/user/31gklt2b5hemwskot6hznydvma3q', 'Spotify', 'Mis playlists', '30, 215, 96'),
    ('facebook', 'https://www.facebook.com/profile.php?id=61574070666802', 'Facebook', 'JinfaX', '24, 119, 242'),
    ('x', 'https://x.com/JeffersonluneIC', 'X', '@JeffersonluneIC', '237, 234, 227'),
]
RC = 96        # radio donde están las recámaras
R_CIL = 156    # radio del tambor
f = lambda v: f'{v:.1f}'.rstrip('0').rstrip('.')


def pol(r, grados):
    a = math.radians(grados - 90)
    return r * math.cos(a), r * math.sin(a)


def glifo(rnd):
    """Un símbolo de cazador: trazos verticales, muescas y puntos en una celda de 10×16."""
    p = []
    cols = rnd.choice([1, 2, 2, 3])
    for c in range(cols):
        x = -4 + c * (8 / max(1, cols - 1)) if cols > 1 else 0
        if rnd.random() < .75:
            y0, y1 = sorted([rnd.choice([-8, -5, -2]), rnd.choice([2, 5, 8])])
            p.append(f'M{f(x)} {y0}V{y1}')
        for _ in range(rnd.randint(0, 2)):
            y = rnd.choice([-7, -4, 0, 4, 7]); d = rnd.choice([-3, 3])
            p.append(f'M{f(x)} {y}h{d}')
    if rnd.random() < .5:
        y = rnd.choice([-8, 8]); p.append(f'M-5 {y}L0 {y - (3 if y > 0 else -3)}L5 {y}')
    puntos = ''.join(f'<circle cx="{f(rnd.uniform(-4, 4))}" cy="{rnd.choice([-6, 0, 6])}" r=".9"/>' for _ in range(rnd.randint(0, 2)))
    return f'<path d="{"".join(p)}"/>{puntos}'


def anillo_glifos():
    rnd = random.Random(1987)
    n = 30
    out = []
    for i in range(n):
        x, y = pol(178, i * 360 / n)
        out.append(f'<g transform="translate({f(x)} {f(y)}) rotate({f(i * 360 / n)})">{glifo(rnd)}</g>')
    return ''.join(out)


def estrias():
    """Las 6 estrías entre recámaras, con costillas curvas por dentro (biomecánico)."""
    out = []
    for k in range(6):
        ang = k * 60 + 30
        costillas = ''.join(f'<path d="M-6 {f(-r)}Q0 {f(-r - 3.2)} 6 {f(-r)}"/>' for r in range(112, 146, 4))
        out.append(f'<g transform="rotate({ang})"><rect class="rv-estria" x="-9" y="-150" width="18" height="44" rx="9"/><g class="rv-costillas">{costillas}</g></g>')
    return ''.join(out)


def moleteado():
    return ''.join(f'M{f(pol(R_CIL, a)[0])} {f(pol(R_CIL, a)[1])}L{f(pol(R_CIL - (6 if i % 2 else 3.5), a)[0])} {f(pol(R_CIL - (6 if i % 2 else 3.5), a)[1])}'
                   for i, a in enumerate(x * 2.5 for x in range(144)))


def estrella():
    pts = []
    for i in range(12):
        r = 24 if i % 2 == 0 else 13
        x, y = pol(r, i * 30)
        pts.append(f'{f(x)},{f(y)}')
    return ' '.join(pts)


def bala(k, red, url, nombre, usuario, color):
    x, y = pol(RC, k * 60)
    sello = f'{nombre.upper()} ✦ {usuario.upper()} ✦ JINFAX ✦ '
    return f'''<g class="rv-recamara" transform="translate({f(x)} {f(y)})">
  <circle class="rv-hueco" r="41"/>
  <a class="bala" data-red="{red}" data-k="{k}" href="{url}" target="_blank" rel="noopener" aria-label="{e(nombre)}: {e(usuario)}" style="--c:{color}">
    <circle class="bala__aro" r="38"/>
    <circle class="bala__borde" r="35.5"/>
    <circle class="bala__culote" r="30"/>
    <path id="sello{k}" class="rv-guia" d="M0 -23.5a23.5 23.5 0 1 1 0 47a23.5 23.5 0 1 1 0 -47"/>
    <text class="bala__sello"><textPath href="#sello{k}">{e(sello)}</textPath></text>
    <circle class="bala__fulminante" r="15.5"/>
    <g class="bala__golpe"><circle r="5.5"/><circle r="2.4"/></g>
  </a>
</g>'''


def icono(k, red):
    x, y = pol(RC, k * 60)
    return f'<span class="rev__ic" data-k="{k}" style="left:{f((205 + x) / 4.1)}%;top:{f((205 + y) / 4.1)}%"><svg><use href="#i-{red}"/></svg></span>'


def codigo():
    rnd = random.Random(42)
    sim = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉ0123456789'
    return ''.join(rnd.choice(sim) for _ in range(150))


def revolver():
    balas = ''.join(bala(k, *r) for k, r in enumerate(REDES))
    iconos = ''.join(icono(k, r[0]) for k, r in enumerate(REDES))
    links = ''.join(f'<li><a href="{u}" target="_blank" rel="noopener">{e(n)} <span>{e(h)}</span></a></li>' for _, u, n, h, _ in REDES)
    r0 = REDES[0]
    vb = 'viewBox="-205 -205 410 410"'
    # Cada capa es un SVG propio que solo gira con transform (lo compone la GPU, no se repinta)
    return f'''<div class="rev" data-rev style="--c:{r0[4]}">
  <div class="rev__tambor">
    <svg class="rev__capa rev__codigo" {vb} aria-hidden="true"><defs><path id="rvOrbita" d="M0 -194a194 194 0 1 1 0 388a194 194 0 1 1 0 -388"/></defs><text><textPath href="#rvOrbita">{codigo()}</textPath></text></svg>
    <svg class="rev__capa rev__glifos" {vb} aria-hidden="true">{anillo_glifos()}</svg>
    <div class="rev__capa rev__cil" data-rev-cil>
      <svg {vb} role="group" aria-label="Mis redes: un tambor de revólver con seis balas, cada una es una red">
        <defs>
          <radialGradient id="rvCulote" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#E8A777"/><stop offset=".55" stop-color="#9A5C34"/><stop offset="1" stop-color="#3A2112"/></radialGradient>
          <radialGradient id="rvFulm" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#2A2E36"/><stop offset="1" stop-color="#0A0B0E"/></radialGradient>
          <radialGradient id="rvCuerpo" cx="42%" cy="36%" r="72%"><stop offset="0" stop-color="#262B33"/><stop offset=".75" stop-color="#101318"/><stop offset="1" stop-color="#07080A"/></radialGradient>
        </defs>
        <circle class="rv-cuerpo" r="{R_CIL}"/>
        <path class="rv-moleteado" d="{moleteado()}"/>
        <circle class="rv-filo" r="{R_CIL - 9}"/>
        {estrias()}
        <polygon class="rv-eyector" points="{estrella()}"/>
        <circle class="rv-perno" r="6"/>
        {balas}
      </svg>
      {iconos}
    </div>
    <svg class="rev__capa rev__mira" {vb} aria-hidden="true">
      <path class="rv-mira" d="M0 -166V-188M-8 -181L0 -170L8 -181"/>
      <g class="rv-laser" transform="translate(0 {-RC})"><circle cx="0" cy="-21" r="2.2"/><circle cx="-18.2" cy="10.5" r="2.2"/><circle cx="18.2" cy="10.5" r="2.2"/></g>
    </svg>
    <svg class="rev__capa rev__fogonazo" {vb} aria-hidden="true"><g transform="translate(0 -170)"><path d="M0 0L-9 -26L-2 -15L0 -34L3 -15L10 -27L5 -6Z"/><circle r="5"/></g></svg>
  </div>
  <div class="rev__info" aria-live="polite">
    <span class="rev__k">Recámara <b data-rev-n>1</b>/6 · <i data-rev-estado>cargada</i></span>
    <a class="rev__nombre" data-rev-link data-rev-nombre href="{r0[1]}" target="_blank" rel="noopener">{e(r0[2])}</a>
    <span class="rev__user" data-rev-user>{e(r0[3])}</span>
    <div class="rev__acc">
      <a class="rev__seguir" data-rev-link href="{r0[1]}" target="_blank" rel="noopener"><span>Seguir</span><svg><use href="#i-external"/></svg></a>
      <button class="rev__girar" type="button" data-rev-girar aria-label="Girar el tambor"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v4h-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    </div>
  </div>
  <ul class="sr-only">{links}</ul>
</div>'''
