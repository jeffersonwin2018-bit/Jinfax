"""Banda sonora de la película de entrada: música original sintetizada, efectos y mezcla con las voces.
Uso:  python tools/banda_intro.py VOCES CITA.wav SALIDA.wav     (necesita numpy, scipy y soundfile)
Los tiempos salen de TOMAS, que es el mismo orden y duración con que se monta el video.
"""
import json, os, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

VOCES, CITA, OUT = sys.argv[1:4]
SR = 48000
TOMAS = [('c1', 362), ('va', 206), ('si', 182), ('ca', 197), ('a1', 154), ('a2', 199), ('a3', 110), ('ho', 172), ('ro', 94), ('sa', 451 + 80)]
INI, f = {}, 0
for k, n in TOMAS: INI[k] = f / 24; f += n
TOTAL = f / 24
ENTRA = {'s1': ('va', .55), 's2': ('si', .2), 's3': ('ca', .25), 'a1': ('a1', .6), 'a2': ('a2', .3), 'a3': ('a3', .35), 'u1': ('ho', .4), 'u2': ('ro', .3), 'u3': ('sa', .7), 'u4': ('sa', 7.1), 'u5': ('sa', 14.8)}
N = int(TOTAL * SR); rng = np.random.default_rng(3)
seco, humedo, sfx = (np.zeros((N + SR * 6, 2)) for _ in range(3))
filt = lambda x, tipo, fr, o=2: sosfilt(butter(o, fr, tipo, fs=SR, output='sos'), x)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
S = {k: v for k, v in INI.items()}


def pon(bus, x, t, pan=0., g=1.):
    i = int(t * SR); x = x[:len(bus) - i] * g; a = (pan + 1) * np.pi / 4
    bus[i:i + len(x), 0] += x * np.cos(a) * 1.41; bus[i:i + len(x), 1] += x * np.sin(a) * 1.41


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


# ---------- Música ----------
D = S['va']; acorde(D - .4, 4.6, [38, 45, 50], 'cuerda', .20, 1.6); acorde(D + 4.2, 4.2, [34, 46, 53], 'cuerda', .20, 1.2); acorde(D + .5, 7.6, [62, 69], 'cuerda', .045, 2.5)
for i, m in enumerate([81, 77, 76, 74, 77, 69, 70, 72, 74, 69]): campana(m, D + .3 + i * .8, .9, (-1) ** i * .45)
T = S['si']; F = S['a1']; pulso = .5
for i in range(int((F - T) / pulso)):
    t = T + i * pulso; m = [38, 34, 31, 33][min(3, int((t - T) / 4))]; pon(seco, nota(m, .22, 'cuerda', .02, .25), t, -.2, .20 * (1.25 if i % 4 == 0 else .8)); pon(seco, nota(m + 12, .2, 'cuerda', .02, .2), t, .2, .09)
    if i % 4 == 0: tambor(t, .95, 78)
    if i % 8 in (3, 6): tambor(t, .5, 104)
for i, c in enumerate([[50, 57, 62, 65], [46, 53, 58, 62], [43, 50, 55, 58], [45, 52, 57, 61]]): acorde(T + i * 4, 3.9, c, 'coro', .15, .9); acorde(T + i * 4, 3.9, [c[0] - 12, c[1]], 'metal', .08, 1.0)
soplo(F - 2.2, 2.3, 300, 5000, .16, 0, 3)
A = S['a1']
for t, d, c in [(0, 3.2, [46, 53, 58, 62, 65]), (3.2, 3.2, [48, 55, 60, 64, 67]), (6.4, 4.2, [50, 57, 62, 66, 69]), (10.6, 4.1, [49, 57, 61, 64, 69]), (14.7, 2.4, [43, 55, 59, 62, 67]), (17.1, 2.3, [50, 57, 62, 66, 74])]:
    acorde(A + t, d, c, 'cuerda', .20, .8); acorde(A + t, d, c[2:], 'coro', .19, .7); acorde(A + t, d, [c[0] - 12], 'metal', .07, .8)
