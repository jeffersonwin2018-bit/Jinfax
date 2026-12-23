// Efectos sintetizados (sin archivos). Suenan en la entrada, y luego solo si la visita eligió la píldora roja (con música).
import { session } from './util.js';

let ctx = null, ruidoBuf = null;
export const conSonido = () => session.get('jx-son') === '1';

function audio() {
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  if (!ruidoBuf) {
    ruidoBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = ruidoBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return ctx;
}
export const contexto = () => { try { return audio(); } catch { return null; } };
function ruido(a, t, dur, vol, f0, f1, tipo = 'lowpass') {
  const n = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  n.buffer = ruidoBuf; f.type = tipo;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  n.connect(f); f.connect(g); g.connect(a.destination); n.start(t); n.stop(t + dur);
}
function tono(a, t, dur, vol, f0, f1, tipo = 'sine') {
  const o = a.createOscillator(), g = a.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur);
}
const FX = {
  clic: (a, t) => { ruido(a, t, 0.035, 0.3, 5200, 2200, 'highpass'); tono(a, t, 0.05, 0.12, 1900, 700, 'square'); },
  abrir: (a, t) => { FX.clic(a, t); ruido(a, t + 0.06, 0.2, 0.12, 1500, 4200, 'bandpass'); FX.clic(a, t + 0.26); },
  girar: (a, t) => { for (let i = 0; i < 14; i++) FX.clic(a, t + 0.06 * i + 0.007 * i * i); },
  disparo: (a, t) => { ruido(a, t, 0.42, 0.75, 7000, 180); tono(a, t, 0.34, 0.8, 170, 34); ruido(a, t + 0.08, 0.9, 0.16, 1400, 120); },
  tic: (a, t) => { ruido(a, t, 0.02, 0.16, 6200, 3000, 'highpass'); tono(a, t, 0.03, 0.06, 2400, 1100, 'square'); },
  vacio: (a, t) => { ruido(a, t, 0.05, 0.42, 4200, 1500, 'highpass'); tono(a, t, 0.09, 0.2, 880, 210, 'square'); tono(a, t + 0.012, 0.16, 0.07, 3100, 2600); },
  latido: (a, t) => { tono(a, t, 0.17, 0.5, 74, 38); tono(a, t + 0.2, 0.2, 0.36, 66, 34); },
  casquillo: (a, t) => { [0, 0.11, 0.19].forEach((d, i) => tono(a, t + d, 0.22, 0.07 / (i + 1), 4300 - i * 500 + Math.random() * 500, 3600, 'triangle')); },
  salto: (a, t) => tono(a, t, 0.16, 0.12, 420, 980, 'triangle'),
  voz1: (a, t) => tono(a, t, 0.05, 0.045, 300 + Math.random() * 90, 240, 'square'),
  voz2: (a, t) => tono(a, t, 0.05, 0.05, 560 + Math.random() * 160, 520, 'triangle'),
  golpe: (a, t) => { tono(a, t, 1.7, 0.6, 92, 27); ruido(a, t, 1.1, 0.22, 700, 60); },
  brillo: (a, t) => [523, 784, 1047, 1568].forEach((f, i) => tono(a, t + i * 0.07, 1.5, 0.07, f, f * 1.002)),
  latigo: (a, t) => ruido(a, t, 1.1, 0.3, 300, 6000, 'bandpass'),
  cohete: (a, t) => { ruido(a, t, 0.5, 0.3, 2600, 160); tono(a, t, 0.3, 0.3, 120, 40); },
};
export function sonar(cual) {
  if (!conSonido()) return;
  try { const a = audio(); FX[cual]?.(a, a.currentTime + 0.01); } catch { /* sin audio */ }
}

/* Ambiente de la historia: viento helado y un acorde grave que respira */
let fondo = null;
export function ambiente(si) {
  if (!si) { if (fondo) { const { a, g, nodos } = fondo; fondo = null; g.gain.setTargetAtTime(0, a.currentTime, 0.35); setTimeout(() => nodos.forEach((n) => n.stop()), 1800); } return; }
  if (fondo || !conSonido()) return;
  try {
    const a = audio(), t = a.currentTime, g = a.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(0.5, t, 1.4); g.connect(a.destination);
    const nodos = [[55, 0.16], [82.4, 0.1], [110.3, 0.07], [164.8, 0.035]].map(([f, v], i) => {
      const o = a.createOscillator(), h = a.createGain(), l = a.createOscillator(), lg = a.createGain();
      o.type = i > 1 ? 'triangle' : 'sine'; o.frequency.value = f; h.gain.value = v; l.frequency.value = 0.05 + i * 0.033; lg.gain.value = v * 0.6; l.connect(lg); lg.connect(h.gain); o.connect(h); h.connect(g); o.start(); l.start(); return [o, l];
    }).flat();
    const n = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain(), l = a.createOscillator(), lg = a.createGain();
    n.buffer = ruidoBuf; n.loop = true; f.type = 'bandpass'; f.Q.value = 2.2; f.frequency.value = 520; v.gain.value = 0.07; l.frequency.value = 0.09; lg.gain.value = 260; l.connect(lg); lg.connect(f.frequency); n.connect(f); f.connect(v); v.connect(g); n.start(); l.start();
    fondo = { a, g, nodos: [...nodos, n, l] };
  } catch { /* sin audio */ }
}
