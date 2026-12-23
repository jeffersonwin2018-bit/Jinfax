"""Prepara el arte de la entrada épica (se corre una sola vez; el resultado queda en sitio/assets/epica).
Uso:  py tools/arte_epica.py CARPETA   con 1.webp (mascotas), 2.png (Blake), 3.webp (Cabanel) y 4.webp (Nietzsche)
· Corta cada mascota en piezas (cuerpo, patas, brazos, ojos) para poder animarlas como un títere.
· Agranda las pinturas y les pinta un mapa de profundidad para que se muevan en relieve.
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageChops
SRC = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'sitio', 'assets', 'epica')
os.makedirs(OUT, exist_ok=True)

# ---------- Mascotas ----------
base = Image.open(os.path.join(SRC, '1.webp')).convert('RGBA')
base.putalpha(base.getchannel('A').point(lambda a: 0 if a < 24 else a))


def recorta(poli):
    m = Image.new('L', base.size, 0)
    ImageDraw.Draw(m).polygon(poli, fill=255)
    im = base.copy()
    im.putalpha(ImageChops.multiply(base.getchannel('A'), m.filter(ImageFilter.GaussianBlur(1))))
    return im


def rellena(im, caja):
    """Borra un ojo pintando encima, fila a fila, el color que hay a sus lados."""
    x0, y0, x1, y1 = caja
    px = im.load()
    for y in range(y0, y1):
        a, b = px[x0 - 3, y], px[x1 + 3, y]
        for x in range(x0, x1):
            t = (x - x0) / (x1 - x0)
            px[x, y] = tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3)) + (255,)


rect = lambda a, b, c, d: [(a, b), (c, b), (c, d), (a, d)]
# nombre: (polígono, pivote x, pivote y)
TITERES = {
    'claude': {
        'marco': (30, 150, 938, 760),
        'patas': {'p1': (rect(136, 600, 288, 760), 215, 610), 'p2': (rect(288, 600, 446, 760), 365, 610), 'p3': (rect(490, 600, 630, 760), 560, 610), 'p4': (rect(636, 600, 796, 760), 720, 610)},
        'corte': 652,
        'brazos': {'b1': ([(30, 270), (198, 270), (198, 400), (178, 430), (172, 520), (80, 520), (30, 440)], 185, 455), 'b2': ([(796, 300), (950, 300), (950, 450), (800, 540), (796, 540)], 800, 480)},
        'ojos': {'o1': (522, 350, 585, 490), 'o2': (687, 368, 744, 498)},
    },
    'codex': {
        'marco': (942, 120, 1745, 760),
        'patas': {'p1': (rect(1108, 640, 1280, 760), 1190, 640), 'p2': (rect(1365, 640, 1540, 760), 1455, 640)},
        'corte': 664,
        'brazos': {},
        'ojos': {'o1': (1332, 316, 1400, 434), 'o2': (1492, 330, 1558, 444), 'cur': (1420, 550, 1526, 590)},
    },
}
ESC = 0.68
datos = {}
for nombre, t in TITERES.items():
    mx0, my0, mx1, my1 = t['marco']
    cuerpo = base.copy()
    a = cuerpo.getchannel('A'); d = ImageDraw.Draw(a)
    d.rectangle((0, t['corte'], *base.size), fill=0)
    d.rectangle((0, 0, mx0, base.size[1]), fill=0); d.rectangle((mx1, 0, *base.size), fill=0)
    for poli, *_ in t['brazos'].values():
        d.polygon(poli, fill=0)
    cuerpo.putalpha(a)
    piezas = []
    for k, (poli, px, py) in t['patas'].items():
        piezas.append((k, recorta(poli), px, py))
    for k, (poli, px, py) in t['brazos'].items():
        piezas.append((k, recorta(poli), px, py))
    ojos = []
    for k, caja in t['ojos'].items():
        im = Image.new('RGBA', base.size); trozo = base.crop(caja).convert('RGBA')
        # solo lo oscuro (ojo) y lo casi blanco (brillo, cursor) forman la pieza
        p = trozo.load()
        for y in range(trozo.height):
            for x in range(trozo.width):
                r, g, b, _ = p[x, y]; lum = (r * 3 + g * 6 + b) / 10; claro = min(r, g, b)
                v = max(0, min(255, int((70 - lum) * 9))) if k != 'cur' else 0
                v = max(v, max(0, min(255, int((claro - 170) * 6))))
                p[x, y] = (r, g, b, v)
        im.paste(trozo, caja[:2]); ojos.append((k, im, (caja[0] + caja[2]) // 2, (caja[1] + caja[3]) // 2))
        rellena(cuerpo, caja)
    piezas += [('cuerpo', cuerpo, (mx0 + mx1) // 2, t['corte'])] + ojos
    # atlas: piezas apiladas en filas
    cajas = []
    for k, im, px, py in piezas:
        bb = im.getchannel('A').getbbox(); r = im.crop(bb)
        r = r.resize((round(r.width * ESC), round(r.height * ESC)), Image.LANCZOS); cajas.append((k, r, bb, px, py))
    W = max(r.width for _, r, *_ in cajas) + 4; x = y = alto = 0; sitio = []
    for k, r, bb, px, py in sorted(cajas, key=lambda c: -c[1].height):
        if x + r.width + 4 > W: x, y, alto = 0, y + alto + 4, 0
        sitio.append((k, x, y)); x += r.width + 4; alto = max(alto, r.height)
    H = y + alto; atlas = Image.new('RGBA', (W, H)); pos = {k: (x, y) for k, x, y in sitio}
    mw, mh = mx1 - mx0, my1 - my0; info = []
    for k, r, bb, px, py in cajas:
        ax, ay = pos[k]; atlas.paste(r, (ax, ay))
        pc = lambda v: round(v * 100, 3)
        info.append({'k': k, 'l': pc((bb[0] - mx0) / mw), 't': pc((bb[1] - my0) / mh), 'w': pc((bb[2] - bb[0]) / mw), 'h': pc((bb[3] - bb[1]) / mh),
                     'bs': pc(W / r.width), 'bh': pc(H / r.height), 'bx': pc(ax / max(1, W - r.width)), 'by': pc(ay / max(1, H - r.height)),
                     'ox': pc((px - bb[0]) / (bb[2] - bb[0])), 'oy': pc((py - bb[1]) / (bb[3] - bb[1]))})
    atlas.save(os.path.join(OUT, f'{nombre}.webp'), quality=86, method=6)
    datos[nombre] = {'ratio': round(mw / mh, 4), 'piezas': info}
json.dump(datos, open(os.path.join(ROOT, 'tools', 'titeres.json'), 'w'), indent=0)

# ---------- Pinturas + profundidad (negro = lejos, blanco = cerca) ----------


def profundidad(nombre, tam, formas, fondo, blur):
    m = Image.new('L', tam, 0); d = ImageDraw.Draw(m); w, h = tam
    for y in range(h):
        d.line((0, y, w, y), fill=int(fondo[0] + (fondo[1] - fondo[0]) * (y / h) ** 1.6))
    for tono, pts in formas:
        d.polygon([(x * w, y * h) for x, y in pts], fill=tono)
    m.filter(ImageFilter.GaussianBlur(blur)).save(os.path.join(OUT, f'{nombre}-z.webp'), quality=80)


ang = Image.open(os.path.join(SRC, '3.webp')).convert('RGB')
ang = ang.crop((0, 8, 1140, 723)).resize((1600, 1003), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 70, 2))
ang.save(os.path.join(OUT, 'angel.webp'), quality=80, method=6)
profundidad('angel', (320, 200), [
    (120, [(.02, .4), (.13, .16), (.19, .2), (.2, .5), (.3, .8), (.45, 1), (.05, 1)]), (150, [(.68, .55), (.8, .54), (.93, .7), (.9, .85), (.66, .82)]),
    (205, [(.18, .45), (.27, .33), (.3, .18), (.38, .17), (.44, .28), (.55, .3), (.57, .45), (.64, .45), (.67, .62), (.99, .84), (.84, .94), (.62, .91), (.3, .85), (.2, .68)]),
    (240, [(.26, .2), (.33, .16), (.44, .26), (.43, .34), (.3, .32)])], (10, 150), 5)

from PIL import ImageOps
sim = Image.open(os.path.join(SRC, '2.png')).convert('RGB').crop((3, 3, 247, 176)).filter(ImageFilter.GaussianBlur(.55))
sim = sim.resize((1220, 865), Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.6)).filter(ImageFilter.UnsharpMask(5, 55, 2))


def lienzo(im):  # trama de tela y pincel: disimula que el original mide solo 250 px
    r = Image.blend(Image.effect_noise(im.size, 60).filter(ImageFilter.GaussianBlur(1.3)), Image.effect_noise(im.size, 40), .35).convert('RGB')
    return Image.blend(im, ImageChops.overlay(im, r), .62)


lienzo(sim).save(os.path.join(OUT, 'simio.webp'), quality=72, method=6)
# versión vertical para el celular: el cuadro entero, prolongado arriba y abajo con su propio reflejo desenfocado
vh = 1500; alto = Image.new('RGB', (1220, vh)); y0 = 300
alto.paste(ImageOps.flip(sim).crop((0, 865 - y0, 1220, 865)), (0, 0)); alto.paste(ImageOps.flip(sim).crop((0, 0, 1220, vh - y0 - 865)), (0, y0 + 865))
alto = alto.filter(ImageFilter.GaussianBlur(9)); m = Image.new('L', (1220, 865), 255); d = ImageDraw.Draw(m)
for k in range(60): d.line((0, k, 1220, k), fill=int(k * 4.25)); d.line((0, 864 - k, 1220, 864 - k), fill=int(k * 4.25))
alto.paste(sim, (0, y0), m); lienzo(alto).resize((1000, 1230), Image.LANCZOS).save(os.path.join(OUT, 'simio-v.webp'), quality=72, method=6)
profundidad('simio', (320, 226), [(190, [(.05, .87), (.3, .72), (.36, .3), (.5, .24), (.72, .2), (.86, .14), (.93, .3), (.92, .56), (.8, .6), (.77, .84), (.62, .86), (.58, .6), (.44, .62), (.42, .86), (.1, .95)]), (240, [(.75, .16), (.88, .14), (.92, .5), (.78, .52)])], (20, 160), 5)

profundidad('simio-v', (240, 295), [(190, [(x, .2 + y * .577) for x, y in [(.05, .87), (.3, .72), (.36, .3), (.5, .24), (.72, .2), (.86, .14), (.93, .3), (.92, .56), (.8, .6), (.77, .84), (.62, .86), (.58, .6), (.44, .62), (.42, .86), (.1, .95)]])], (20, 160), 6)
nie = Image.open(os.path.join(SRC, '4.webp')).convert('L').crop((80, 84, 820, 1238))
ImageEnhance.Contrast(nie).enhance(1.12).convert('RGB').save(os.path.join(OUT, 'nietzsche.webp'), quality=80, method=6)
# horizontal para PC: el retrato a la derecha, fundido en la sombra, y sitio para la cita a la izquierda
nz = ImageEnhance.Contrast(nie).enhance(1.12).resize((722, 1126), Image.LANCZOS).crop((0, 0, 722, 900)); hz = Image.new('L', (1600, 900), 26)
m = Image.new('L', (722, 900), 255); d = ImageDraw.Draw(m)
for x in range(300): d.line((x, 0, x, 900), fill=int(255 * (x / 300) ** 1.5))
for x in range(60): d.line((721 - x, 0, 721 - x, 900), fill=int(255 * x / 60))
hz.paste(nz, (830, 0), m); hz.convert('RGB').save(os.path.join(OUT, 'nietzsche-h.webp'), quality=80, method=6)
profundidad('nietzsche-h', (320, 180), [(150, [(.55, 1), (.68, .55), (.8, .6), (.97, .45), (.97, 1)]), (225, [(.66, .4), (.72, .08), (.88, .06), (.95, .3), (.86, .55), (.7, .56)])], (20, 60), 6)
profundidad('nietzsche', (200, 312), [(150, [(.05, .8), (.3, .42), (.48, .46), (.6, .42), (.8, .3), (1, .36), (1, 1), (0, 1)]), (215, [(.36, .3), (.44, .06), (.7, .04), (.9, .2), (.86, .34), (.6, .46), (.4, .42)]), (245, [(.3, .28), (.42, .24), (.4, .5), (.2, .6), (.1, .7), (.3, .4)])], (20, 60), 6)
for f in sorted(os.listdir(OUT)): print(f, os.path.getsize(os.path.join(OUT, f)) // 1024, 'KB')
