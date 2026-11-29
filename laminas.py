"""Láminas: obras de dominio público con ficha de museo, una por página.
En el HTML de una página se escribe <!--LAM:clave--> y build.py lo reemplaza por la lámina.
grabado=True  → se muestra en negativo (líneas claras sobre tinta) y se "entinta" al hacer scroll.
grabado=False → pintura: empieza en tinta y cobre y se "restaura" a color al hacer scroll.
Imágenes en sitio/assets/arte/<clave>-<ancho>.webp, descargadas de Wikimedia Commons (dominio público).
"""
from html import escape as e
from urllib.parse import quote

LAMINAS = {
    'melencolia': dict(
        n='I', titulo='Melencolia I', autor='Alberto Durero', anio='1514', tecnica='buril sobre cobre',
        lugar='National Gallery of Art, Washington', w=(720, 1080), r=(1080, 1393), grabado=True,
        file='Albrecht Dürer, Melencolia I, 1514, NGA 6640.jpg',
        nota='Compás, balanza, martillo, un poliedro y un cuadrado mágico. Todas las herramientas en el suelo y el genio sin moverse. Saber cómo hacerlo nunca fue el problema.',
        alt='Grabado de Durero: un ángel alado sentado con la cabeza apoyada en la mano, rodeado de herramientas, un poliedro y un cuadrado mágico'),
    'musicos': dict(
        n='II', titulo='Los músicos', autor='Caravaggio', anio='c. 1597', tecnica='óleo sobre lienzo',
        lugar='The Metropolitan Museum of Art, Nueva York', w=(720, 1080, 1440), r=(1440, 1118),
        file='The Musicians MET DP-687-001.jpg',
        nota='Uno afina el laúd, otro repasa la partitura, nadie está tocando todavía. Caravaggio pintó el ensayo, no el concierto: la parte que nadie aplaude y de la que depende todo.',
        alt='Pintura de Caravaggio: cuatro jóvenes músicos con laúd y partituras, uno afinando su instrumento'),
    'mateo': dict(
        n='III', titulo='La vocación de San Mateo', autor='Caravaggio', anio='1599–1600', tecnica='óleo sobre lienzo',
        lugar='Capilla Contarelli, San Luigi dei Francesi, Roma', w=(720, 1080, 1440), r=(1440, 1364),
        file='Michelangelo Caravaggio 040.jpg',
        nota='Una sola entrada de luz y una diagonal que cruza el cuadro. No hace falta señalar al protagonista: la luz ya lo eligió. Antes de cualquier grade, decide de dónde viene la luz.',
        alt='Pintura de Caravaggio: un haz de luz diagonal entra en una sala oscura y cae sobre un grupo sentado a la mesa'),
    'juegos': dict(
        n='IV', titulo='Juegos de niños', autor='Pieter Bruegel el Viejo', anio='1560', tecnica='óleo sobre tabla',
        lugar='Kunsthistorisches Museum, Viena', w=(720, 1080, 1440), r=(1440, 1046),
        file='Pieter Bruegel the Elder - Children’s Games - Google Art Project.jpg',
        nota='Unos ochenta juegos distintos en una sola plaza y ningún adulto vigilando. Hace casi quinientos años el relajo ya se tomaba en serio.',
        alt='Pintura de Bruegel: una plaza llena de niños jugando decenas de juegos distintos'),
    'socrates': dict(
        n='V', titulo='La muerte de Sócrates', autor='Jacques-Louis David', anio='1787', tecnica='óleo sobre lienzo',
        lugar='The Metropolitan Museum of Art, Nueva York', w=(720, 1080, 1440), r=(1440, 956),
        file='The Death of Socrates MET DT40.jpg',
        nota='Pudo escapar y no quiso. Sigue hablando mientras le acercan la cicuta, con el dedo hacia arriba. Coherencia hasta el final, aunque cueste todo.',
        alt='Pintura de David: Sócrates sentado en la cama, con un dedo en alto, alarga la mano hacia la copa de cicuta rodeado de discípulos que lloran'),
    'goya': dict(
        n='VI', titulo='El sueño de la razón produce monstruos', autor='Francisco de Goya', anio='1799',
        tecnica='aguafuerte y aguatinta · Los Caprichos, n.º 43',
        lugar='The Metropolitan Museum of Art, Nueva York', w=(720, 984), r=(984, 1509), grabado=True,
        file="Plate 43 from 'Los Caprichos'- The sleep of reason produces monsters (El sueño de la razon produce monstruos) MET DP816991.jpg",
        nota='El título está escrito en el propio escritorio donde duerme. Cuando la razón se apaga, salen los búhos y los murciélagos. Todo lo de esta página lo elegí despierto.',
        alt='Grabado de Goya: un hombre dormido sobre un escritorio mientras búhos y murciélagos salen de la oscuridad detrás de él'),
    'rembrandt': dict(
        n='VII', titulo='Autorretrato', autor='Rembrandt', anio='1659', tecnica='óleo sobre lienzo',
        lugar='National Gallery of Art, Washington', w=(720, 1080, 1440), r=(1440, 1864),
        file='Rembrandt van Rijn, Self-Portrait, 1659, NGA 79.jpg',
        nota='Se retrató a sí mismo unas ochenta veces, de joven exitoso a viejo en bancarrota. Este lo pintó tres años después de la quiebra. Sin filtro y sin pose: el feed original.',
        alt='Autorretrato de Rembrandt mayor, con boina oscura, mirando de frente'),
    'piranesi': dict(
        n='VIII', titulo='El puente levadizo', autor='Giovanni Battista Piranesi', anio='c. 1761',
        tecnica='aguafuerte · Cárceles imaginarias, lámina VII',
        lugar='Fuera de catálogo', w=(720, 1080), r=(1080, 1443), grabado=True,
        file="Giovanni Battista Piranesi - The Drawbridge, plate VII from the series Carceri d'Invenzione - Google Art Project.jpg",
        nota='Escaleras que no llevan a ningún lado y puentes que no terminan. Piranesi dibujó una prisión imposible. Esta página tampoco existe.',
        alt='Grabado de Piranesi: interior de una prisión gigantesca con puentes, escaleras y arcos que se pierden en la oscuridad'),
}


