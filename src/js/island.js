// Isla musical: la canción de bienvenida, una distinta al azar en cada visita (lista en bienvenida.js).
// Al terminar un adelanto sigue otra; el botón «siguiente» la cambia.
// Suena con el adelanto oficial de Spotify en un <audio> propio: el primer toque arranca al instante
// (antes dependía del reproductor de Spotify, que el celular bloqueaba y por eso "no encendía").
// Con Web Audio se lee el ritmo real de la canción, que mueve la portada (lluvia de código, tambor).
import { $, buzz, toast } from './util.js';
import { addBeatSource } from './loop.js';
import { alAzar, recordar, CANCIONES } from './bienvenida.js';

const url = (c) => `https://p.scdn.co/mp3-preview/${c.pre}`;
const island = $('#island'), pill = $('#islandPill'), playBtn = $('#islandPlay'), orb = $('#islandOrb');
let tema = alAzar(), fallos = 0;
let audio = null, ctx = null, analyser = null, bins = null, playing = false, quiere = false, collapseT, sinCors = false;

function crear(conCors) {
  const a = new Audio();
  if (conCors) a.crossOrigin = 'anonymous';
  a.preload = 'auto'; a.src = url(tema);
  a.addEventListener('play', () => estado(true));
  a.addEventListener('playing', () => { fallos = 0; recordar(tema.id); });
  a.addEventListener('ended', () => siguiente());
  a.addEventListener('pause', () => { if (!a.ended) estado(false); });
  a.addEventListener('timeupdate', () => { if (a.duration) $('#islandBar').style.setProperty('--p', String(a.currentTime / a.duration)); });
  a.addEventListener('error', () => {
    if (a !== audio) return;
    if (conCors && !sinCors) { sinCors = true; analyser = null; audio = crear(false); if (quiere) audio.play().catch(() => {}); return; }
    if (quiere && fallos++ < 3) { siguiente(); return; }
    quiere = false; estado(false); toast('No se pudo cargar la canción. Ábrela en Spotify ↗'); expand(6000);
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
  rotular();
  if (on) dispatchEvent(new CustomEvent('jx:audio', { detail: 'island' }));
}

function rotular() { pill.setAttribute('aria-label', `${playing ? 'Pausar' : 'Reproducir'} ${tema.name}, de ${tema.artist}`); }
// Nombre, artista, portada y enlace de la canción elegida
function pintar() {
  $('#islandName').textContent = tema.corto; $('#islandTitle').textContent = tema.name; $('#islandArtist').textContent = tema.artist;
  $('#islandLink').href = `https://open.spotify.com/track/${tema.id}`;
  const img = () => { const el = new Image(); el.alt = ''; el.src = tema.cover.s; el.onerror = () => el.remove(); return el; };
  $('#islandCover').replaceChildren(img());
  orb.querySelector('img')?.remove(); orb.prepend(img());
  $('#islandBar').style.setProperty('--p', '0'); rotular();
}
pintar();

function cambiar(c) { if (!c) return; tema = c; pintar(); if (audio) audio.src = url(c); }
function sonar() {
  if (!audio) audio = crear(true);
  quiere = true; analizar(); ctx?.resume?.();
  audio.play().catch((e) => {
    if (e && e.name === 'NotAllowedError') { quiere = false; estado(false); toast('Toca de nuevo para escuchar ♪'); }
  });
}
function siguiente() { cambiar(alAzar(tema.id)); sonar(); }

function expand(ms = 3800) {
  island.classList.add('is-open');
  clearTimeout(collapseT);
  if (ms) collapseT = setTimeout(collapse, ms);
}
function collapse() { island.classList.remove('is-open'); }

function toggle() {
  buzz(10);
  if (playing) { quiere = false; audio.pause(); return; }
  sonar();
}
pill.addEventListener('click', () => { toggle(); expand(); });
playBtn.addEventListener('click', (e) => { e.stopPropagation(); toggle(); expand(); });
$('#islandNext').addEventListener('click', (e) => { e.stopPropagation(); buzz(8); siguiente(); expand(); });
island.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && playing) expand(0); });
island.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') collapseT = setTimeout(collapse, 900); });
document.addEventListener('click', (e) => { if (!island.contains(e.target) && !e.target.closest('.bienv')) collapse(); });
addEventListener('jx:audio', (e) => { if (e.detail !== 'island' && playing) { quiere = false; audio.pause(); } });
// Desde Música: probar una canción concreta (detail = id) u otra al azar
addEventListener('jx:probar', (e) => { const c = CANCIONES.find((x) => x.id === e.detail); if (c) { cambiar(c); sonar(); } else siguiente(); expand(); });
// Si cambian la lista antes de que suene nada, se vuelve a sortear
addEventListener('jx:bienvenida', () => { if (!playing) cambiar(alAzar(tema.id)); });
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
