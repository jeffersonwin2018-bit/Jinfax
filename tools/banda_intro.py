"""Banda sonora de la película de entrada: música original sintetizada, efectos y mezcla con las voces.
Uso:  python tools/banda_intro.py VOCES SALIDA.wav     (necesita numpy, scipy y soundfile)
Los segundos de TOMAS son los mismos cortes que tools/collage/escenas.js.
"""
import functools, json, os, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

VOCES, OUT = sys.argv[1:3]
SR = 48000
INI = dict(vida=0, pregunta=5.75, cielo=8.6, medir=12.3, nietzsche=17.3, laotse=24.0, angel=30.8, simio=36.3, multitud=40.2, suenos=43.5, vertigo=48.2, practica=55.2, manos=63.9, todo=68.3, final=74.5)
TOTAL = 85.5
ENTRA = {'p1': 1.7, 'p2': 5.85, 'p3': 9.1, 'p4': 17.8, 'p5': 24.4, 'p6': 31.1, 'p7': 36.5, 'p8': 40.5, 'p9': 43.9, 'p10': 48.6, 'p11': 55.6, 'p12': 64.2, 'p13': 65.9, 'p14': 68.8, 'p15': 75.4, 'p16': 77.7}
N = int(TOTAL * SR); rng = np.random.default_rng(3)
seco, humedo, sfx = (np.zeros((N + SR * 6, 2)) for _ in range(3))
filt = lambda x, tipo, fr, o=2: sosfilt(butter(o, fr, tipo, fs=SR, output='sos'), x)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
S = {k: v for k, v in INI.items()}


def pon(bus, x, t, pan=0., g=1.):
    i = int(t * SR); x = x[:len(bus) - i] * g; a = (pan + 1) * np.pi / 4
    bus[i:i + len(x), 0] += x * np.cos(a) * 1.41; bus[i:i + len(x), 1] += x * np.sin(a) * 1.41


@functools.lru_cache(maxsize=80)
def nota(m, d, tipo, ata=.6, cae=1.2):
    n = int((d + cae) * SR); t = np.arange(n) / SR; f0 = hz(m); y = np.zeros(n)
    env = np.minimum(1, t / ata) ** 1.5 * np.where(t > d, np.exp(-(t - d) * 3.5 / cae), 1); env *= np.minimum(1, (n / SR - t) * 12)
    for des in ((-.0035, .0031) if tipo != 'metal' else (0.0012,)):
        vib = 1 + .0028 * np.minimum(1, t / 1.5) * np.sin(2 * np.pi * (5.1 + des * 60) * t + des * 900)
        fase = 2 * np.pi * f0 * (1 + des) * np.cumsum(vib) / SR
        for h in range(1, 15):
            fh = f0 * h
            if fh > 7000: break
            if tipo == 'cuerda': a = 1 / h * np.exp(-fh / 2600)
            elif tipo == 'coro': a = (np.exp(-((fh - 620) / 260) ** 2) + .55 * np.exp(-((fh - 1080) / 240) ** 2) + .16 * np.exp(-((fh - 2700) / 420) ** 2) + .16 * np.exp(-fh / 500)) / h ** .35
            else: a = 1 / h ** .75 * np.exp(-h * (1.15 - .8 * env) * .42)
            y += a * np.sin(fase * h + h * des * 777)
    if tipo == 'coro': y += filt(rng.standard_normal(n), 'bandpass', [500, 1500]) * .05
    return y * env


def acorde(t, d, notas, tipo, g, ata=.7):
    for i, m in enumerate(notas): pon(humedo if tipo == 'coro' else seco, nota(m, d, tipo, ata), t, (i / max(1, len(notas) - 1) - .5) * 1.1, g / len(notas) ** .5)


def tambor(t, g=1., f0=82):
    n = int(1.6 * SR); x = np.arange(n) / SR; f_ = f0 * (.52 + .48 * np.exp(-x * 16)); y = np.sin(2 * np.pi * np.cumsum(f_) / SR) * np.exp(-x * 4.2) + filt(rng.standard_normal(n), 'lowpass', 900) * np.exp(-x * 34) * .9
    pon(seco, y, t, rng.uniform(-.25, .25), g * .5); pon(humedo, y, t, 0, g * .3)


