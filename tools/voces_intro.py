"""Voces de la entrada: Claude y Codex hablan claro, pero suenan a código. Se corre una sola vez.
Uso:  python tools/voces_intro.py MODELOS SALIDA [frase ...]
MODELOS es la carpeta con kokoro.onnx y voices.bin (Kokoro, licencia Apache 2.0). Necesita: kokoro-onnx, soundfile, scipy.
Las frases salen de tools/guion_intro.json, el mismo guion que usa la página.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt, sosfiltfilt

MOD, OUT = sys.argv[1], sys.argv[2]
SOLO = set(sys.argv[3:])
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
G = json.load(open(os.path.join(ROOT, 'tools', 'guion_intro.json'), encoding='utf-8'))
SR = 48000
os.makedirs(OUT, exist_ok=True)
k = Kokoro(os.path.join(MOD, 'kokoro.onnx'), os.path.join(MOD, 'voices.bin'))
rng = np.random.default_rng(7)


def filtro(x, tipo, f):
    return sosfilt(butter(2, f, tipo, fs=SR, output='sos'), x)


def tono(x, semis):
    """Sube o baja el tono; la duración se compensa pidiendo otra velocidad al motor."""
    r = 2 ** (semis / 12)
    return resample_poly(x, 1000, int(round(1000 * r)))


def retardo(x, ms, mod=0.0, hz=0.0):
    n = np.arange(len(x)); d = (ms + mod * np.sin(2 * np.pi * hz * n / SR)) * SR / 1000
    return np.interp(n - d, n, x, left=0)


def sala(seg, brillo):
    n = int(seg * SR); t = np.arange(n) / SR
    ir = rng.standard_normal((2, n)) * np.exp(-t * 6.9 / seg)
    ir = np.stack([filtro(filtro(c, 'lowpass', brillo), 'highpass', 220) for c in ir])
    return ir / np.sqrt((ir ** 2).sum(1, keepdims=True))


def anillo(x, f):
    return x * np.sin(2 * np.pi * f * np.arange(len(x)) / SR)


def claude(x):
    """Cálida y viva: chispa metálica y un coro corto, como un sintetizador que sonríe."""
    coro = retardo(x, 11, 1.6, 0.9) * 0.42 + retardo(x, 19, 2.1, 0.6) * 0.3
    metal = filtro(anillo(x, 58), 'highpass', 300) * 0.26
    peine = retardo(x, 5.4) * 0.34
    return x * 0.86 + coro + metal + peine


def codex(x):
    """Un asistente sereno: voz limpia, con presencia y volumen parejo. Sin capas metálicas ni voz doble."""
    x = x + filtro(x, 'bandpass', [2200, 4800]) * 0.3 + filtro(x, 'highpass', 8000) * 0.18 - filtro(x, 'bandpass', [260, 420]) * 0.18
    x = x / np.abs(x).max(); e = np.sqrt(np.maximum(sosfiltfilt(butter(1, 14, 'lowpass', fs=SR, output='sos'), x ** 2), 1e-7))
    return x * (np.maximum(e, 0.03) / 0.16) ** -0.38


VOZ = {
    'claude': dict(v='em_alex', semis=2.2, vel=1.0, fx=claude, sala=sala(0.9, 7000), mezcla=0.1),
    'codex': dict(v={'em_alex': 0.55, 'am_michael': 0.45}, semis=-0.6, vel=1.0, fx=codex, sala=sala(0.4, 6500), mezcla=0.035)  # mezcla de dos voces,
}

def timbre(v):
    return sum(k.get_voice_style(n) * p for n, p in v.items()) if isinstance(v, dict) else v


dur = {}
for l in G:
    if 'q' not in l or (SOLO and l['id'] not in SOLO):
        continue
    c = VOZ[l['q']]
    texto = l.get('dice') or l['t'].replace('*', '').replace('_', '')
    r = 2 ** (c['semis'] / 12)
    x, sr = k.create(texto, voice=timbre(c['v']), speed=c['vel'] / r * l.get('vel', 1), lang='es-419')
    x = tono(resample_poly(x, SR, sr), c['semis'])
    act = np.flatnonzero(np.abs(x) > 0.012); x = x[max(0, act[0] - 1200):act[-1] + 4800]
    x = filtro(x, 'highpass', 75); seco = c['fx'](x / np.abs(x).max())
    largo = l.get('eco', 0); m = c['mezcla'] + largo  # las frases de la historia suenan en una sala más grande
    ir = c['sala'] if not largo else sala(1.7, 5600)
    hum = np.stack([fftconvolve(seco, h) for h in ir]); s = np.pad(seco, (0, hum.shape[1] - len(seco)))
    y = np.stack([s, s]) + hum * m * 2.2
    y = np.tanh(y / np.sqrt((seco ** 2).mean()) * 0.17); y *= 0.89 / np.abs(y).max()
    fin = len(seco) + int((1.6 if largo else 0.5) * SR); y = y[:, :fin]; y[:, -SR // 4:] *= np.linspace(1, 0, SR // 4)
    sf.write(os.path.join(OUT, l['id'] + '.wav'), y.T, SR)
    dur[l['id']] = round(len(seco) / SR, 2)
    print(l['id'], l['q'], dur[l['id']], 's')
print('total', round(sum(dur.values()), 1), 's')