for t, d, m in [(6.4, 1.3, 62), (7.7, .8, 69), (8.5, 2, 71), (10.6, 1.3, 69), (11.9, .8, 66), (12.7, 2, 64), (14.7, 1.2, 67), (15.9, 1.2, 71), (17.1, 2.3, 74)]: pon(seco, nota(m, d, 'metal', .12, .7), A + t, .25, .062); pon(humedo, nota(m, d, 'metal', .12, .7), A + t, .1, .07)
for t in (0, 3.2, 6.4, 10.6, 14.7): tambor(A + t, 1.05 if t == 6.4 else .7, 70)
H = S['ho']; acorde(H - .2, 3.8, [35, 47, 54], 'cuerda', .19, 1.0); acorde(H + 3.6, 3.6, [31, 43, 50, 58], 'cuerda', .18, .8)
for t, d, m in [(.6, 1.4, 62), (2, 1.3, 61), (3.5, 1.5, 59), (5, 2, 57)]: pon(seco, nota(m, d, 'cuerda', .25, .9), H + t, .1, .07)
R = S['ro']; G = R + 1.93
for i in range(12): tambor(R + .1 + 1.75 * (1 - (1 - i / 12) ** 1.7), .25 + i * .05, 92)
acorde(R, 1.8, [45, 52, 57, 61], 'cuerda', .22, 1.6); soplo(R, 1.95, 260, 6500, .3, 0, 3.4)
tambor(G, 1.9, 60); tambor(G + .02, 1.4, 44); acorde(G, 2.0, [38, 50, 57, 62, 66, 69], 'metal', .19, .04); acorde(G, 2.0, [62, 66, 69, 74], 'coro', .2, .1)
Z = S['sa']; prog = [[43, 50, 55, 59, 62], [45, 52, 57, 61, 64], [47, 54, 59, 62, 66], [43, 50, 55, 59, 67], [42, 50, 57, 62, 66], [43, 55, 59, 62, 71], [45, 57, 61, 64, 69], [45, 57, 62, 64, 69]]
for i, c in enumerate(prog):
    k = i / 7; t = Z + i * 2.3; acorde(t, 2.3, c, 'cuerda', .15 + .06 * k, .5); acorde(t, 2.3, c[2:], 'coro', .10 + .07 * k, .4); acorde(t, 2.3, [c[0], c[1]], 'metal', .05 + .04 * k, .3); tambor(t, .7 + .6 * k, 68)
    for j in range(1, 4): tambor(t + j * .575, .16 + .42 * k * (j == 3) + .16 * k, 96)
fin = Z + 18.55; acorde(fin, 2.6,  # el golpe final cae justo después de la última palabra
     [38, 50, 57, 62, 66, 69, 74], 'cuerda', .34, .1); acorde(fin, 2.6, [62, 66, 69, 74, 78], 'coro', .34, .15); acorde(fin, 2.4, [38, 45, 50, 57, 62], 'metal', .24, .05); tambor(fin, 2., 58); tambor(fin + .02, 1.3, 42); campana(86, fin, 1.4); soplo(fin - 1.7, 1.75, 400, 7000, .22, 0, 3)