def _file(key, w):
    return f'/assets/arte/{key}-{720 if w == 720 else 1080 if w <= 1080 else 1440}.webp'


def lamina(key):
    L = LAMINAS[key]
    srcset = ', '.join(f'{_file(key, w)} {w}w' for w in L['w'])
    big, sm = _file(key, L['w'][-1]), _file(key, 720)
    W, H = L['r']
    grab = L.get('grabado')
    img = f'src="{sm}" srcset="{srcset}" sizes="(min-width: 900px) 46vw, 100vw" width="{W}" height="{H}" loading="lazy" decoding="async"'
    meta = f"{e(L['autor'])} · {e(L['tecnica'])}"
    src = 'https://commons.wikimedia.org/wiki/File:' + quote(L['file'].replace(' ', '_'))
    return f'''<section class="section lam-wrap" aria-label="Lámina {L['n']}: {e(L['titulo'])}">
  <figure class="lam lam--{'grabado' if grab else 'pintura'}" data-lam style="--ar:{W / H:.4f}">
    <div class="lam__head reveal" aria-hidden="true"><span>Lám. {L['n']}</span><i></i><span>{e(L['anio'])}</span></div>
    <div class="lam__frame" data-lb data-src="{big}" data-titulo="{e(L['titulo'])}" data-kicker="Lám. {L['n']} · {e(L['autor'])}, {e(L['anio'])}" data-autor="{meta} · {e(L['lugar'])}" data-nota="{e(L['nota'])}" role="button" tabindex="0" aria-label="Ampliar {e(L['titulo'])}, de {e(L['autor'])}" data-cursor="VER">
      <img class="lam__base" {img} alt="">
      <i class="lam__tint" aria-hidden="true"></i>
      <img class="lam__color" {img} alt="{e(L['alt'])}">
      <i class="lam__edge" aria-hidden="true"></i>
      <span class="lam__meter" aria-hidden="true">{'Entintado' if grab else 'Restauración'} <b>0</b>%</span>
    </div>
    <figcaption class="lam__label reveal">
      <h2 class="lam__title">{e(L['titulo'])}</h2>
      <p class="lam__meta">{meta}<br>{e(L['lugar'])}</p>
      <p class="lam__note">{e(L['nota'])}</p>
      <a class="lam__src" href="{src}" target="_blank" rel="noopener">Dominio público · Wikimedia Commons</a>
    </figcaption>
  </figure>
</section>'''
