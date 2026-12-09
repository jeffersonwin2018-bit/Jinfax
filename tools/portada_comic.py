"""Portada de Amenidades (Baje de pepa): arte cómico original, pop-art con trama de puntos.
Uso: python tools/portada_comic.py  → sitio/assets/arte/comic-relajo.webp (900×900)
Necesita las fuentes de Windows Impact y Segoe UI Symbol.
"""
import math, random, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

S = 1800  # se dibuja al doble y se reduce (bordes limpios)
OUT = os.path.join(os.path.dirname(__file__), '..', 'sitio', 'assets', 'arte', 'comic-relajo.webp')
F = 'C:/Windows/Fonts/'
impact = lambda n: ImageFont.truetype(F + 'impact.ttf', n)
simbolo = lambda n: ImageFont.truetype(F + 'seguisym.ttf', n)
TINTA = (14, 10, 12)
rnd = random.Random(7)

img = Image.new('RGB', (S, S), (255, 214, 64))
d = ImageDraw.Draw(img)

# 1. rayos de velocidad desde el centro de la explosión
cx, cy = int(S * .55), int(S * .44)
for i in range(48):
    a0 = i * 2 * math.pi / 48
    a1 = a0 + math.pi / 48
    col = (255, 186, 38) if i % 2 else (255, 226, 96)
    d.polygon([(cx, cy), (cx + 3000 * math.cos(a0), cy + 3000 * math.sin(a0)), (cx + 3000 * math.cos(a1), cy + 3000 * math.sin(a1))], fill=col)

# 2. trama de puntos (halftone) que crece hacia las esquinas
paso = 30
for y in range(0, S + paso, paso):
    for x in range(0, S + paso, paso):
        ox = (y // paso % 2) * paso / 2
        dist = math.hypot(x + ox - cx, y - cy) / (S * .75)
        r = max(0, min(1, dist - .25)) * 12
        if r > .6:
            d.ellipse((x + ox - r, y - r, x + ox + r, y + r), fill=(232, 70, 52))

# 3. viñetas: dos paneles inclinados con borde negro
def panel(poly, fondo):
    d.polygon(poly, fill=fondo)
    d.line(poly + [poly[0]], fill=TINTA, width=16, joint='curve')

panel([(70, 1180), (760, 1110), (800, 1720), (90, 1740)], (40, 168, 214))
# trama azul oscuro en el panel del caballo
for y in range(1120, 1740, 26):
    for x in range(80, 800, 26):
        if d.im.getpixel((x, y)) == (40, 168, 214):
            d.ellipse((x - 5, y - 5, x + 5, y + 5), fill=(24, 120, 170))
# caballo de ajedrez con sombra desplazada
kf = simbolo(560)
d.text((180 + 22, 1150 + 22), '♞', font=kf, fill=TINTA)
d.text((180, 1150), '♞', font=kf, fill=(255, 250, 240), stroke_width=14, stroke_fill=TINTA)

# 4. explosión central (estrella irregular)
def estrella(cx, cy, r1, r2, n, rot=0):
    pts = []
    for i in range(n * 2):
        r = (r1 if i % 2 == 0 else r2) * (1 + rnd.uniform(-.08, .08))
        a = rot + i * math.pi / n
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts

sombra = estrella(cx + 30, cy + 34, 700, 470, 15, .2)
d.polygon(sombra, fill=TINTA)
bur = estrella(cx, cy, 700, 470, 15, .2)
d.polygon(bur, fill=(255, 255, 250))
d.line(bur + [bur[0]], fill=TINTA, width=18, joint='curve')

# texto rotado dentro de la explosión
def texto_rot(txt, font, centro, ang, fill, stroke, sw, sombra_off=0):
    w, h = d.textbbox((0, 0), txt, font=font, stroke_width=sw)[2:]
    capa = Image.new('RGBA', (w + 80, h + 80), (0, 0, 0, 0))
    cd = ImageDraw.Draw(capa)
    if sombra_off:
        cd.text((40 + sombra_off, 40 + sombra_off), txt, font=font, fill=TINTA, stroke_width=sw, stroke_fill=TINTA)
    cd.text((40, 40), txt, font=font, fill=fill, stroke_width=sw, stroke_fill=stroke)
    capa = capa.rotate(ang, resample=Image.BICUBIC, expand=True)
    img.paste(capa, (int(centro[0] - capa.width / 2), int(centro[1] - capa.height / 2)), capa)

texto_rot('¡BAJE', impact(300), (cx - 10, cy - 170), 8, (232, 52, 60), TINTA, 12, 18)
texto_rot('DE PEPA!', impact(250), (cx + 20, cy + 120), 8, (40, 150, 210), TINTA, 12, 18)

# 5. globo de diálogo arriba a la izquierda (el quiz)
gx0, gy0, gx1, gy1 = 70, 70, 820, 470
d.rounded_rectangle((gx0 + 18, gy0 + 18, gx1 + 18, gy1 + 18), radius=200, fill=TINTA)
d.rounded_rectangle((gx0, gy0, gx1, gy1), radius=200, fill=(255, 255, 250), outline=TINTA, width=16)
cola = [(560, 440), (760, 640), (660, 430)]
d.polygon(cola, fill=(255, 255, 250))
d.line([(560, 452), (760, 640), (670, 452)], fill=TINTA, width=16, joint='curve')
d.rectangle((566, 438, 662, 456), fill=(255, 255, 250))
q = impact(124)
d.text((445, 200), '¿CUÁNTO', font=q, fill=TINTA, anchor='mm')
d.text((445, 330), 'SABES?', font=q, fill=(232, 52, 60), anchor='mm', stroke_width=5, stroke_fill=TINTA)

# 6. onomatopeya "POW!" abajo a la derecha
texto_rot('POW!', impact(300), (1290, 1480), -12, (255, 220, 50), TINTA, 16, 22)
# chispas de impacto
for a in range(0, 360, 30):
    r0, r1 = 300, 380 + (a % 60) * 1.5
    x0, y0 = 1290 + r0 * math.cos(math.radians(a)), 1480 + r0 * .6 * math.sin(math.radians(a))
    x1, y1 = 1290 + r1 * math.cos(math.radians(a)), 1480 + r1 * .6 * math.sin(math.radians(a))
    if not (150 < a < 230):
        d.line((x0, y0, x1, y1), fill=TINTA, width=14)

# 7. dado
dx, dy, lado = 1430, 160, 230
d.rounded_rectangle((dx + 16, dy + 16, dx + lado + 16, dy + lado + 16), radius=40, fill=TINTA)
d.rounded_rectangle((dx, dy, dx + lado, dy + lado), radius=40, fill=(255, 255, 250), outline=TINTA, width=14)
for px, py in [(.25, .25), (.75, .25), (.5, .5), (.25, .75), (.75, .75)]:
    x, y = dx + px * lado, dy + py * lado
    d.ellipse((x - 20, y - 20, x + 20, y + 20), fill=(232, 52, 60))

# 8. firma
d.text((dx + lado // 2 + 8, dy + lado + 90), 'JINFAX', font=impact(64), fill=TINTA, anchor='mm', stroke_width=7, stroke_fill=(255, 255, 250))

# marco final
d.rectangle((0, 0, S - 1, S - 1), outline=TINTA, width=40)
img = img.resize((900, 900), Image.LANCZOS)
os.makedirs(os.path.dirname(OUT), exist_ok=True)
img.save(OUT, quality=88)
print('ok', OUT)