# ---------- Efectos ----------
n = N; t = np.arange(n) / SR; ru = rng.standard_normal(n + SR)
for ch in (0, 1):
    r = ru[ch * SR // 2:][:n]; v = filt(r, 'bandpass', [260, 760]) * (.6 + .4 * np.sin(2 * np.pi * .11 * t + ch)) + filt(r, 'bandpass', [900, 1900]) * .35 * (.5 + .5 * np.sin(2 * np.pi * .17 * t + 2 + ch * .7))
    niv = np.interp(t, [0, S['c1'] + 14.6, S['va'], S['a1'], S['a2'], S['ho'], S['ro'], Z, Z + 6, TOTAL - 2, TOTAL], [0, 0, .10, .09, .045, .10, .08, .05, .03, .02, 0]); sfx[:n, ch] += v * niv
C = S['ca']
for a in (0, 3.4, 6.8): hierro(C + a + .02, .055, 170); hierro(C + a + .16, .03, 236)
soplo(C + .2, 1.6, 120, 300, .15); soplo(S['si'] + .1, 2.4, 90, 180, .3); soplo(S['si'] + 4, 2.6, 80, 190, .26)
for a in (1.0, 3.3): soplo(A + a, 1.3, 140, 520, .34, -.2); soplo(A + a + .1, 1.3, 140, 520, .3, .3)
K = S['a3']
for i in range(42): soplo(K + .15 + rng.uniform(0, 1.65), rng.uniform(.02, .09), 2600, 6500, .32 * rng.uniform(.3, 1), rng.uniform(-.8, .8), .6)
soplo(K + .1, 1.9, 200, 3200, .2, 0, 3)
for i, m in enumerate((74, 81, 86, 90)): campana(m, K + 1.95 + i * .05, 1.5, (i - 1.5) * .3)
x = np.arange(int(2.4 * SR)) / SR; pon(sfx, filt(rng.standard_normal(len(x)), 'lowpass', 2600) * np.exp(-x * 3.4), G, 0, .55); hierro(G, .16, 120); hierro(G + .05, .1, 210); hierro(G + .5, .035, 300); hierro(G + .95, .025, 260)
x = np.arange(int(14 * SR)) / SR; pon(sfx, filt(rng.standard_normal(len(x)), 'lowpass', 170) * (.6 + .4 * np.sign(np.sin(2 * np.pi * 7.3 * x + 2 * np.sin(x * 3)))) * np.sin(np.pi * np.minimum(1, x / 14)) ** .5, Z + .7, 0, .26)
for i in range(110): soplo(Z + rng.uniform(0, 19), rng.uniform(.008, .03), 1500, 3800, .13 * rng.uniform(.2, 1), rng.uniform(-1, -.3), .5)

# ---------- Mezcla ----------
def sala(seg, brillo):
    k = int(seg * SR); e = np.arange(k) / SR; ir = rng.standard_normal((k, 2)) * np.exp(-e * 6.9 / seg)[:, None]; ir = np.stack([filt(filt(ir[:, c], 'lowpass', brillo), 'highpass', 160) for c in (0, 1)], 1); return ir / np.sqrt((ir ** 2).sum(0))


ir = sala(3.6, 5200); L = len(seco); env = humedo + seco * .45 + sfx * .22
mus = seco * .8 + np.stack([fftconvolve(env[:, c], ir[:, c])[:L] for c in (0, 1)], 1) * .62
voz = np.zeros((L, 2))
for l, (k, d) in ENTRA.items():
    y, _ = sf.read(os.path.join(VOCES, l + '.wav')); i = int((S[k] + d) * SR); voz[i:i + len(y)] += y[:L - i]
cita, _ = sf.read(CITA); cita = np.tile(cita[:, None], 2) if cita.ndim == 1 else cita; c = np.zeros((L, 2)); c[:len(cita)] = cita
c *= .115 / np.sqrt((cita ** 2).mean()); voz *= .135 / np.sqrt((voz[np.abs(voz).max(1) > .02] ** 2).mean())
e = np.abs(voz).max(1); b = int(.02 * SR); e = np.convolve(e, np.ones(b * 6) / (b * 6), 'same'); baja = 1 - .62 * np.clip(e / .05, 0, 1); baja = np.convolve(baja, np.ones(b * 9) / (b * 9), 'same')[:, None]
ref = np.sqrt((mus[int(S['a2'] * SR):int(S['ho'] * SR)] ** 2).mean()); mus *= .16 / ref
y = mus * baja + sfx * (.75 * (.35 + .65 * baja)) + voz + c; y = y[:N]
y = np.tanh(y * 1.12) / 1.02; y[-int(1.2 * SR):] *= np.linspace(1, 0, int(1.2 * SR))[:, None] ** .7; y *= min(1, .93 / np.abs(y).max())
sf.write(OUT, y, SR); print('duración', round(TOTAL, 2), 'pico', round(np.abs(y).max(), 2)); print(json.dumps({k: round(v, 3) for k, v in S.items()}))
for k in ENTRA:
    i = int((S[ENTRA[k][0]] + ENTRA[k][1]) * SR); z = slice(i, i + 2 * SR); m = (mus * baja)[z] + sfx[z] * .75 * (.35 + .65 * baja[z]); print(k, 'voz sobre fondo', round(20 * np.log10(np.sqrt((voz[z] ** 2).mean()) / np.sqrt((m ** 2).mean())), 1), 'dB')
