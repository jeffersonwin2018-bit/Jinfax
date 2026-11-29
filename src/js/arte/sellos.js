// Sellos: un emblema original por mundo, con orla "guilloché" (la geometría de los billetes)
// y una figura central grabada. Las dos orlas giran en sentidos opuestos.
import { TAU, COBRE, PAPEL, JADE, TINTA, rgba, azar, linea, punto, plancha, obra } from './buril.js';

function orlaExterior(p, R, c) {
  const ctx2pts = (f, n) => { const a = []; for (let i = 0; i <= n; i++) { const th = (i / n) * TAU; const r = f(th); a.push(c + Math.cos(th) * r, c + Math.sin(th) * r); } return a; };
  for (let k = 0; k < 7; k++) {
    const fase = (k / 7) * TAU;
    const pts = ctx2pts((th) => R * (0.915 + 0.045 * Math.sin(36 * th + fase)), 720);
    p.t((x) => linea(x, pts, rgba(COBRE, 0.34), 0.5));
  }
  for (const r of [0.99, 0.855]) { const pts = ctx2pts(() => R * r, 180); p.t((x) => linea(x, pts, rgba(COBRE, 0.7), 0.7)); }
}

function orlaInterior(p, R, c) {
  // graduación de instrumento: 120 marcas, una larga cada diez
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * TAU, largo = i % 10 === 0 ? 0.07 : i % 5 === 0 ? 0.045 : 0.025;
    const r0 = R * 0.83, r1 = R * (0.83 - largo);
    p.t((x) => linea(x, [c + Math.cos(a) * r0, c + Math.sin(a) * r0, c + Math.cos(a) * r1, c + Math.sin(a) * r1], rgba(PAPEL, i % 10 === 0 ? 0.8 : 0.35), 0.6));
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    p.t((x) => punto(x, c + Math.cos(a) * R * 0.715, c + Math.sin(a) * R * 0.715, R * 0.009, rgba(COBRE, 0.9)));
  }
}

/** Achurado: líneas paralelas, levemente curvas, recortadas por una silueta. */
function achurar(p, silueta, R, c, ang, paso, color, ancho, curva = 0) {
  const cos = Math.cos(ang), sin = Math.sin(ang);
  for (let d = -R; d <= R; d += paso) {
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const u = -R + (i / 24) * 2 * R, v = d + Math.sin((i / 24) * Math.PI) * curva;
      pts.push(c + u * cos - v * sin, c + u * sin + v * cos);
    }
    p.t((x) => { x.clip(silueta); linea(x, pts, color, ancho); });
  }
}
const silueta = (d, R, c) => {
  const p = new Path2D();
  // las figuras se dibujan en una caja de -50..50 y aquí se escalan
  p.addPath(new Path2D(d), new DOMMatrix([R / 100, 0, 0, R / 100, c, c]));
  return p;
};

