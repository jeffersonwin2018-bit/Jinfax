// DUELO de la entrada: Kuntur (guerrero-cóndor, máscara de cobre y lanza-tumi) contra Ukhu (bestia
// del abismo, astas de coral y farol). Personajes originales de JinfaX, dibujados por código:
// esqueleto con cinemática inversa, poses clave y luz de contorno. Sin imágenes ni videos.
const TAU = Math.PI * 2;
const mix = (a, b, p) => a + (b - a) * p;
const suave = (p) => p * p * (3 - 2 * p);
const azar = (a, b) => a + Math.random() * (b - a);

/* Poses: x, y, inclinación, mano delantera (x,y), mano trasera, pie delantero, pie trasero, cabeza, extra, arma.
   Coordenadas locales mirando a la derecha. extra = alas (Kuntur) o mandíbula (Ukhu); arma = lanza o cola. */
const K = {
  guardia: [-150, 0, 0.16, 50, 12, 14, 34, 36, 0, -36, 0, 0, 0.22, -0.16],
  agacha: [-160, 26, 0.5, 40, 18, 2, 30, 46, 0, -48, 0, -0.2, 0.5, -0.08],
  estoque: [-92, 14, 0.62, 80, 2, 32, 16, 66, 0, -70, 0, -0.35, 0.75, 0.02],
  esquiva: [-128, 44, 0.75, 34, 22, 0, 26, 54, 0, -56, 0, -0.3, 0.35, 0.2],
  salto: [-104, -118, -0.1, 44, -52, 10, -40, 30, -42, -22, -26, 0.15, 1, -0.75],
  picado: [-34, -84, 0.62, 66, 26, 24, 0, 6, -30, -52, -14, 0.1, 0.95, 0.62],
  cae: [-176, 20, -0.18, 30, 26, -18, 30, 46, 0, -34, 0, 0.2, 0.7, -0.4],
  escudo: [-138, 16, 0.3, 52, -14, 40, 12, 40, 0, -56, 0, 0, 1, -1.1],
  pulso: [-88, 12, 0.52, 66, -12, 40, 8, 52, 0, -72, 0, -0.2, 0.8, -0.35],
};
const U = {
  guardia: [150, 0, 0.5, 66, 46, 34, 62, 34, 0, -34, 0, -0.2, 0.15, 0],
  ruge: [158, -4, 0.08, 74, -34, -58, -22, 38, 0, -38, 0, -0.5, 1, 0.8],
  bloquea: [128, 8, 0.3, 66, -26, 58, 4, 32, 0, -46, 0, 0, 0.3, 0.2],
  arma: [146, 6, 0.2, -26, -74, 52, 40, 42, 0, -40, 0, -0.1, 0.6, 0.9],
  zarpa: [96, 14, 0.8, 92, 14, -30, 30, 58, 0, -52, 0, -0.4, 0.85, -0.7],
  golpeado: [188, 10, -0.3, 40, -40, -40, 10, 40, 0, -28, 0, 0.5, 0.8, 0.5],
  embiste: [94, 18, 0.86, 84, -6, 74, 20, 66, 0, -64, 0, -0.6, 0.7, -0.4],
  pulso: [98, 12, 0.66, 70, -18, 62, 6, 54, 0, -66, 0, -0.45, 0.9, 0.3],
};
// [segundo, pose de Kuntur, pose de Ukhu, fuerza del golpe al llegar]
const GUION = [
  [0, 'guardia', 'guardia'], [0.9, 'agacha', 'ruge'], [1.45, 'estoque', 'bloquea', 0.7], [2.2, 'guardia', 'arma'],
  [2.7, 'esquiva', 'zarpa', 0.45], [3.4, 'salto', 'arma'], [3.95, 'picado', 'bloquea', 1], [4.7, 'cae', 'golpeado'],
  [5.5, 'guardia', 'ruge'], [6.3, 'escudo', 'embiste', 0.8], [6.9, 'pulso', 'pulso', 0.4], [8.2, 'pulso', 'pulso', 0.9],
  [8.8, 'cae', 'golpeado'], [9.8, 'guardia', 'guardia'],
];
const DURA = 9.8;

/* ---------- Piezas de dibujo ---------- */
function codo(ax, ay, bx, by, l1, l2, lado) { // articulación de dos huesos
  const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1;
  const m = Math.min(d, (l1 + l2) * 0.995), kx = dx / d, ky = dy / d;
  const a = (l1 * l1 - l2 * l2 + m * m) / (2 * m), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * lado;
  return [ax + kx * a - ky * h, ay + ky * a + kx * h, ax + kx * m, ay + ky * m];
}
function hueso(c, x0, y0, r0, x1, y1, r1) {
  const a = Math.atan2(y1 - y0, x1 - x0);
  c.beginPath(); c.arc(x0, y0, r0, a + Math.PI / 2, a - Math.PI / 2); c.arc(x1, y1, r1, a - Math.PI / 2, a + Math.PI / 2); c.closePath(); c.fill();
}
const forma = (c, f) => { c.beginPath(); f(); c.closePath(); c.fill(); };

