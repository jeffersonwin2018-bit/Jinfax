// Isla musical: "Les — Instrumental Slowed" (Fironn).
// Suena con el adelanto oficial de Spotify en un <audio> propio: el primer toque arranca al instante
// (antes dependía del reproductor de Spotify, que el celular bloqueaba y por eso "no encendía").
// Con Web Audio se lee el ritmo real de la canción, que mueve la portada (lluvia de código, tambor).
import { $, buzz, toast } from './util.js';
import { addBeatSource } from './loop.js';

const TRACK = '1PCFkWkIq8IYxvF70RlA0E';
const PREVIEW = 'https://p.scdn.co/mp3-preview/5825b23a2c1880d3308e879dc668a358502ca47f';
const island = $('#island'), pill = $('#islandPill'), playBtn = $('#islandPlay'), orb = $('#islandOrb');
let audio = null, ctx = null, analyser = null, bins = null, playing = false, collapseT, sinCors = false;

function crear(conCors) {
  const a = new Audio();
  if (conCors) a.crossOrigin = 'anonymous';
  a.preload = 'auto'; a.loop = true; a.src = PREVIEW;
  a.addEventListener('play', () => estado(true));
  a.addEventListener('pause', () => estado(false));
  a.addEventListener('timeupdate', () => { if (a.duration) $('#islandBar').style.setProperty('--p', String(a.currentTime / a.duration)); });
  a.addEventListener('error', () => {
    if (conCors && !sinCors) { sinCors = true; audio = crear(false); if (playing) audio.play().catch(() => {}); return; }
    estado(false); toast('No se pudo cargar la canción. Ábrela en Spotify ↗'); expand(6000);
  });
  return a;
}
function analizar() {
  if (ctx || sinCors) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const src = ctx.createMediaElementSource(audio);
    analyser = ctx.createAnalyser(); analyser.fftSize = 256; analyser.smoothingTimeConstant = 0.6;
    bins = new Uint8Array(analyser.frequencyBinCount);
    src.connect(analyser); analyser.connect(ctx.destination);
  } catch { ctx = null; analyser = null; }
}
function estado(on) {
  if (on === playing) return;
  playing = on;
  island.classList.toggle('is-playing', on);
  const icon = on ? '#i-pause' : '#i-play';
  playBtn.querySelector('use').setAttribute('href', icon);
  orb.querySelector('svg use').setAttribute('href', icon);
  orb.querySelector('svg').style.opacity = on ? '0' : '1';
  playBtn.setAttribute('aria-label', on ? 'Pausar' : 'Reproducir');
  pill.setAttribute('aria-label', `${on ? 'Pausar' : 'Reproducir'} Les — Instrumental Slowed`);
  if (on) dispatchEvent(new CustomEvent('jx:audio', { detail: 'island' }));
}

// Portada vía oEmbed de Spotify (si falla, queda el degradado cobre)
fetch(`https://open.spotify.com/oembed?url=https://open.spotify.com/track/${TRACK}`)
  .then((r) => r.json()).then((d) => {
    if (!d.thumbnail_url) return;
    $('#islandCover').innerHTML = `<img src="${d.thumbnail_url}" alt="">`;
    orb.insertAdjacentHTML('afterbegin', `<img src="${d.thumbnail_url}" alt="">`);
  }).catch(() => {});

function expand(ms = 3800) {
  island.classList.add('is-open');
  clearTimeout(collapseT);
  if (ms) collapseT = setTimeout(collapse, ms);
}
function collapse() { island.classList.remove('is-open'); }

function toggle() {
  buzz(10);
  if (!audio) audio = crear(true);
  if (playing) { audio.pause(); return; }
  analizar();
  ctx?.resume?.();
  audio.play().catch((e) => {
    if (e && e.name === 'NotAllowedError') toast('Toca de nuevo para escuchar ♪');
  });
}
pill.addEventListener('click', () => { toggle(); expand(); });
playBtn.addEventListener('click', (e) => { e.stopPropagation(); toggle(); expand(); });
island.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && playing) expand(0); });
island.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') collapseT = setTimeout(collapse, 900); });
document.addEventListener('click', (e) => { if (!island.contains(e.target)) collapse(); });
addEventListener('jx:audio', (e) => { if (e.detail !== 'island' && playing) audio.pause(); });
addEventListener('jx:musica', () => { if (!playing) { toggle(); expand(); } });

// Ritmo: graves reales del analizador; si no hay (sin CORS), pulso simulado a ~70 bpm
let suave = 0;
addBeatSource((t) => {
  if (!playing) return null;
  if (analyser) {
    analyser.getByteFrequencyData(bins);
    let s = 0; for (let i = 1; i < 9; i++) s += bins[i];
    const v = s / (8 * 255);
    const golpe = Math.max(0, v - suave) * 3.2; suave += (v - suave) * 0.08;
    return Math.min(1, v * 0.45 + golpe);
  }
  return Math.exp(-((t / 860) % 1) * 5) * 0.8;
});
export const islandPlaying = () => playing;
