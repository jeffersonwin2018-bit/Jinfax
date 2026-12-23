// Efectos sintetizados (sin archivos). Solo suenan si la visita eligió la esfera roja (con música).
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
  salto: (a, t) => tono(a, t, 0.16, 0.12, 420, 980, 'triangle'),
  cohete: (a, t) => { ruido(a, t, 0.5, 0.3, 2600, 160); tono(a, t, 0.3, 0.3, 120, 40); },
};
export function sonar(cual) {
  if (!conSonido()) return;
  try { const a = audio(); FX[cual]?.(a, a.currentTime + 0.01); } catch { /* sin audio */ }
}
