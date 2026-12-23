"""Labra en oro la joya del homenaje a Michael Jackson: filigrana barroca y monograma MJ, dibujo propio.
uso: python joya.py carpeta_salida   ->  joya.webp (marco de la mirada) y mj.webp (monograma)"""
import cv2, numpy as np, sys, math
O = sys.argv[1]


HOJAS = {}  # relieve propio de cada hoja, por capa


def oro(m, R, sombra=10, veta=.010, seed=1):
    """máscara binaria -> relieve de oro con luz de teatro (BGRA)"""
    d = cv2.distanceTransform(m, cv2.DIST_L2, 5); q = np.minimum(d, R) / R
    h = np.sqrt(np.clip(q * (2 - q), 0, 1)) * R; h = cv2.GaussianBlur(h, (0, 0), 1.9) * 1.25; b = 1
    if id(m) in HOJAS:
        z, ao = HOJAS[id(m)]; h = np.where(z >= 0, z, h); h = cv2.GaussianBlur(h, (0, 0), 1.0); b = cv2.GaussianBlur(ao, (0, 0), .8)[..., None]
    rng = np.random.default_rng(seed); H, W = m.shape
    n = cv2.GaussianBlur(rng.random((H, W), np.float32), (0, 0), 1.1); n2 = cv2.resize(rng.random((H // 26 + 2, W // 26 + 2), np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
    h += (n - .5) * R * veta * 3
    gx = cv2.Sobel(h, cv2.CV_32F, 1, 0, ksize=3) / 8; gy = cv2.Sobel(h, cv2.CV_32F, 0, 1, ksize=3) / 8; z = 1 / np.sqrt(gx * gx + gy * gy + 1); nx, ny = -gx * z, -gy * z
    # reflejo de un estudio: franja clara arriba, oscura al medio, rebote cálido abajo
    r = ny * 1.02 + nx * .34 + (n2 - .5) * .10 - .10 * np.linspace(1, -1, H, dtype=np.float32)[:, None]
    xs = [-1.1, -.80, -.52, -.28, -.05, .22, .50, .78, 1.1]
    pal = np.array([[255, 250, 226], [255, 232, 160], [240, 186, 88], [176, 116, 40], [247, 206, 122], [150, 92, 30], [46, 22, 7], [96, 50, 16], [232, 160, 78]], np.float32)
    c = np.dstack([np.interp(r, xs, pal[:, k]) for k in (2, 1, 0)]).astype(np.float32)
    l = np.clip(nx * -.42 + ny * -.62 + z * .66, 0, 1); c = c * (.50 + .66 * l[..., None]) + np.array([190, 232, 255], np.float32) * (np.clip(l, 0, 1) ** 34)[..., None] * .95
    c = c * b
    a = np.clip(d / 1.6, 0, 1); a = cv2.GaussianBlur(a, (0, 0), .8)
    som = cv2.GaussianBlur(np.roll(m, sombra, 0).astype(np.float32) / 255, (0, 0), sombra * .9) * .62
    al = a + som * (1 - a); return np.dstack([c * (a / np.maximum(al, 1e-4))[..., None], al * 255]).clip(0, 255)


def encima(b, f):
    fa = f[..., 3:] / 255; ba = b[..., 3:] / 255; al = fa + ba * (1 - fa)
    return np.dstack([(f[..., :3] * fa + b[..., :3] * ba * (1 - fa)) / np.maximum(al, 1e-4), al * 255])


# ---------- filigrana: media joya que luego se refleja ----------
W, H = 2000, 1240; cx, cy = W // 2, H // 2


def trazo(m, pts, w0, w1, punta=True):
    n = len(pts)
    for i, (x, y) in enumerate(pts):
        t = i / (n - 1); w = w0 + (w1 - w0) * t; w *= min(1, .12 + t / .22 * .88) if punta else 1; cv2.circle(m, (int(x * 8), int(y * 8)), int(max(1.6, w) * 8), 255, -1, cv2.LINE_AA, 3)


def bezier(p, n=260): p = np.array(p, float); t = np.linspace(0, 1, n)[:, None]; return (1 - t) ** 3 * p[0] + 3 * (1 - t) ** 2 * t * p[1] + 3 * (1 - t) * t * t * p[2] + t ** 3 * p[3]


def voluta(x, y, ang, r, giro=1, vueltas=1.55, n=420):
    """sale de (x,y) en dirección ang y se enrosca con radio r"""
    a0 = ang - giro * math.pi / 2; c = np.array([x - math.cos(a0) * r, y - math.sin(a0) * r]); t = np.linspace(0, 1, n); a = a0 + giro * t * vueltas * 2 * math.pi; rr = r * (1 - t) ** 1.12 + r * .10
    return np.stack([c[0] + np.cos(a) * rr, c[1] + np.sin(a) * rr], 1)


def hoja(m, x, y, ang, l, w, curva=.5):
    """hoja de acanto con cuerpo redondo, nervadura hundida y borde en sombra"""
    n = 60; t = np.linspace(0, 1, n); a = ang + curva * t; X = x + np.cumsum(np.cos(a)) * l / n; Y = y + np.cumsum(np.sin(a)) * l / n; g = np.maximum(.8, w * np.sin(math.pi * np.minimum(1, t ** .62)) ** .9)
    iz = np.stack([X - np.sin(a) * g, Y + np.cos(a) * g], 1); de = np.stack([X + np.sin(a) * g, Y - np.cos(a) * g], 1); po = np.vstack([iz, de[::-1]])
    x0, y0 = np.maximum(po.min(0) - 4, 0).astype(int); x1, y1 = np.minimum(po.max(0) + 5, [W, H]).astype(int)
    if x1 <= x0 or y1 <= y0: return
    k = np.zeros((y1 - y0, x1 - x0), np.uint8); cv2.fillPoly(k, [np.int32((po - [x0, y0]) * 8)], 255, cv2.LINE_AA, 3); d = cv2.distanceTransform(((k > 110) * 255).astype(np.uint8), cv2.DIST_L2, 3)
    v = np.full(k.shape, 255, np.uint8); cv2.polylines(v, [np.int32(np.stack([X - x0, Y - y0], 1)[3:-12] * 8)], False, 0, 1, cv2.LINE_AA, 3); ve = cv2.distanceTransform(v, cv2.DIST_L2, 3)
    R = max(3., w * .95); q = np.minimum(d, R) / R; z = np.sqrt(np.clip(q * (2 - q), 0, 1)) * R * 1.15 - np.exp(-(np.minimum(ve, 400) / max(1.3, w * .13)) ** 2) * w * .30
    Z, A = HOJAS.setdefault(id(m), (np.full((H, W), -1, np.float32), np.ones((H, W), np.float32))); s_ = k > 110; zona = (slice(y0, y1), slice(x0, x1))
    afuera = cv2.GaussianBlur(k.astype(np.float32) / 255, (0, 0), 3.2); A[zona] = np.where(s_, .42 + .58 * np.clip(d / 4.5, 0, 1), A[zona] * (1 - .55 * afuera)); Z[zona] = np.where(s_, np.maximum(z, 0), Z[zona]); m[zona] = np.maximum(m[zona], k)


fino, atras, medio, frente = (np.zeros((H, W), np.uint8) for _ in range(4))
D = lambda x, y: (cx + x, cy + y)
def rama(m, p, w0, w1, hojas=(), hm=None, lado=1, lh=70):
    b = bezier([D(*q) for q in p]); trazo(m, b, w0, w1)
    for t in hojas:
        i = int(t * 259); x, y = b[i]; dx, dy = b[min(259, i + 2)] - b[max(0, i - 2)]; a = math.atan2(dy, dx); L = lh * 1.75 * (1.15 - .4 * abs(t - .45))
        for of, k, w in ((.98, .62, .105), (.62, .86, .10), (.26, 1., .085)): hoja(hm, x, y, a + lado * of, L * k, L * k * w, -lado * .85 * of - lado * .18)
        hoja(hm, x, y, a - lado * .55, L * .62, L * .06, lado * .75)
    return b[-1], math.atan2(*(b[-1] - b[-6])[::-1])
# ceja de oro: arco alto que abraza los ojos
e, a = rama(medio, [(40, -238), (240, -372), (560, -372), (742, -196)], 25, 15, (.16, .32, .48, .64, .8), frente, -1, 92); trazo(medio, voluta(*e, a, 84, 1), 15, 5, False)
e, a = rama(atras, [(120, -292), (250, -470), (470, -520), (620, -430)], 17, 10, (.3, .55, .8), atras, -1, 84); trazo(atras, voluta(*e, a, 66, 1, 1.4), 10, 4, False)
e, a = rama(atras, [(420, -376), (560, -470), (760, -470), (852, -350)], 13, 8, (.4, .7), atras, -1, 66); trazo(atras, voluta(*e, a, 48, 1, 1.4), 8, 3, False)
# costado: la joya se cierra y cae como un antifaz
e, a = rama(medio, [(770, -150), (930, -60), (930, 92), (800, 170)], 15, 21, (.22, .42, .62), frente, -1, 80); trazo(medio, voluta(*e, a, 70, 1, 1.5), 21, 5, False)
e, a = rama(atras, [(842, -40), (980, -60), (968, 110), (900, 210)], 9, 7, (.35, .65), atras, -1, 60)
# abajo: dos volutas que se encuentran bajo la nariz
e, a = rama(medio, [(760, 214), (560, 356), (300, 330), (168, 214)], 20, 17, (.18, .36, .54, .72), frente, 1, 88); trazo(medio, voluta(*e, a, 72, 1, 1.5), 17, 5, False)
e, a = rama(atras, [(640, 290), (520, 470), (300, 500), (150, 400)], 13, 11, (.28, .52, .76), atras, 1, 78); trazo(atras, voluta(*e, a, 62, 1, 1.45), 11, 4, False)
e, a = rama(atras, [(300, 470), (220, 560), (90, 570), (0, 520)], 9, 9, (.3, .6), atras, 1, 54)
for x, y, a, l, r, g in ((180, -330, -1.9, 120, 34, 1), (330, -400, -1.5, 110, 30, -1), (520, -400, -1.1, 120, 34, 1), (690, -300, -.7, 120, 36, 1), (800, -230, -.5, 110, 32, 1), (900, 40, .1, 70, 24, 1), (880, 160, .9, 90, 30, -1), (720, 270, 1.2, 120, 34, -1), (560, 350, 1.6, 120, 36, 1), (400, 370, 1.9, 120, 34, -1), (230, 330, 2.2, 110, 30, 1), (360, -300, 1.2, 60, 20, 1), (620, -240, 1.9, 56, 20, -1), (420, 280, -1.3, 54, 19, 1)):
    x, y = D(x, y); q = np.array([x + math.cos(a) * l, y + math.sin(a) * l]); b = bezier([(x, y), (x + math.cos(a - .5 * g) * l * .4, y + math.sin(a - .5 * g) * l * .4), (q[0] - math.cos(a + .3 * g) * l * .3, q[1] - math.sin(a + .3 * g) * l * .3), q], 90); trazo(fino, b, 6, 5, False); trazo(fino, voluta(*q, a + .3 * g, r, g, 1.35, 200), 5, 2.4, False); hoja(fino, *b[45], a - g * .8, l * .55, l * .05, g * .7)
# perlas en las cejas y broche central
for i, t in enumerate(np.linspace(.02, .98, 24)):
    x, y = bezier([D(*q) for q in [(60, -196), (250, -318), (540, -318), (700, -158)]])[int(t * 259)]; cv2.circle(frente, (int(x * 8), int(y * 8)), int((6.5 + 3.5 * math.sin(t * 3.14)) * 8), 255, -1, cv2.LINE_AA, 3)
for m in (fino, atras, medio, frente):
    izq = m[:, ::-1] > m; m[:] = np.maximum(m, m[:, ::-1])
    if id(m) in HOJAS:
        for q in HOJAS[id(m)]: q[:, :W // 2] = q[:, ::-1][:, :W // 2]
for s_ in (-1, 1): # broche central, abajo: palmeta
    for of, l, w in ((1.25, 150, 15), (.85, 176, 17), (.45, 196, 18)): hoja(frente, cx, cy + 470, -math.pi / 2 + s_ * of, l, w, -s_ * of * .75)
    hoja(frente, cx, cy + 474, math.pi / 2 + s_ * .8, 110, 11, -s_ * 1.3)
hoja(frente, cx, cy + 480, -math.pi / 2, 220, 17, 0); hoja(frente, cx, cy + 466, math.pi / 2, 126, 13, 0); cv2.circle(frente, (cx * 8, (cy + 474) * 8), 23 * 8, 255, -1, cv2.LINE_AA, 3)
def bi(m):
    b = ((m > 127) * 255).astype(np.uint8)
    if id(m) in HOJAS: HOJAS[id(b)] = HOJAS[id(m)]; VIVAS.append(b)
    return b
VIVAS = []
j = oro(bi(fino), 6, 7, seed=5); j[..., :3] *= .62; k = oro(bi(atras), 13, 9, seed=2); k[..., :3] *= .82; j = encima(j, k)
j = encima(j, oro(bi(medio), 17, 12, seed=3)); j = encima(j, oro(bi(frente), 11, 7, seed=4))
cv2.imwrite(O + '/joya.webp', cv2.resize(j.astype(np.uint8), (1600, 992), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 84])

# ---------- monograma: la J nace del último trazo de la M ----------
S = 8; m = np.zeros((900, 900), np.uint8); P = lambda *p: cv2.fillPoly(m, [np.int32([(x * S, y * S) for x, y in p])], 255, cv2.LINE_AA, 3)
P((196, 214), (330, 214), (330, 228), (283, 236), (283, 592), (330, 600), (330, 614), (196, 614), (196, 600), (243, 592), (243, 236), (196, 228))       # asta fina de la M
P((262, 214), (356, 214), (474, 470), (446, 540))                                                                                                         # diagonal gruesa
P((446, 540), (424, 492), (566, 214), (592, 214))                                                                                                         # diagonal fina
P((552, 214), (716, 214), (716, 228), (668, 238), (668, 640), (584, 640), (584, 238), (552, 228))                                                         # asta gruesa: M y J a la vez
t = np.linspace(0, 1, 300); ang = t * math.pi * .93
for a_, k in zip(ang, t): x = 466 + 160 * math.cos(a_); y = 640 + 132 * math.sin(a_); cv2.circle(m, (int(x * S), int(y * S)), int((42 * (1 - k) ** .8 + 9) * S), 255, -1, cv2.LINE_AA, 3)
cv2.circle(m, (326 * S, 668 * S), 34 * S, 255, -1, cv2.LINE_AA, 3)
P((330, 168), (302, 70), (376, 122), (456, 34), (536, 122), (610, 70), (582, 168))                                                                        # corona
for x, y in ((302, 62), (456, 26), (610, 62)): cv2.circle(m, (x * S, y * S), 15 * S, 255, -1, cv2.LINE_AA, 3)
cv2.rectangle(m, (326, 178), (586, 194), 255, -1)
cv2.imwrite(O + '/mj.webp', cv2.resize(oro(bi(m), 21, 9, .004, 7)[10:830, 150:760].astype(np.uint8), None, fx=.8, fy=.8, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 88])