function kuntur(c, p, t, plano) {
  const [, y, inc, hfx, hfy, hbx, hby, ffx, ffy, fbx, fby, cab, ala, lanza] = p;
  const col = (v) => { c.fillStyle = plano || v; };
  const hx = 0, hy = -92 + y, sx = hx + Math.sin(inc) * 66, sy = hy - Math.cos(inc) * 66 + Math.sin(t * 2.4) * 1.6;
  // alas-capa: plumas largas desde los hombros
  for (let i = 8; i >= 0; i--) {
    const q = i / 8, ag = mix(1.75, 1.95 + q * 1.75, ala) + q * 0.22 + Math.sin(t * 3 + i * 0.5) * 0.045;
    const l = mix(92, 128, ala) * (1 - Math.abs(q - 0.55) * 0.42);
    const ex = sx - 8 + Math.cos(ag) * l, ey = sy + 4 + Math.sin(ag) * l, nx = -Math.sin(ag) * 9, ny = Math.cos(ag) * 9;
    col(i % 2 ? '#15171d' : '#1d2028');
    forma(c, () => {
      c.moveTo(sx - 6 + nx * 0.4, sy + ny * 0.4); c.quadraticCurveTo((sx + ex) / 2 + nx, (sy + ey) / 2 + ny, ex, ey);
      c.quadraticCurveTo((sx + ex) / 2 - nx, (sy + ey) / 2 - ny, sx - 6 - nx * 0.4, sy - ny * 0.4);
    });
    if (!plano && i > 3) { c.strokeStyle = 'rgba(237,234,227,.32)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(mix(sx, ex, 0.6), mix(sy, ey, 0.6)); c.lineTo(mix(sx, ex, 0.94), mix(sy, ey, 0.94)); c.stroke(); }
  }
  const pierna = (fx, fy, tono) => {
    const [jx, jy, px, py] = codo(hx, hy, fx, fy + Math.min(y, 0) - 5, 50, 52, -1);
    col(tono); hueso(c, hx, hy, 14, jx, jy, 9.5); hueso(c, jx, jy, 9.5, px, py, 6);
    forma(c, () => { c.moveTo(px - 8, py - 4); c.lineTo(px + 6, py - 6); c.lineTo(px + 22, py + 5); c.lineTo(px - 9, py + 5); });
    col('#6d3f22'); hueso(c, mix(jx, px, 0.18), mix(jy, py, 0.18), 9, mix(jx, px, 0.72), mix(jy, py, 0.72), 7);
  };
  const mf = [sx + hfx, sy + hfy], mb = [sx + hbx, sy + hby];
  pierna(fbx, fby, '#101218');
  { const [jx, jy, px, py] = codo(sx - 4, sy + 4, mb[0], mb[1], 38, 38, 1); col('#101218'); hueso(c, sx - 4, sy + 4, 10, jx, jy, 7.5); hueso(c, jx, jy, 7.5, px, py, 5.5); }
  // torso con pectoral y faja tejida
  c.save(); c.translate(hx, hy); c.rotate(inc);
  col('#181b22'); forma(c, () => { c.moveTo(-13, 6); c.quadraticCurveTo(-18, -34, -21, -66); c.quadraticCurveTo(0, -80, 21, -64); c.quadraticCurveTo(18, -30, 13, 6); });
  col('#7d4826'); forma(c, () => { c.moveTo(-14, -62); c.lineTo(17, -60); c.lineTo(12, -34); c.lineTo(1, -26); c.lineTo(-11, -36); });
  if (!plano) {
    c.fillStyle = '#E99B63'; c.beginPath(); c.arc(2, -47, 5.5, 0, TAU); c.fill(); c.fillStyle = '#FFE1B8'; c.beginPath(); c.arc(2, -47, 2.4, 0, TAU); c.fill();
    ['#B3382E', '#E9C46A', '#2F8F6B', '#E9C46A', '#B3382E'].forEach((f, i) => { c.fillStyle = f; c.fillRect(-14 + i * 5.6, -6, 5.6, 8); });
  }
  c.restore();
  col('#5a231d'); forma(c, () => { c.moveTo(hx - 15, hy - 2); c.lineTo(hx + 15, hy - 2); c.lineTo(hx + 20, hy + 26); c.lineTo(hx + 4, hy + 20); c.lineTo(hx - 6, hy + 30 + Math.sin(t * 4) * 3); c.lineTo(hx - 22, hy + 22); });
  pierna(ffx, ffy, '#1a1d25');
  // lanza-tumi, sujeta por la mano delantera
  c.save(); c.translate(mf[0], mf[1]); c.rotate(lanza);
  col('#8a5a35'); c.fillRect(-92, -2.4, 172, 4.8);
  col('#E99B63'); forma(c, () => { c.moveTo(74, -5); c.lineTo(90, -5); c.quadraticCurveTo(92, -26, 86, -32); c.quadraticCurveTo(122, -18, 122, 0); c.quadraticCurveTo(122, 18, 86, 32); c.quadraticCurveTo(92, 26, 90, 5); c.lineTo(74, 5); });
  if (!plano) { c.strokeStyle = '#FFF0D8'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(87, -31); c.quadraticCurveTo(121, -18, 121, 0); c.quadraticCurveTo(121, 18, 87, 31); c.stroke(); }
  col('#B3382E');
  for (let i = 0; i < 3; i++) forma(c, () => { c.moveTo(66 - i * 5, 2); c.quadraticCurveTo(58 - i * 8, 16, 50 - i * 10, 26 + Math.sin(t * 5 + i) * 4); c.quadraticCurveTo(66 - i * 6, 18, 71 - i * 5, 3); });
  c.restore();
  // cabeza: yelmo de cóndor con gorguera blanca y cresta
  c.save(); c.translate(sx + Math.sin(inc) * 14, sy - 14); c.rotate(cab + inc * 0.35);
  col('#d9d3c4'); for (let i = 0; i < 9; i++) { const a = 0.1 + i * 0.36; c.beginPath(); c.ellipse(Math.cos(a) * 14 - 2, 5 + Math.sin(a) * 6, 8, 5.4, a, 0, TAU); c.fill(); }
  col('#a8663a'); forma(c, () => { c.moveTo(-15, 2); c.quadraticCurveTo(-20, -28, 2, -31); c.quadraticCurveTo(18, -31, 23, -17); c.quadraticCurveTo(38, -15, 39, 2); c.quadraticCurveTo(31, -4, 21, -3); c.quadraticCurveTo(14, 8, -4, 7); });
  col('#5c3219'); forma(c, () => { c.moveTo(21, -17); c.quadraticCurveTo(38, -15, 39, 2); c.quadraticCurveTo(30, -7, 20, -8); });
  col('#B3382E'); forma(c, () => { c.moveTo(-14, -20); c.quadraticCurveTo(-14, -46, 8, -45); c.quadraticCurveTo(24, -42, 19, -27); c.quadraticCurveTo(6, -34, -14, -20); });
  if (!plano) { c.fillStyle = '#FFF3DC'; c.beginPath(); c.ellipse(11, -17, 5, 2.4, 0.2, 0, TAU); c.fill(); }
  c.restore();
  { // brazo delantero con hombrera
    const [jx, jy, px, py] = codo(sx + 3, sy + 5, mf[0], mf[1], 40, 42, 1);
    col('#1f232c'); hueso(c, sx + 3, sy + 5, 11.5, jx, jy, 8.5); hueso(c, jx, jy, 8.5, px, py, 6.5);
    col('#a8663a'); hueso(c, mix(jx, px, 0.25), mix(jy, py, 0.25), 8.6, mix(jx, px, 0.8), mix(jy, py, 0.8), 7);
    c.beginPath(); c.ellipse(sx + 1, sy + 1, 15, 11, inc, 0, TAU); c.fill();
  }
  return { ojo: [sx + Math.sin(inc) * 14 + 11, sy - 31], punta: [mf[0] + Math.cos(lanza) * 104, mf[1] + Math.sin(lanza) * 104], pecho: [mix(hx, sx, 0.7), mix(hy, sy, 0.7)] };
}

function ukhu(c, p, t, plano) {
  const [, y, inc, hfx, hfy, hbx, hby, ffx, ffy, fbx, fby, cab, boca, cola] = p;
  const col = (v) => { c.fillStyle = plano || v; };
  const hx = -6, hy = -84 + y, sx = hx + Math.sin(inc) * 82, sy = hy - Math.cos(inc) * 82 + Math.sin(t * 1.9) * 2.4;
  // cola con aletas
  let ax = hx - 8, ay = hy + 4, an = Math.PI - 0.35 + cola * 0.25;
  for (let i = 0; i < 11; i++) {
    an += Math.sin(t * 2.6 - i * 0.55) * 0.13 + (i > 4 ? -0.12 : 0.1) * (cola > 0 ? 1 : 0.6);
    const l = 17 - i * 0.7, bx = ax + Math.cos(an) * l, by = Math.min(-6, ay + Math.sin(an) * l);
    col('#0c2024'); hueso(c, ax, ay, 17 - i * 1.4, bx, by, 15.6 - i * 1.4);
    if (i % 2) { col('#17464a'); const x0 = ax, y0 = ay; forma(c, () => { c.moveTo(x0, y0 - 8); c.lineTo(mix(x0, bx, 0.3) - 9, y0 - 30 + i * 1.6); c.lineTo(bx, by - 6); }); }
    ax = bx; ay = by;
  }
  const pierna = (fx, fy, tono) => {
    const [jx, jy, px, py] = codo(hx, hy, fx - 6, fy + Math.min(y, 0) - 24, 46, 40, -1);
    col(tono); hueso(c, hx, hy, 21, jx, jy, 13); hueso(c, jx, jy, 13, px, py, 7.5); hueso(c, px, py, 7.5, px + 7, py + 19, 6);
    for (let i = 0; i < 3; i++) forma(c, () => { c.moveTo(px - 2 + i * 8, py + 12); c.lineTo(px + 6 + i * 8, py + 14); c.lineTo(px + 14 + i * 9, py + 25); c.lineTo(px - 2 + i * 7, py + 25); });
  };
  const brazo = (ox, oy, mx, my, tono) => {
    const [jx, jy, px, py] = codo(ox, oy, mx, my, 50, 52, 1);
    col(tono); hueso(c, ox, oy, 18, jx, jy, 11); hueso(c, jx, jy, 12, px, py, 9);
    forma(c, () => { c.moveTo(jx - 6, jy - 6); c.lineTo(jx - 24, jy - 16); c.lineTo(jx - 2, jy + 8); });
    const a = Math.atan2(py - jy, px - jx);
    col('#cfe9dc');
    for (let i = -1; i < 3; i++) {
      const b = a + i * 0.34;
      forma(c, () => { c.moveTo(px + Math.cos(b + 1.4) * 5, py + Math.sin(b + 1.4) * 5); c.quadraticCurveTo(px + Math.cos(b) * 20, py + Math.sin(b) * 20, px + Math.cos(b + 0.35) * 32, py + Math.sin(b + 0.35) * 32); c.lineTo(px + Math.cos(b - 1.4) * 5, py + Math.sin(b - 1.4) * 5); });
    }
  };
  pierna(fbx, fby, '#081619');
  brazo(sx - 8, sy + 6, sx + hbx, sy + hby, '#0a1b1e');
  // espalda, torso y branquias encendidas
  c.save(); c.translate(hx, hy); c.rotate(inc);
  col('#17464a');
  for (let i = 0; i < 6; i++) forma(c, () => { const yy = -8 - i * 15; c.moveTo(-20 - i * 2, yy); c.quadraticCurveTo(-40 - i * 4, yy - 12, -46 - i * 3, yy - 26 - Math.sin(t * 3 + i) * 3); c.lineTo(-18 - i * 2, yy - 16); });
  col('#0d2529'); forma(c, () => { c.moveTo(-20, 14); c.bezierCurveTo(-34, -20, -44, -62, -30, -92); c.bezierCurveTo(-12, -112, 26, -106, 31, -78); c.bezierCurveTo(34, -46, 18, -14, 18, 14); });
  c.lineCap = 'round';
  if (!plano) for (let i = 0; i < 5; i++) {
    c.strokeStyle = `rgba(108,240,214,${0.45 + 0.55 * Math.max(0, Math.sin(t * 3 - i * 0.8))})`; c.lineWidth = 3.4;
    c.beginPath(); c.moveTo(18 - i, -70 + i * 14); c.quadraticCurveTo(2, -62 + i * 14, -8, -70 + i * 14); c.stroke();
  }
  c.restore();
  pierna(ffx, ffy, '#0f2b2f');
  // cabeza
  const cx = sx + Math.sin(inc) * 16 + 12, cy = sy - 10, giro = cab * 0.6 + inc * 0.2;
  c.save(); c.translate(cx, cy); c.rotate(giro);
  c.strokeStyle = plano || '#a34a63'; // astas de coral
  [[-10, -20, -26, -52, 7], [2, -24, 2, -60, 6]].forEach(([x0, y0, x1, y1, g]) => {
    c.lineWidth = g; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 - 8, y0 - 14, x1, y1); c.stroke();
    c.lineWidth = g * 0.6;
    [[0.45, -15, -12], [0.62, 13, -14], [0.82, -11, -10]].forEach(([q, dx, dy]) => { const x = mix(x0 - 3, x1, q), yy = mix(y0, y1, q); c.beginPath(); c.moveTo(x, yy); c.lineTo(x + dx, yy + dy); c.stroke(); });
  });
  col('#0f2b2f'); forma(c, () => { c.moveTo(-26, 8); c.bezierCurveTo(-32, -28, 2, -36, 24, -22); c.quadraticCurveTo(46, -14, 50, -2); c.quadraticCurveTo(28, 2, 6, 6); });
  if (!plano) { c.fillStyle = '#5b1730'; forma(c, () => { c.moveTo(0, 2); c.lineTo(46, -2); c.lineTo(36, 8 + boca * 20); c.lineTo(2, 10 + boca * 8); }); }
  c.save(); c.translate(-6, 6); c.rotate(boca * 0.5); // mandíbula con barba de tentáculos
  col('#0c2226'); forma(c, () => { c.moveTo(-12, -4); c.quadraticCurveTo(14, 4, 50, 0); c.quadraticCurveTo(36, 18, 6, 17); c.quadraticCurveTo(-14, 14, -12, -4); });
  col('#dff5ea'); for (let i = 0; i < 6; i++) forma(c, () => { c.moveTo(13 + i * 6, 2); c.lineTo(16 + i * 6, -9 - (i % 2) * 4); c.lineTo(19 + i * 6, 2); });
  col('#15393d');
  for (let i = 0; i < 5; i++) forma(c, () => { c.moveTo(-6 + i * 8, 13); c.quadraticCurveTo(-4 + i * 8 + Math.sin(t * 4 + i) * 7, 28, -12 + i * 8 + Math.sin(t * 3 + i * 1.3) * 9, 40 + (i % 2) * 9); c.quadraticCurveTo(2 + i * 8, 28, i * 8, 12); });
  c.restore();
  col('#dff5ea'); for (let i = 0; i < 6; i++) forma(c, () => { c.moveTo(10 + i * 6.4, 2); c.lineTo(13.4 + i * 6.4, 12 + (i % 2) * 4); c.lineTo(16.6 + i * 6.4, 1); });
  const fx = 52 + Math.sin(t * 2) * 5, fy = -46 + Math.cos(t * 2.3) * 4; // farol
  c.strokeStyle = plano || '#1d5257'; c.lineWidth = 3; c.beginPath(); c.moveTo(12, -26); c.quadraticCurveTo(26, -66, fx, fy); c.stroke();
  if (!plano) {
    c.fillStyle = '#D9FFF4'; c.beginPath(); c.arc(fx, fy, 6, 0, TAU); c.fill();
    c.fillStyle = '#B6FFE9'; [[18, -15, 4], [28, -13, 3], [9, -18, 2.6]].forEach(([x, yy, r]) => { c.beginPath(); c.arc(x, yy, r, 0, TAU); c.fill(); });
  }
  c.restore();
  brazo(sx + 4, sy + 12, sx + hfx, sy + hfy, '#123236');
  return { ojo: [cx + 20, cy - 15], punta: [cx + Math.cos(giro) * fx - Math.sin(giro) * fy, cy + Math.sin(giro) * fx + Math.cos(giro) * fy], pecho: [mix(hx, sx, 0.7), mix(hy, sy, 0.7)] };
}