def campana(m, t, g=1., pan=0.):
    n = int(2.6 * SR); x = np.arange(n) / SR; y = sum(a * np.sin(2 * np.pi * hz(m) * r * x) * np.exp(-x * c) for r, a, c in ((1, 1, 2), (2.756, .45, 4.5), (5.4, .2, 8), (.5, .2, 1.6)))
    pon(humedo, y, t, pan, g * .1); pon(seco, y, t, pan, g * .05)


def soplo(t, d, f1, f2, g, pan=0., pot=2.):
    n = int(d * SR); x = np.linspace(0, 1, n); r = rng.standard_normal(n); a = filt(r, 'bandpass', [f1 * .6, f1 * 1.6]); b = filt(r, 'bandpass', [f2 * .6, f2 * 1.6]); w = np.sin(np.pi * x) ** pot
    pon(sfx, (a * (1 - x) + b * x) * w, t, pan, g)


def hierro(t, g, base=190):
    n = int(1.9 * SR); x = np.arange(n) / SR; y = sum(np.sin(2 * np.pi * base * r * x + r) * np.exp(-x * (3 + r * .8)) / (1 + i * .35) for i, r in enumerate((1, 2.32, 3.87, 5.13, 7.4, 9.9)))
    pon(sfx, y + filt(rng.standard_normal(n), 'highpass', 2500) * np.exp(-x * 60), t, rng.uniform(-.4, .4), g); pon(humedo, y, t, 0, g * .5)


def golpe(t, g=1.): tambor(t, 1.5 * g, 60); tambor(t + .015, 1.1 * g, 42); soplo(t - .9, .92, 300, 6000, .20 * g, 0, 3.2)


def punteo(m, t, g=1., pan=0., d=2.2):  # cuerda pulsada (Karplus-Strong)
    n = int(d * SR); p = int(SR / hz(m)); b = rng.uniform(-1, 1, p); y = np.zeros(n + p); y[:p] = b - b.mean()
    for a in range(p, n + p, p): k = min(p, n + p - a); q = y[a - p:a]; y[a:a + k] = (.498 * (q + np.roll(q, 1)))[:k]
    y = y[p:] * np.minimum(1, np.arange(n) / 90) * np.linspace(1, 0, n) ** .4; pon(seco, y, t, pan, g * .30); pon(humedo, y, t, pan, g * .24)


def palma(t, g=1.):
    n = int(.16 * SR); x = np.arange(n) / SR; y = filt(rng.standard_normal(n), 'bandpass', [900, 3200]) * (np.exp(-x * 38) + .5 * np.exp(-np.abs(x - .012) * 300)); pon(seco, y, t, .1, g * .4); pon(humedo, y, t, 0, g * .12)


