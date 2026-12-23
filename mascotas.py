"""Mascotas originales de JinfaX: Kipu (llamita-robot de cobre) y Bit (cuy-robot de jade).
SVG propio con patas, orejas y gorro animables desde src/css/mascotas.css. build.py las inserta en la
barra de carga de la entrada y en la «pandilla» que corre por el sitio.
"""


def gorro(x, y, giro, esc=1):
    return f'''<g class="m-gorro" transform="translate({x} {y}) rotate({giro}) scale({esc})">
<path d="M-11 0C-9 -13 0 -20 12 -15C17 -13 19 -7 18 -2C13 -8 11 -7 10 0Z" fill="#D8372F"/><path d="M-6 -3C-3 -11 4 -16 11 -14" fill="none" stroke="#FF8B78" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>
<rect x="-13" y="-3" width="25" height="7" rx="3.5" fill="#F7F3EA"/><circle cx="18" cy="-1" r="4.4" fill="#F7F3EA"/></g>'''


def kipu():
    pata = lambda x, n, c: f'<g class="m-pata m-pata--{n}" style="transform-origin:{x}px 60px"><rect x="{x - 4}" y="56" width="8" height="24" rx="4" fill="{c}"/><rect x="{x - 5}" y="77" width="11" height="6" rx="3" fill="#3A2112"/></g>'
    return f'''<svg class="masc__svg" viewBox="0 0 100 88" aria-hidden="true"><g class="m-cuerpo">
{pata(28, 1, '#8E5531')}{pata(60, 2, '#8E5531')}
<path class="m-cola" d="M16 42C6 40 5 30 11 27C15 30 14 36 20 38Z" fill="#F3DDBF"/>
<rect x="14" y="34" width="56" height="30" rx="15" fill="#E3A06B"/><path d="M17 45C18 38 24 36 30 36H56" fill="none" stroke="#FFD9AE" stroke-width="3" stroke-linecap="round"/>
<path d="M27 33H53L56 55H24Z" fill="#B3382E"/><path d="M26 39H54M25 50H55" stroke="#F2C14E" stroke-width="2.4"/><path d="M29 45l4 -3 4 3 4 -3 4 3 4 -3 3 3" fill="none" stroke="#FFF3DC" stroke-width="1.8"/>
{pata(34, 3, '#C97A45')}{pata(66, 4, '#C97A45')}
<g class="m-cabeza" style="transform-origin:66px 44px">
<path d="M58 48V24C58 14 64 9 73 9H78C86 9 91 14 91 20C91 26 87 29 80 29H74V46C74 53 58 54 58 48Z" fill="#E3A06B"/>
<path class="m-oreja" d="M62 14C58 6 59 0 62 -2C67 2 68 8 68 13Z" fill="#C97A45"/>
<rect x="72" y="13" width="17" height="11" rx="5.5" fill="#15181E"/><g class="m-ojos" fill="#FFD9AE"><rect x="75" y="16" width="3.4" height="5" rx="1.7"/><rect x="82" y="16" width="3.4" height="5" rx="1.7"/></g>
<path d="M57 40H75V46H57Z" fill="#2F8F6B"/><path class="m-bufanda" d="M60 44L52 60L59 62L66 45Z" fill="#2F8F6B"/><path d="M57 43H75" stroke="#BFEBD5" stroke-width="1.4" stroke-dasharray="3 3"/>
{gorro(73, 10, -8, .82)}</g></g></svg>'''


def bit():
    pata = lambda x, n, c: f'<g class="m-pata m-pata--{n}" style="transform-origin:{x}px 68px"><rect x="{x - 5}" y="66" width="10" height="15" rx="5" fill="{c}"/><rect x="{x - 5}" y="77" width="14" height="6" rx="3" fill="#F3B9A6"/></g>'
    return f'''<svg class="masc__svg" viewBox="0 0 100 88" aria-hidden="true"><g class="m-cuerpo">
{pata(30, 1, '#35705A')}{pata(66, 2, '#35705A')}
<path d="M12 60C10 38 28 29 50 29C74 29 92 40 92 56C92 69 80 73 66 73H28C18 73 13 69 12 60Z" fill="#6FAE8C"/>
<path d="M12 60C10 38 28 29 44 29C36 42 34 58 38 73H28C18 73 13 69 12 60Z" fill="#F4EBDD"/><path d="M22 42C27 36 34 34 41 34" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
<path class="m-cola" d="M14 48L5 43L11 52L3 55L13 58Z" fill="#F4EBDD"/>
{pata(36, 3, '#4E8D72')}{pata(72, 4, '#4E8D72')}
<g class="m-cabeza" style="transform-origin:60px 56px">
<path class="m-oreja" d="M54 36C46 32 46 22 52 21C60 21 63 28 62 35Z" fill="#35705A"/><path d="M55 33C51 30 51 26 54 25C58 26 59 30 59 33Z" fill="#F3B9A6"/>
<rect x="63" y="42" width="25" height="14" rx="7" fill="#15181E"/><g class="m-ojos" fill="#B6FFE0"><circle cx="70" cy="49" r="2.8"/><circle cx="81" cy="49" r="2.8"/></g>
<ellipse cx="91" cy="58" rx="3" ry="2.2" fill="#F3B9A6"/><path d="M85 62l-1 5h5l-1 -5Z" fill="#fff"/>
<path d="M46 66C54 73 66 74 76 71L74 65C66 67 57 66 50 61Z" fill="#D8372F"/>
{gorro(67, 34, 6, .95)}</g></g></svg>'''


def corredores():
    """Para la barra de carga de la entrada."""
    return f'<span class="masc is-corre masc--kipu">{kipu()}</span><span class="masc is-corre masc--bit">{bit()}</span>'


def pandilla():
    return f'''<div class="pandilla" id="pandilla" role="group" aria-label="Mascotas de JinfaX">
  <button class="masc masc--bit" type="button" data-masc="bit" aria-label="Bit, el cuy-robot: tócalo para que salte"><span class="masc__globo" aria-hidden="true"></span><span class="masc__giro">{bit()}</span></button>
  <button class="masc masc--kipu" type="button" data-masc="kipu" aria-label="Kipu, la llamita-robot: tócala para que salte"><span class="masc__globo" aria-hidden="true"></span><span class="masc__giro">{kipu()}</span></button>
</div>'''