/* ---------- Código que cae: alfabeto propio (nudos de quipu, copos, cifras y signos) ---------- */
function atlasCodigo(cel) {
  const signos = [...'0123456789{}<>/=+*#$;:JINFAX2027'], n = signos.length + 14;
  const cv = document.createElement('canvas'); cv.width = n * cel * 2; cv.height = cel * 8;
  const g = cv.getContext('2d'); g.scale(2, 2);
  g.font = `500 ${cel - 3}px "IBM Plex Mono", monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineCap = 'round'; g.lineWidth = 1.2;
  ['#3FBF86', '#EFFFF6', '#E99B63', '#F06A5E'].forEach((tinta, f) => {
    g.fillStyle = g.strokeStyle = tinta;
    for (let i = 0; i < n; i++) {
      const x = i * cel + cel / 2, y = f * cel + cel / 2, j = i - signos.length;
      if (j < 0) { g.fillText(signos[i], x, y); continue; }
      g.beginPath();
      if (j < 4) for (let k = 0; k < 6; k++) { const a = k * TAU / 6; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5); }
      else { g.moveTo(x, y - 7); g.lineTo(x, y + 7); }
      g.stroke();
      if (j >= 4) for (let k = 0; k <= j % 4; k++) { g.beginPath(); g.ellipse(x, y - 5 + k * 3.4, 2.8, 1.3, 0, 0, TAU); g.fill(); }
    }
  });
  return { cv, n };
}

export function crearDuelo(cv) {
  const c = cv.getContext('2d', { alpha: false });
  const movil = matchMedia('(pointer: coarse)').matches;
  let dpr = Math.min(devicePixelRatio || 1, movil ? 1.6 : 1.4);
  const CEL = movil ? 15 : 18;
  const atlas = atlasCodigo(CEL);
  let w = 0, h = 0, s = 1, suelo = 0, cielo, montes, cols = [];
  let mx = 0, my = 0, tx = 0, ty = 0, sacudida = 0, destello = 0, lado = 0, ladoV = 0, tiempo = 0, rayo = null;
  const chispas = [], ondas = [], nieve = [], brillos = {};

  const brillo = (rgb) => { // mancha de luz reutilizable (más barata que shadowBlur)
    if (brillos[rgb]) return brillos[rgb];
    const b = document.createElement('canvas'); b.width = b.height = 128;
    const g = b.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, `rgba(${rgb},.9)`); r.addColorStop(0.3, `rgba(${rgb},.32)`); r.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    return (brillos[rgb] = b);
  };
  const luz = (rgb, x, y, r, a = 1) => { c.globalAlpha = Math.max(0, Math.min(1, a)); c.drawImage(brillo(rgb), x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };
  const columna = (todo) => ({
    y: todo ? azar(-10, h / CEL) : azar(-26, 0), v: azar(6, 17), l: 7 + Math.floor(Math.random() * 17),
    f: Math.random() < 0.16 ? (Math.random() < 0.5 ? 2 : 3) : 0, g: Array.from({ length: 32 }, () => Math.floor(Math.random() * atlas.n)),
  });

  const pintarCielo = () => {
    cielo = document.createElement('canvas'); cielo.width = w; cielo.height = h;
    const g = cielo.getContext('2d');
    let d = g.createLinearGradient(0, 0, 0, suelo);
    [[0, '#04060c'], [0.45, '#0a1a24'], [0.78, '#1c4247'], [1, '#7a4a35']].forEach(([q, k]) => d.addColorStop(q, k));
    g.fillStyle = d; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 130; i++) { g.fillStyle = `rgba(230,244,238,${azar(0.15, 0.8)})`; g.fillRect(azar(0, w), azar(0, suelo * 0.6), azar(0.5, 1.7), azar(0.5, 1.7)); }
    const lx = w * 0.5, ly = suelo - 190 * s, lr = 104 * s;
    d = g.createRadialGradient(lx, ly, lr * 0.5, lx, ly, lr * 3.4); d.addColorStop(0, 'rgba(255,214,170,.5)'); d.addColorStop(0.35, 'rgba(120,190,170,.18)'); d.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = d; g.fillRect(0, 0, w, h);
    d = g.createRadialGradient(lx - lr * 0.3, ly - lr * 0.3, 0, lx, ly, lr); d.addColorStop(0, '#FFF1DC'); d.addColorStop(0.7, '#EBC79C'); d.addColorStop(1, '#C9905F');
    g.fillStyle = d; g.beginPath(); g.arc(lx, ly, lr, 0, TAU); g.fill();
    g.fillStyle = 'rgba(140,90,58,.2)';
    [[-0.35, 0.1, 0.24], [0.3, -0.32, 0.15], [0.2, 0.38, 0.2], [-0.12, -0.45, 0.1], [0.52, 0.1, 0.1]].forEach(([a, b, r]) => { g.beginPath(); g.arc(lx + a * lr, ly + b * lr, r * lr, 0, TAU); g.fill(); });
  };
  const pintarMontes = () => {
    const W = w + 120; montes = document.createElement('canvas'); montes.width = W; montes.height = h;
    const g = montes.getContext('2d');
    const volcan = (x, a, alt, color) => {
      const yb = suelo + 6, yc = yb - alt;
      g.fillStyle = color; g.beginPath(); g.moveTo(x - a, yb); g.quadraticCurveTo(x - a * 0.3, yb - alt * 0.42, x - a * 0.09, yc); g.lineTo(x - a * 0.03, yc + 5); g.lineTo(x + a * 0.05, yc + 1); g.lineTo(x + a * 0.1, yc + 4); g.quadraticCurveTo(x + a * 0.32, yb - alt * 0.4, x + a, yb); g.fill();
      g.fillStyle = 'rgba(226,240,240,.5)'; g.beginPath(); g.moveTo(x - a * 0.09, yc);
      [[0.1, 4], [0.15, alt * 0.17], [0.11, alt * 0.13], [0.06, alt * 0.25], [0.01, alt * 0.14], [-0.05, alt * 0.23], [-0.1, alt * 0.12], [-0.135, alt * 0.16]].forEach(([q, k]) => g.lineTo(x + a * q, yc + k)); g.fill();
    };
    const sierra = (base, alto, color, k, paso) => {
      g.fillStyle = color; g.beginPath(); g.moveTo(0, h);
      for (let x = 0; x <= W + paso; x += paso) g.lineTo(x, base - alto * (0.5 + 0.3 * Math.sin(x * 0.011 * k + k) + 0.2 * Math.sin(x * 0.031 * k) + 0.07 * Math.sin(x * 0.13)));
      g.lineTo(W, h); g.fill();
    };
    volcan(W * 0.14, 250 * s, 210 * s, '#28525a'); volcan(W * 0.88, 280 * s, 180 * s, '#234a52');
    sierra(suelo + 4, 62 * s, '#0f2329', 1.1, 9); sierra(suelo + 8, 30 * s, '#0a171c', 1.9, 6);
  };
  const medir = () => {
    w = innerWidth; h = innerHeight; cv.width = w * dpr; cv.height = h * dpr;
    const vertical = h > w * 1.05;
    s = vertical ? Math.min(w / 470, h / 830) : Math.min(w / 860, h / 660);
    suelo = h * (vertical ? 0.54 : 0.53);
    pintarCielo(); pintarMontes();
    cols = Array.from({ length: Math.ceil(w / CEL) }, () => columna(true));
    nieve.length = 0;
    for (let i = 0; i < (movil ? 60 : 130); i++) nieve.push({ x: azar(0, w), y: azar(0, h), z: azar(0.4, 1.8), f: azar(0, 6) });
  };
  medir();

  const estallar = (x, y, n, fuerza) => {
    for (let i = 0; i < n && chispas.length < 260; i++) {
      const a = azar(0, TAU), v = azar(60, 460) * fuerza * s;
      chispas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90 * s, t: 0, d: azar(0.3, 1), rgb: Math.random() < 0.55 ? '255,196,130' : '140,255,220' });
    }
  };
  const relampago = (x, y) => {
    const x0 = x + azar(-90, 90) * s, n = 11, pts = [[x0, 0]];
    for (let i = 1; i <= n; i++) pts.push([mix(x0, x, i / n) + (i < n ? azar(-24, 24) * s : 0), y * i / n]);
    rayo = { pts, t: 0 }; destello = Math.max(destello, 0.8);
  };
  const impacto = (x, y, f) => {
    sacudida = Math.max(sacudida, f * 13); destello = Math.max(destello, f * 0.5);
    estallar(x, y, Math.floor(26 + f * 44), 0.55 + f * 0.6); ondas.push({ x, y, t: 0, f });
    if (f > 0.85) relampago(x + azar(-70, 70) * s, y);
  };
  const pose = (quien, tt) => {
    let i = GUION.length - 1; while (i > 0 && GUION[i][0] > tt) i--;
    const a = GUION[i], b = GUION[Math.min(i + 1, GUION.length - 1)];
    let q = Math.min(1, (tt - a[0]) / (b[0] - a[0] || 1)); q = b[3] ? q ** 2.6 : suave(q); // los golpes aceleran
    const T = quien ? U : K, A = T[a[1 + quien]], B = T[b[1 + quien]];
    return A.map((v, j) => mix(v, B[j], q));
  };

  const pintar = (dt) => {
    const antes = tiempo % DURA; tiempo += dt; const t = tiempo, tt = t % DURA;
    mx += (tx - mx) * 0.06; my += (ty - my) * 0.06; ladoV += (lado - ladoV) * 0.08; sacudida *= 0.87; destello *= 0.88;
    const pk = pose(0, tt), pu = pose(1, tt);
    if (ladoV < 0) pk[0] -= ladoV * 14; else pu[0] -= ladoV * 14; // el elegido se adelanta
    const ox = w / 2 - mx * 10 + azar(-1, 1) * sacudida, oy = suelo + 26 * s + my * 5 + azar(-1, 1) * sacudida;

    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    c.drawImage(cielo, 0, 0); c.drawImage(montes, -60 - mx * 20 + sacudida * 0.3, my * 6);
    const filas = h / CEL;
    cols.forEach((k, x) => {
      k.y += k.v * dt * (1 + destello * 3); const cab = Math.floor(k.y);
      if (Math.random() < 0.08) k.g[Math.floor(Math.random() * 32)] = Math.floor(Math.random() * atlas.n);
      for (let j = 0; j < k.l; j++) {
        const f = cab - j; if (f < 0 || f > filas) continue;
        c.globalAlpha = j ? (1 - j / k.l) ** 1.5 * 0.62 : 0.95;
        c.drawImage(atlas.cv, k.g[f & 31] * CEL * 2, (j ? k.f : 1) * CEL * 2, CEL * 2, CEL * 2, x * CEL, f * CEL, CEL, CEL);
      }
      if (cab - k.l > filas) cols[x] = columna(false);
    });
    c.globalAlpha = 1; c.globalCompositeOperation = 'lighter'; // bruma con luz
    for (let i = 0; i < 4; i++) luz(i % 2 ? '60,120,115' : '150,86,54', ((i * 0.33 * w + t * (12 + i * 5)) % (w * 1.6)) - w * 0.3, suelo - 8 * s, 180 * s, 0.4);
    c.globalCompositeOperation = 'source-over';
    const g = c.createLinearGradient(0, suelo - 4 * s, 0, h); // suelo nevado
    [[0, '#8fb0b0'], [0.05, '#35565c'], [0.25, '#0e1c22'], [1, '#040608']].forEach(([q, k]) => g.addColorStop(q, k));
    c.fillStyle = g; c.beginPath(); c.moveTo(0, h);
    for (let x = 0; x <= w + 20; x += 20) c.lineTo(x, suelo + Math.sin(x * 0.013 + 1) * 5 * s + Math.sin(x * 0.041) * 2 * s + my * 4);
    c.lineTo(w, h); c.fill();
    c.fillStyle = 'rgba(0,0,0,.45)'; [pk, pu].forEach((p) => { c.beginPath(); c.ellipse(ox + p[0] * s, oy + 1, (76 + Math.min(p[1], 0) * 0.3) * s, 9 * s, 0, 0, TAU); c.fill(); });

    // luchadores: silueta de luz detrás y cuerpo encima
    const figura = (fn, p, dir, borde) => {
      const base = () => c.setTransform(dpr * s * dir, 0, 0, dpr * s, dpr * (ox + p[0] * s), dpr * oy);
      base(); c.translate(2.6, -2.2); fn(c, p, t, borde);
      base(); const m = fn(c, p, t); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const mundo = ([x, y]) => [ox + (p[0] + x * dir) * s, oy + y * s];
      return { ojo: mundo(m.ojo), punta: mundo(m.punta), pecho: mundo(m.pecho) };
    };
    const mu = figura(ukhu, pu, -1, '#7dd8c6'), mk = figura(kuntur, pk, 1, '#ffca94');
    c.globalCompositeOperation = 'lighter';
    luz('255,180,110', ...mk.punta, 62 * s, 0.75 + Math.sin(t * 9) * 0.12); luz('255,220,170', ...mk.ojo, 20 * s, 0.8); luz('233,120,70', ...mk.pecho, 34 * s, 0.4);
    luz('110,255,220', ...mu.punta, 74 * s, 0.75 + Math.sin(t * 5) * 0.15); luz('140,255,225', ...mu.ojo, 22 * s, 0.8);
    if (Math.abs(ladoV) > 0.03) luz(ladoV < 0 ? '255,60,50' : '60,130,255', ...(ladoV < 0 ? mk.pecho : mu.pecho), 210 * s, Math.abs(ladoV) * 0.5);

    const cx = (mk.punta[0] + mu.pecho[0]) / 2, cy = (mk.punta[1] + mu.pecho[1]) / 2;
    GUION.forEach((q) => { if (q[3] && antes < q[0] && tt >= q[0]) impacto(cx, cy, q[3]); });
    if (tt > 6.9 && tt < 8.2) { estallar(cx, cy, 2, 0.7); luz('255,240,210', cx, cy, azar(50, 90) * s, 0.8); sacudida = Math.max(sacudida, 2); }
    if ((tt > 0.6 && tt < 1.3) || (tt > 5.2 && tt < 6)) { // rugido
      c.strokeStyle = 'rgba(140,255,225,.22)'; c.lineWidth = 2;
      for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(mu.ojo[0] - 26 * s, mu.ojo[1] + 16 * s, ((t * 170 + i * 34) % 110) * s, 2.4, 3.9); c.stroke(); }
    }
    for (let i = ondas.length - 1; i >= 0; i--) {
      const o = ondas[i]; o.t += dt * 1.7; if (o.t >= 1) { ondas.splice(i, 1); continue; }
      const r = (20 + (1 - (1 - o.t) ** 3) * 230 * o.f) * s;
      c.strokeStyle = `rgba(255,226,190,${(1 - o.t) * 0.7})`; c.lineWidth = 5 * (1 - o.t); c.beginPath(); c.ellipse(o.x, o.y, r, r * 0.62, 0, 0, TAU); c.stroke();
      luz('255,236,205', o.x, o.y, 130 * s * o.f * (1 - o.t), 1 - o.t);
    }
    c.lineCap = 'round'; c.lineWidth = 1.7;
    for (let i = chispas.length - 1; i >= 0; i--) {
      const q = chispas[i]; q.t += dt; if (q.t > q.d) { chispas.splice(i, 1); continue; }
      q.vy += 620 * s * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y > oy) { q.y = oy; q.vy *= -0.35; }
      c.strokeStyle = `rgba(${q.rgb},${1 - q.t / q.d})`; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - q.vx * 0.03, q.y - q.vy * 0.03); c.stroke();
    }
    if (rayo && (rayo.t += dt) > 0.32) rayo = null;
    if (rayo) [[7, 0.25], [2.2, 1]].forEach(([l, a]) => { c.lineWidth = l; c.strokeStyle = `rgba(214,240,255,${a * (1 - rayo.t / 0.32)})`; c.beginPath(); rayo.pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); });
    c.globalCompositeOperation = 'source-over'; c.fillStyle = '#F3FAF8';
    nieve.forEach((n) => {
      n.y += n.z * 46 * dt; n.x += (Math.sin(t + n.f) * 12 - 16 * n.z - mx * 20) * dt;
      if (n.y > h) { n.y = -4; n.x = azar(0, w * 1.1); } if (n.x < -4) n.x = w;
      c.globalAlpha = Math.min(1, 0.25 + n.z * 0.32); c.beginPath(); c.arc(n.x, n.y, n.z * 1.2, 0, TAU); c.fill();
    });
    if (destello > 0.02) { c.globalAlpha = destello * 0.55; c.fillStyle = '#E8F6F2'; c.fillRect(0, 0, w, h); }
    c.globalAlpha = 1;
  };
  return {
    pintar, medir, suelo: () => suelo,
    aligerar: () => { if (dpr > 0.8) { dpr = Math.max(0.8, dpr * 0.75); cv.width = w * dpr; cv.height = h * dpr; } }, // equipos lentos: menos píxeles
    apuntar: (x, y) => { tx = (x / w) * 2 - 1; ty = (y / h) * 2 - 1; },
    golpe: (x, y) => { relampago(x, y); impacto(x, y, 0.6); },
    elegir: (v) => { lado = v; }, // -1 Kuntur (roja) · 1 Ukhu (azul)
  };
}