# ---------- Música: re menor que termina en re mayor ----------
acorde(0, 5.6, [38, 45, 50], 'cuerda', .20, 2.2); acorde(1.2, 4.6, [62, 65, 69], 'coro', .13, 2)
for i, m in enumerate([74, 77, 81, 76, 74]): campana(m, .9 + i * 1.0, .9, (-1) ** i * .4)
Q = S['pregunta']; golpe(Q, .8)  # la pregunta: marcha juguetona
for i in range(9): t = Q + i * .3125; punteo([38, 45, 41, 45, 38, 45, 43, 45, 46][i], t, .9, -.2, 1.); tambor(t, .8 if i % 2 == 0 else .3, 88); (palma(t, .8) if i % 2 else None)
C = S['cielo']; golpe(C, .7); acorde(C, 3.8, [41, 53, 57, 60, 65], 'cuerda', .19, .5); acorde(C, 3.8, [65, 69, 72, 77], 'coro', .24, .5); acorde(C + .1, 3.6, [41, 48], 'metal', .09, .8)
for i, m in enumerate([77, 81, 84, 89, 84, 81]): campana(m, C + .3 + i * .5, .7, .3 - i * .1)
M = S['medir']
for i in range(18): punteo([62, 69, 65, 70][i % 4] + 12 * (i % 3 == 0), M + i * .13, .5, (-1) ** i * .5, .5)
acorde(M, 2.3, [38, 50, 58], 'cuerda', .12, .3); golpe(M + 2.35, .8); acorde(M + 2.6, 2.2, [26, 38], 'cuerda', .20, .8); campana(62, M + 3.0, .9)
Z = S['nietzsche']; golpe(Z + .15, .8); acorde(Z, 4.0, [38, 50, 53, 57], 'cuerda', .17, .5)
for i in range(8): t = Z + .1 + i * .5; punteo([38, 38, 41, 38, 43, 38, 41, 45][i], t, .8, -.15, 1.1); tambor(t, .35 + i * .05, 92)
G = Z + 4.05; golpe(G, 1.25); acorde(G, 2.6, [38, 45, 50, 57, 62, 65], 'metal', .20, .05); acorde(G, 2.6, [57, 62, 65, 69], 'coro', .22, .15); acorde(G, 2.6, [38, 50, 57], 'cuerda', .22, .1)
for i in range(1, 9): tambor(G + i * .3125, .55 if i % 2 == 0 else .3, 84); (palma(G + i * .3125, .7) if i % 2 else None)
L = S['laotse']; acorde(L, 6.4, [43, 50], 'cuerda', .10, 1.6)  # pentatónica, agua y aire
for t, m in [(0, 67), (.5, 69), (.9, 74), (1.7, 72), (2.3, 69), (2.8, 67), (3.7, 62), (4.1, 64), (4.5, 67), (4.7, 69), (4.9, 72), (5.1, 74), (5.3, 79), (6.0, 76)]: punteo(m, L + .15 + t, .85, .25 * np.sin(t * 2), 2.6)
for t, d, m in [(1.3, 1.2, 79), (3.2, 1.0, 76), (4.8, 1.9, 81)]: pon(humedo, nota(m, d, 'coro', .3, .8) + filt(rng.standard_normal(int((d + .8) * SR)), 'bandpass', [1500, 3500]) * .04, L + t, -.2, .10)
A = S['angel']; golpe(A, .5); acorde(A, 3.0, [46, 53, 58, 62], 'cuerda', .17, .6); acorde(A + 2.7, 2.9, [43, 55, 58, 62, 67], 'cuerda', .20, .6); acorde(A + .2, 2.8, [70, 74, 77], 'coro', .16, .6); acorde(A + 2.7, 2.9, [67, 74, 79, 82], 'coro', .26, .6)
for i in range(20): campana([74, 79, 82, 86, 91][i % 5], A + 2.7 + i * .14, .30, np.sin(i))
O = S['simio']  # los días pasan, arrastrados… y llega el viernes
for i in range(4): t = O + .1 + i * .5625; punteo(38 - (i % 2) * 5, t, 1.1, -.1, .8); punteo(45, t + .28, .6, .2, .5); tambor(t, .8, 76); palma(t + .28, .5)
F = O + 2.38; golpe(F, 1.); acorde(F, 1.4, [50, 57, 62, 66, 69, 74], 'metal', .20, .03)
for i in range(6): t = F + i * .25; punteo([62, 66, 69, 74, 69, 74][i], t, 1., .2, .7); palma(t + .125, .8); tambor(t, .7, 90)
U = S['multitud']; acorde(U, 3.2, [38, 41, 45, 50], 'cuerda', .20, .3)
for i in range(11): tambor(U + i * .3, .75, 66); palma(U + i * .3 + .15, .22)
W = S['suenos']; acorde(W, 2.6, [46, 58, 62, 65, 70], 'cuerda', .16, .5); acorde(W, 2.6, [70, 74, 77, 82], 'coro', .20, .4)
for i, m in enumerate([82, 86, 89, 94, 89, 86, 82]): campana(m, W + .2 + i * .3, .6, np.sin(i * 2) * .6)
for i, m in enumerate([82, 79, 77, 74, 70, 67, 65, 62, 58, 53]): punteo(m, W + 2.55 + i * .17, .8, .5 - i * .1, 1.4)
acorde(W + 2.7, 1.9, [43, 46, 50], 'cuerda', .17, .6)
Y = S['vertigo']
for i, m in enumerate([50, 51, 56, 57]): pon(seco, nota(m, 2.5, 'cuerda', .5, .2), Y + i * .1, (i - 1.5) * .4, .055); pon(humedo, nota(m + 12, 2.4, 'cuerda', 1.2, .2), Y + .2, -(i - 1.5) * .4, .05)
B = Y + 2.75; golpe(B, 1.2); soplo(B - 1.6, 1.62, 200, 5200, .22, 0, 3.4)
for t, d, c in [(0, 2.2, [46, 53, 58, 62, 65]), (2.2, 2.1, [48, 55, 60, 64, 67])]: acorde(B + t, d, c, 'cuerda', .22, .25); acorde(B + t, d, c[2:], 'coro', .24, .25); acorde(B + t, d, c[:2], 'metal', .10, .2)
for t, d, m in [(0, .8, 70), (.8, .5, 72), (1.3, .9, 74), (2.2, .9, 76), (3.1, 1.2, 79)]: pon(seco, nota(m, d, 'metal', .08, .5), B + t, .2, .055); pon(humedo, nota(m, d, 'metal', .08, .5), B + t, .1, .07)
P = S['practica']  # la torre crece; después, cien intentos cada vez más rápidos
for i, c in enumerate([[38, 50, 57, 62], [41, 53, 57, 65]]): acorde(P + i * 1.83, 1.83, c, 'cuerda', .19, .3); acorde(P + i * 1.83, 1.83, c[1:], 'coro', .13 + .05 * i, .4)
for i in range(12): punteo([50, 57, 62, 65, 69, 65][i % 6], P + i * .305, .8, (-1) ** i * .3, .9); (tambor(P + i * .305, .5 + i * .04, 84) if i % 2 == 0 else None)
K = P + 3.65
for i in range(20): t = K + i / 7; tambor(t, .45 + .028 * i, 78 + i * 1.5); palma(t + .07, .30 + i * .02); punteo(50 + [0, 3, 7, 10][i % 4] + i // 4, t, .6, (-1) ** i * .4, .4)
soplo(K + .9, 1.85, 260, 7000, .3, 0, 3); X = K + 2.75; golpe(X, 1.5)
for t, d, c in [(0, 2.2, [38, 50, 57, 62, 66, 69])]: acorde(X, d, c, 'cuerda', .26, .05); acorde(X, d, c[2:], 'metal', .20, .04); acorde(X, d, [62, 66, 69, 74], 'coro', .26, .08)
for i, m in enumerate([86, 90, 93, 98]): campana(m, X + i * .07, 1.4, (i - 1.5) * .3)
H = S['manos']; acorde(H, 1.9, [43, 55, 59, 62], 'cuerda', .15, .4); acorde(H, 1.8, [67, 71, 74], 'coro', .18, .4); acorde(H + 1.85, 2.4, [45, 52, 57, 61], 'cuerda', .20, .3); tambor(H + 1.9, 1.1, 66); tambor(H + 2.5, .7, 72)
soplo(H + 2.6, 1.8, 240, 7500, .34, 0, 3.2)
J = S['todo']; golpe(J, 1.5)
for i, c in enumerate([[38, 50, 57, 62, 66], [43, 50, 59, 62, 67], [47, 54, 59, 62, 66], [45, 52, 57, 61, 64]]):
    t = J + i * 1.5; acorde(t, 1.5, c, 'cuerda', .23, .15); acorde(t, 1.5, [x + 12 for x in c[2:]], 'coro', .23, .15); acorde(t, 1.5, c[:3], 'metal', .12, .08); tambor(t, 1.1, 66)
    for q in range(1, 4): tambor(t + q * .375, .5, 92); palma(t + q * .375, .35 if q != 2 else .8)
    for q in range(6): punteo(c[2 + q % 3] + 12, t + q * .25, .55, (-1) ** q * .4, .8)
V = S['final']; acorde(V, 3.1, [43, 50, 55, 59], 'cuerda', .14, .8); acorde(V + .2, 2.9, [67, 71, 74], 'coro', .14, 1.)
for i, m in enumerate([74, 78, 81, 79, 78]): campana(m, V + .3 + i * .55, .8, (-1) ** i * .3)
soplo(V + 1.4, 1.75, 240, 6800, .26, 0, 3.2); E_ = V + 3.05; tambor(E_, .6, 58); acorde(E_, 2.2, [45, 52, 57, 62, 64], 'cuerda', .20, .3); acorde(E_, 2.2, [69, 74, 76], 'coro', .20, .4)
fin = V + 5.2; golpe(fin, 1.5); acorde(fin, 4.2, [38, 50, 57, 62, 66, 69, 74], 'cuerda', .32, .1); acorde(fin, 4.2, [62, 66, 69, 74, 78], 'coro', .34, .15); acorde(fin, 3.6, [38, 45, 50, 57, 62], 'metal', .22, .05); campana(86, fin, 1.4)

# ---------- Efectos ----------
n = N; t = np.arange(n) / SR; ru = rng.standard_normal(n + SR)
for ch in (0, 1):  # viento
    r = ru[ch * SR // 2:][:n]; v = filt(r, 'bandpass', [260, 760]) * (.6 + .4 * np.sin(2 * np.pi * .11 * t + ch)) + filt(r, 'bandpass', [900, 1900]) * .35 * (.5 + .5 * np.sin(2 * np.pi * .17 * t + 2 + ch * .7))
    sfx[:n, ch] += v * np.interp(t, [0, 1, Q - .1, Q, M + 2.4, M + 3.2, Z - .1, Z, A - .1, A + .3, O - .1, O, Y - .1, Y + .2, P, V, V + 1, TOTAL], [0, .07, .06, 0, 0, .09, .07, 0, 0, .06, .05, 0, 0, .13, .02, .02, .08, .03])
for t0 in list(S.values())[1:]: soplo(t0 - .16, .34, 700, 4200, .20, rng.uniform(-.4, .4), 2.5)  # hoja de papel que pasa en cada corte
for t0 in (Q + .1, Q + .28, Q + .44, Q + .56, Q + .7, G + .03, F, U + .15, U + .4, U + .7, *[W + .15 + i * .16 for i in range(7)], *[J + .05 + i * .12 for i in range(10)], J + .92): soplo(t0, .07, 1800, 5200, .34, rng.uniform(-.6, .6), .7)  # recortes que se pegan
for a in (2.0, 3.6, 5.0): soplo(L + a, 2.0, 240, 1300, .30, np.sin(a * 3) * .5, 1.6)  # la ola
for i in range(18): soplo(M + i * .13, .02, 3000, 6500, .16, (-1) ** i * .6, .6)
for i in range(40): soplo(F + .1 + rng.uniform(0, 1.3), rng.uniform(.01, .04), 2200, 6500, .2 * rng.uniform(.3, 1), rng.uniform(-.9, .9), .5)  # pirotecnia
for i in range(50): soplo(X + .05 + rng.uniform(0, 1.8), rng.uniform(.01, .04), 2200, 6500, .2 * rng.uniform(.3, 1), rng.uniform(-.9, .9), .5)
for i in range(70): soplo(E_ + rng.uniform(0, 7), rng.uniform(.008, .03), 1500, 3800, .12 * rng.uniform(.2, 1), rng.uniform(-1, 1), .5)  # chispas del portal

# ---------- Mezcla ----------
def sala(seg, brillo):
    k = int(seg * SR); e = np.arange(k) / SR; ir = rng.standard_normal((k, 2)) * np.exp(-e * 6.9 / seg)[:, None]; ir = np.stack([filt(filt(ir[:, c], 'lowpass', brillo), 'highpass', 160) for c in (0, 1)], 1); return ir / np.sqrt((ir ** 2).sum(0))


ir = sala(2.8, 5400); L = len(seco); env = humedo + seco * .45 + sfx * .22
mus = seco * .8 + np.stack([fftconvolve(env[:, c], ir[:, c])[:L] for c in (0, 1)], 1) * .62
voz = np.zeros((L, 2))
for l, d in ENTRA.items():
    y, _ = sf.read(os.path.join(VOCES, l + '.wav')); y = y * (.14 / np.sqrt((y[np.abs(y).max(1) > .02] ** 2).mean())); i = int(d * SR); voz[i:i + len(y)] += y[:L - i]
voz *= .135 / np.sqrt((voz[np.abs(voz).max(1) > .02] ** 2).mean())
e = np.abs(voz).max(1); b = int(.02 * SR); e = np.convolve(e, np.ones(b * 6) / (b * 6), 'same'); baja = 1 - .74 * np.clip(e / .05, 0, 1); baja = np.convolve(baja, np.ones(b * 9) / (b * 9), 'same')[:, None]
ref = np.sqrt((mus[int(S['vertigo'] * SR):int(S['manos'] * SR)] ** 2).mean()); mus *= .16 / ref
y = mus * baja + sfx * (.75 * (.35 + .65 * baja)) + voz; y = y[:N]
y = np.tanh(y * 1.12) / 1.02; y[-int(1.2 * SR):] *= np.linspace(1, 0, int(1.2 * SR))[:, None] ** .7; y *= min(1, .93 / np.abs(y).max())
sf.write(OUT, y, SR); print('duración', round(TOTAL, 2), 'pico', round(np.abs(y).max(), 2)); print(json.dumps({k: round(v, 3) for k, v in S.items()}))
for k in ENTRA:
    i = int(ENTRA[k] * SR); z = slice(i, i + 2 * SR); m = (mus * baja)[z] + sfx[z] * .75 * (.35 + .65 * baja[z]); print(k, 'voz sobre fondo', round(20 * np.log10(np.sqrt((voz[z] ** 2).mean()) / np.sqrt((m ** 2).mean())), 1), 'dB')