const FIGURAS = {
  // Música: figura de Chladni — la forma que toma la arena sobre una placa que vibra
  musica(p, R, c) {
    const rnd = azar(7), L = R * 0.62, n = 3, m = 5;
    const meta = Math.round(Math.min(5200, R * R * 0.5));
    for (let i = 0, puestos = 0; puestos < meta && i < meta * 30; i++) {
      const x = rnd() * 2 - 1, y = rnd() * 2 - 1;
      if (x * x + y * y > 1) continue;
      const v = Math.cos(n * Math.PI * x / 1.3) * Math.cos(m * Math.PI * y / 1.3) - Math.cos(m * Math.PI * x / 1.3) * Math.cos(n * Math.PI * y / 1.3);
      if (Math.abs(v) > 0.11) continue;
      puestos++;
      p.t((g) => punto(g, c + x * L, c + y * L, 0.35 + rnd() * 0.5, rgba(i % 9 ? PAPEL : COBRE, 0.85)));
    }
  },
  // Inspiración: un ojo cuyo iris es el diafragma de una cámara
  inspiracion(p, R, c) {
    const ojo = silueta('M-60 0 C-34 -36 34 -36 60 0 C34 36 -34 36 -60 0Z', R, c);
    achurar(p, ojo, R * 0.7, c, 0.12, Math.max(2.4, R * 0.028), rgba(PAPEL, 0.28), 0.5, R * 0.08);
    p.t((g) => { g.strokeStyle = rgba(COBRE, 0.95); g.lineWidth = 1.2; g.stroke(ojo); });
    p.t((g) => punto(g, c, c, R * 0.215, TINTA));
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU, b = a + 1.9;
      for (let j = 0; j < 6; j++) {
        const r = R * (0.21 - j * 0.012), d = j * 0.055;
        p.t((g) => linea(g, [c + Math.cos(a + d) * R * 0.21, c + Math.sin(a + d) * R * 0.21, c + Math.cos(b + d) * r * 0.34, c + Math.sin(b + d) * r * 0.34], rgba(COBRE, 0.75 - j * 0.1), 0.6));
      }
    }
    p.t((g) => { g.beginPath(); g.arc(c, c, R * 0.215, 0, TAU); g.strokeStyle = rgba(PAPEL, 0.9); g.lineWidth = 1; g.stroke(); });
    p.t((g) => punto(g, c + R * 0.07, c - R * 0.08, R * 0.03, rgba(PAPEL, 0.95)));
    for (let i = 0; i <= 18; i++) {
      const u = i / 18, x = -60 + 120 * u, y = -Math.sin(u * Math.PI) * 27;
      p.t((g) => linea(g, [c + x * R / 100, c + y * R / 100, c + x * 1.13 * R / 100, c + (y * 1.32 - 5) * R / 100], rgba(PAPEL, 0.55), 0.6));
    }
  },
  // Baje de pepa: un caballo de ajedrez
  baje(p, R, c) {
    const caballo = silueta('M-28 46 L30 46 C30 30 26 22 22 14 C34 -6 32 -34 6 -46 L2 -58 L-8 -46 C-20 -42 -26 -30 -32 -18 L-46 2 C-48 10 -40 18 -32 14 C-26 10 -20 8 -12 8 C-8 8 -6 6 -4 2 C-4 20 -30 26 -28 46Z', R, c);
    p.t((g) => { g.fillStyle = TINTA; g.fill(caballo); });
    const paso = Math.max(2, R * 0.022);
    achurar(p, caballo, R * 0.65, c, -0.75, paso, rgba(PAPEL, 0.78), 0.65, R * 0.1);
    achurar(p, caballo, R * 0.65, c + R * 0.05, 0.8, paso * 2.1, rgba(COBRE, 0.55), 0.6, -R * 0.06);
    p.t((g) => { g.strokeStyle = rgba(COBRE, 1); g.lineWidth = 1.3; g.stroke(caballo); });
    p.t((g) => { punto(g, c - R * 0.07, c - R * 0.25, R * 0.042, TINTA); punto(g, c - R * 0.064, c - R * 0.256, R * 0.016, rgba(COBRE, 1)); });
    for (let i = 0; i < 7; i++) {
      const y = c - R * (0.4 - i * 0.075), x = c + R * (0.13 + Math.sin(i / 2) * 0.05);
      p.t((g) => linea(g, [x - R * 0.07, y, x + R * 0.01, y + R * 0.02, x + R * 0.07, y + R * 0.09], rgba(PAPEL, 0.9), 0.8));
    }
    for (const [ancho, y] of [[0.42, 0.5], [0.48, 0.545]]) p.t((g) => linea(g, [c - R * ancho, c + R * y, c + R * ancho, c + R * y], rgba(COBRE, 0.9), 1.2));
  },
  // Filosofía: reloj de arena (memento mori)
  filosofia(p, R, c) {
    const vidrio = silueta('M-30 -46 L30 -46 C30 -20 6 -12 3 0 C6 12 30 20 30 46 L-30 46 C-30 20 -6 12 -3 0 C-6 -12 -30 -20 -30 -46Z', R, c);
    const rnd = azar(23);
    const arena = (n, f) => { for (let i = 0; i < n; i++) { const [x, y] = f(); p.t((g) => { g.clip(vidrio); punto(g, c + x * R / 100, c + y * R / 100, 0.35 + rnd() * 0.55, rgba(COBRE, 0.9)); }); } };
    const n = Math.round(R * 6);
    arena(Math.round(n * 0.4), () => { const x = rnd() * 44 - 22; return [x, -6 - rnd() * 17 + Math.abs(x) * -0.12]; });
    arena(40, () => [rnd() * 1.6 - 0.8, rnd() * 36]);
    arena(n, () => { const x = rnd() * 60 - 30, techo = 20 + Math.abs(x) * 0.75; return [x, techo + rnd() ** 0.7 * Math.max(0, 46 - techo)]; });
    achurar(p, vidrio, R * 0.6, c, 1.35, Math.max(5, R * 0.07), rgba(PAPEL, 0.16), 0.5, R * 0.12);
    p.t((g) => { g.strokeStyle = rgba(PAPEL, 0.85); g.lineWidth = 1.1; g.stroke(vidrio); });
    for (const y of [-0.53, -0.48, 0.48, 0.53]) p.t((g) => linea(g, [c - R * 0.4, c + R * y, c + R * 0.4, c + R * y], rgba(COBRE, 0.9), 1.1));
    for (const s of [-1, 1]) p.t((g) => linea(g, [c + s * R * 0.37, c - R * 0.48, c + s * R * 0.37, c + R * 0.48], rgba(COBRE, 0.75), 1.6));
  },
  // Universo: planetario mecánico
  universo(p, R, c) {
    const orbita = (rx, ry, giro) => { const a = []; for (let i = 0; i <= 140; i++) { const t = (i / 140) * TAU, x = Math.cos(t) * rx * R, y = Math.sin(t) * ry * R; a.push(c + x * Math.cos(giro) - y * Math.sin(giro), c + x * Math.sin(giro) + y * Math.cos(giro)); } return a; };
    const rnd = azar(41);
    for (let i = 0; i < 90; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * R * 0.66; p.t((g) => punto(g, c + Math.cos(a) * r, c + Math.sin(a) * r, rnd() * 0.9 + 0.2, rgba(PAPEL, 0.6))); }
    [[0.62, 0.2, -0.45, 20], [0.5, 0.3, 0.5, 95], [0.36, 0.12, 0.05, 55], [0.6, 0.42, 1.35, 8]].forEach(([rx, ry, giro, i], k) => {
      const pts = orbita(rx, ry, giro);
      p.t((g) => linea(g, pts, rgba(k % 2 ? PAPEL : COBRE, 0.6), 0.7));
      p.t((g) => { const x = pts[i * 2], y = pts[i * 2 + 1], r = R * (0.05 - k * 0.006); punto(g, x, y, r, TINTA); punto(g, x - r * 0.25, y - r * 0.25, r * 0.7, rgba(k % 2 ? JADE : PAPEL, 0.95)); });
    });
    for (let k = 0; k < 9; k++) p.t((g) => { g.beginPath(); g.arc(c, c, R * 0.13 * (1 - k * 0.1), 0.25 * k, 0.25 * k + Math.PI * 1.25); g.strokeStyle = rgba(COBRE, 0.95); g.lineWidth = 1; g.stroke(); });
  },
  // Feed: amanecer, lo que acaba de pasar
  feed(p, R, c) {
    for (let i = 0; i <= 46; i++) {
      const a = Math.PI + (i / 46) * Math.PI, r1 = R * (i % 2 ? 0.5 : 0.66);
      p.t((g) => linea(g, [c + Math.cos(a) * R * 0.27, c + R * 0.14 + Math.sin(a) * R * 0.27, c + Math.cos(a) * r1, c + R * 0.14 + Math.sin(a) * r1], rgba(i % 2 ? PAPEL : COBRE, 0.75), 0.7));
    }
    for (let k = 0; k < 10; k++) p.t((g) => { g.beginPath(); g.arc(c, c + R * 0.14, R * (0.23 - k * 0.022), Math.PI, TAU); g.strokeStyle = rgba(COBRE, 0.95); g.lineWidth = 0.8; g.stroke(); });
    for (let k = 0; k < 11; k++) {
      const y = c + R * (0.16 + k * 0.045), medio = R * (0.62 - k * 0.042), pts = [];
      for (let i = 0; i <= 50; i++) pts.push(c - medio + (i / 50) * medio * 2, y + Math.sin(i * 0.7 + k * 1.9) * R * 0.008);
      p.t((g) => linea(g, pts, rgba(k % 3 ? PAPEL : COBRE, 0.7 - k * 0.04), 0.7));
    }
  },
};

export function montarSello(el) {
  const nombre = el.dataset.sello;
  if (!FIGURAS[nombre]) return;
  obra(el, (w, caja) => {
    const R = w / 2, c = w / 2;
    const ext = plancha(caja, 'sello__ext', w, w), int = plancha(caja, 'sello__int', w, w), fig = plancha(caja, 'sello__fig', w, w);
    orlaExterior(ext, R, c);
    orlaInterior(int, R, c);
    FIGURAS[nombre](fig, R * 0.98, c);
    return { planchas: [ext, int, fig], ms: w < 140 ? 1500 : 2800 };
  });
}
