// La película de entrada: un collage vivo de pinturas de dominio público. Cada toma es una función del tiempo.
export const DUR = 85.5;
const c01 = (x) => Math.max(0, Math.min(1, x)), sm = (a, b, x) => { x = c01((x - a) / (b - a)); return x * x * (3 - 2 * x); }, out = (a, b, x) => 1 - (1 - c01((x - a) / (b - a))) ** 3.2, mix = (a, b, k) => a + (b - a) * k;
const pop = (a, d, x) => { x = c01((x - a) / d); return x <= 0 ? 0 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2; }, S = Math.sin;
const ORO = [1, .74, .36], CR = [1, .96, .88], NEG = [.035, .032, .045];
let E, V;
const T = (s, o) => { const k = E.letra(s), a = E.tex[k].asp, L = s.split('|').length, w = o.w * (a * (L * .9 + .69)) / (a * (L * .9 + .69) - .44); E.d(k, { ...o, h: w / a, w: undefined }); };
const cosmos = (t, o = {}) => { E.p(4, { c1: [.05, .05, .11], c2: [.004, .004, .014], h: 1.4 }); E.fondo('f_cosmos', { z: 3, h: 1.35, r: t * .004, bri: 1.05, con: 1.25, a: .9, ...o }); };
const polvo = (al = 1, c1 = [1, .85, .6], a = 1) => E.p(8, { c1, al, a });

/* 1 · Una sola vida */
function vida(t) {
  const { cam } = E; cam.z = .05 + t * .02; cam.y = mix(-.05, .02, sm(0, 8, t)); cosmos(t);
  const r = V ? .62 : 1.02, y = mix(-.62, V ? .10 : .02, out(0, 6.5, t));
  E.p(10, { x: 0, y, h: r * 2.1, w: r * 2.1, c1: [.24, .46, 1], al: .55 }); 
  E.d('tierra', { x: 0, y: V ? y : y - .12, h: r, z: 1, r: -.25 + t * .022, bri: 1.05, con: 1.12 }); T(V ? 'UNA SOLA|VIDA' : 'UNA SOLA VIDA', { x: 0, y: V ? .25 : .28, w: V ? .42 : 1.36, z: .5, a: sm(1.9, 2.7, t), tint: CR, sh: .8 }); polvo(.7, [.7, .8, 1], .4);
  E.d(V ? 'caminante_v' : 'caminante_h', { x: V ? 0 : -.12, y: V ? -.27 : -.27, h: V ? .80 : 1.06, z: 0, bri: .55, con: 1.1, sat: .8 }); E.p(12, { y: -.44, h: .5, a: .55, b: .42, c1: [.05, .06, .11], c2: [.20, .23, .34], al: .85 });
  E.post.fade = sm(0, 1.3, t);
}
/* 1b · ¿Qué vas a hacer con ella? */
function pregunta(t) {
  E.cam.z = -.05 + t * .05; E.cam.r = .02 * S(t); E.p(1, { c1: [.86, .32, .12], c2: [.96, .72, .30], c3: [.62, .12, .08], a: 14, h: 1.7 });
  E.d('hombre', { x: 0, y: V ? -.235 : -.12, h: V ? .56 : .92, sh: 1.6, edge: .012, bri: 1.5, con: 1.05 }); const w = V ? .17 : .22;
  [['¿', -1, .20, 0], ['?', 1, .20, .18], ['?', -.72, -.18, .34], ['¿', .8, -.2, .46], ['?', V ? 0 : .34, V ? .36 : .36, .6]].forEach(([s, x, y, d], i) => { const p = pop(.1 + d, .35, t); if (p) T(s, { x: x * (V ? .19 : .62), y: y + .012 * S(t * 3 + i), w: w * p, r: .16 * S(i * 2.1 + t * 1.4), tint: i % 2 ? CR : NEG, sh: .7 }); });
}
/* 2 · La respuesta bajaba del cielo */
function cielo(t) {
  E.cam.z = t * .03; E.cam.y = mix(.10, -.02, sm(0, 3.6, t)); E.fondo('f_nubes', { z: 2, h: 1.5, tint: [1.12, .92, .66], bri: 1.05 }); E.p(7, { a: V ? .1 : .34, b: .42, c1: [1, .78, .42], al: .95 });
  E.p(12, { y: .1, h: 1.2, a: .62, b: .4, c1: [.92, .72, .48], c2: [1, .93, .78], al: .7 });
  const g = sm(0, 3.4, t), bx = V ? .10 : .42;
  E.d('dios', { x: (V ? .125 : bx - .06) + mix(.22, 0, g), y: V ? .15 : .10 + .012 * S(t * 1.3), h: V ? .37 : .86, sh: 1.3, edge: .008, r: .02 * S(t * .8), bri: 1.06 });
  E.d('brazo', { x: V ? -.255 - .1 * (1 - g) : -.50 - .2 * (1 - g), y: V ? .175 : -.05, h: V ? .115 : .205, sh: 1, edge: .02, r: .05, bri: 1.08 });
  const m = sm(2.7, 3.4, t) * (1 - sm(3.7, 4.2, t)); E.p(10, { x: V ? -.112 : -.17, y: V ? .205 : .055, h: .5, w: .5, c1: [1, .86, .55], al: m * 1.4 });
  E.p(12, { y: -.4, h: .7, a: .5, b: .35, c1: [.7, .5, .36], c2: [1, .9, .74], al: .95 }); polvo(1, [1, .85, .5]);
}
/* 2b · Aprendimos a medirlo todo… y el cielo guardó silencio */
function medir(t) {
  const q = sm(2.35, 3.1, t); E.cam.z = t * .035; E.p(4, { c1: mixC([.05, .15, .27], [.012, .012, .02], q), c2: [.006, .02, .045], h: 1.5 });
  E.p(5, { a: 7, c1: [.38, .72, 1], al: .95 * (1 - q), T: E.T }); E.d('tierra', { x: V ? .02 : -.42, y: V ? .27 : .12, h: V ? .30 : .46, z: .6, sat: .1, tint: [.7, .9, 1.2], r: t * .1, a: 1 - q * .85, edge: .01 });
  E.d('astronomo', { x: V ? .05 : .28, y: V ? -.17 : -.10, h: V ? .56 : .96, sh: 1.4, edge: .008, bri: mix(1.5, .35, q), con: 1.05 });
  const n = (E.T * 83 | 0) % 900; if (!q) T(`${(n * 7.31).toFixed(2)} km|${(n * .0173).toFixed(4)}°`, { x: V ? -.12 : -.44, y: V ? .06 : -.27, w: V ? .24 : .34, tint: [.6, .85, 1], a: .9 });
  if (q) { E.fondo('f_cosmos', { z: 3, h: 1.3, a: q * .35 }); T('SILENCIO', { x: 0, y: V ? .10 : .16, w: V ? .42 : 1.3, a: sm(2.9, 3.5, t) * .95, tint: [.62, .64, .72] }); E.post.vig = .55 + q * .35; }
}
const mixC = (a, b, k) => a.map((x, i) => mix(x, b[i], k));
/* 3 · Nietzsche */
function nietzsche(t) {
  const b = sm(4.02, 4.25, t); E.cam.z = t * .018 + .08 * out(4.05, 4.7, t); E.cam.r = -.015 + .006 * t;
  E.p(1, { c1: mixC([.06, .05, .06], [.90, .30, .10], b), c2: mixC([.16, .13, .13], [.98, .74, .30], b), c3: mixC([.03, .03, .03], [.50, .07, .06], b), a: 18, h: 1.8 });
  if (b) E.p(10, { c1: [1, .8, .4], h: 1.6, w: 1.6, al: .35 * b });
  const s = pop(0, .6, t), y = mix(-1, V ? -.22 : -.11, out(0, .7, t)); const q = pop(4.08, .4, t); if (q && V) T('EL SENTIDO|LO CREAS TÚ', { x: 0, y: .315, w: .39 * q, z: .1, tint: CR, sh: .8 }); if (q && !V) { T('EL|SENTIDO', { x: -.56, y: .08, w: .34 * q, z: .1, tint: CR, sh: .8 }); T('LO CREAS|TÚ', { x: .57, y: .08, w: .34 * q, z: .1, tint: CR, sh: .8 }); }
  E.d('nietzsche', { x: V ? .02 : .02, y, h: V ? .82 : 1.10, sh: 1.8, edge: .007, sat: 0, con: 1.25, bri: 1.08, tint: [1.04, .98, .9], r: .015 * S(t * 1.2) }); polvo(b, [1, .8, .4], 1.6); E.post.flash = .7 * (1 - sm(4.03, 4.4, t)) * (t > 4.03 ? 1 : 0);
}
/* 4 · Lao Tse y la ola */
function laotse(t) {
  const o = sm(2.7, 4.6, t); E.cam.x = mix(-.03, .03, sm(0, 7, t)); E.cam.z = t * .012; E.p(2, { c1: [.90, .83, .69], c2: [.82, .72, .55], h: 1.6 });
  E.p(6, { x: V ? .08 : .44, y: mix(.02, V ? .30 : .22, out(0, 4, t)), h: V ? .30 : .44, w: V ? .30 : .44, c1: [.72, .13, .08], c2: [.86, .24, .12] });
  E.d('f_laotse', { x: V ? -.02 : -.34, y: (V ? -.10 : -.13) + .008 * S(t * 1.8), h: V ? 1.05 : 1.14, crop: [.03, .30, .97, .70], m: 1, con: 1.35, bri: 1.36, sat: .28, rev: out(.1, 2.6, t), z: .3 });
  E.d('ola', { x: V ? .12 : .20, y: mix(-1.05, V ? -.30 : -.24, o) + .014 * S(t * 1.5), h: V ? .56 : .92, sh: 1.4, wob: 1.3, r: .02 * S(t * 1.1), flip: 0 }); if (!V) E.d('ola', { x: -.62, y: mix(-1.2, -.52, o) + .016 * S(t * 1.5 + 2), h: .8, sh: 1.4, wob: 1.3, flip: 1, z: -.12 });
  T('FLUYE', { x: V ? .0 : .40, y: V ? .13 : .22, w: (V ? .38 : .72), a: sm(4.5, 5.2, t), tint: [.12, .09, .09], wob: 1.4 });
}
/* 5 · Dentro de ti viven dos: pantalla partida, y el ángel */
function angel(t) {
  const a = sm(2.6, 3.4, t); E.fondo('f_cielo', { z: 2, h: 1.4, tint: [.42, .58, 1.0], bri: .82, con: 1.2, x: .05 * S(t * .2) }); E.p(7, { a: .2, b: .5, c1: [.6, .75, 1], al: .8 }); E.fondo('f_cosmos', { z: 3, h: 1.4, a: .32 });
  const x = mix(V ? -.02 : -.36, V ? .05 : .04, a); E.cam.z = a * .10 + t * .012; E.p(10, { x, y: .08, h: 1.4, w: 1.4, c1: [.45, .62, 1], al: .5 });
  E.d('angel', { x, y: (V ? mix(.22, .03, a) : -.03) + .014 * S(t * 1.5), h: V ? mix(.34, .46, a) : mix(.62, .94, a), sh: 1.2, bri: 1.12, con: 1.05 });
  E.p(12, { y: -.42, h: .8, a: .48, b: .42, c1: [.10, .16, .36], c2: [.52, .64, .95], al: .95 }); polvo(1, [.7, .85, 1], 1.2);
  if (a < 1) { const k = out(.2, .8, t) * (1 - a), w = V ? 1.2 : 1.1, X = V ? 0 : mix(1.5, .56, k), Y = V ? mix(-1.1, -.52, k) : 0; E.d('f_simio', { x: X, y: Y, h: V ? 1 : 1.3, w: V ? 1.42 : w, z: 0, tint: [1.25, .72, .42], bri: .55, con: 1.2, crop: V ? [.1, .0, .8, .8] : [.18, 0, .62, 1], sh: 2 }); E.d('simio', { x: V ? .0 : X, y: V ? Y + .25 : -.10, h: V ? .28 : .46, bri: 1.2, sh: 1.2 }); }
}
/* 6 · …y un simio que solo quiere llegar al viernes */
function simio(t) {
  E.cam.z = t * .03; E.p(1, { c1: [.95, .66, .18], c2: [.98, .80, .36], c3: [.90, .36, .10], a: 20, h: 1.8 }); const n = Math.min(4, Math.floor(c01((t - .1) / 2.85) * 5)), D = ['LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', '¡VIERNES!'][n], v = n === 4, q = v ? pop(2.36, .4, t) : 1;
  T(D, { x: 0, y: V ? .23 : .25, w: (V ? .44 : 1.18) * (v ? .85 + .15 * q : .8), r: v ? .02 * S(t * 16) : (n % 2 ? .03 : -.03), tint: v ? [.74, .08, .08] : NEG, sh: 1 });
  const y = V ? -.14 : -.17, b = v ? Math.abs(S(t * 9)) * .035 : 0; E.d('simio', { x: V ? .0 : .05, y: y + b, h: V ? .245 : .60, sh: 1.8, edge: .014, bri: 1.25, r: v ? .035 * S(t * 9) : 0, wob: .5 });
  if (v) { E.p(13, { T: Math.max(0, t - 2.42), x: V ? -.12 : -.5, y: .1, h: 1.4, w: 1.4, c1: [1, .3, .2] }); E.p(13, { T: Math.max(0, t - 2.8), x: V ? .12 : .5, y: .14, h: 1.4, w: 1.4, c1: [.3, .9, .7] }); }
}
/* 7 · La multitud */
function multitud(t) {
  E.cam.z = mix(.42, -.12, out(0, 3.8, t)); E.p(3, { c1: [.16, .17, .20], c2: [.30, .31, .35], h: 1.9 }); const g = sm(1.0, 2.6, t), N = ['armino', 'nietzsche', 'bar', 'armino', 'bar', 'nietzsche', 'armino'];
  for (let f = 3; f >= 0; f--) for (let i = -4; i <= 4; i++) { if (f === 0 && i === 0) continue; const k = N[(i * 3 + f * 5 + 28) % 7], ap = pop(.1 + (Math.abs(i) + f) * .11, .4, t); if (!ap) continue; const sp = V ? .27 : .36; E.d(k, { x: (i + (f % 2) * .5) * sp, y: (V ? -.22 : -.26) + f * (V ? .17 : .17) + .008 * S(t * 2 + i * 2 + f) - (1 - ap) * .3, h: V ? .42 : .62, z: f * .32, sat: 0, bri: .62 - f * .1, con: 1.1, edge: .010, sh: .9, flip: (i + f) & 1 }); }
  E.d('hombre', { x: 0, y: V ? -.34 : -.26, h: V ? .42 : .64, edge: .014, sh: 1.4, sat: 1 - g, bri: mix(2.0, .9, g), tint: mixC([1.25, .9, .6], [1, 1, 1], g) });
  E.p(12, { y: -.42, h: .6, a: .5, b: .3, c1: [.10, .11, .14], c2: [.36, .38, .44], al: .85 });
}
/* 8 · Lo sueñas todo y no terminas nada */
function suenos(t) {
  E.cam.y = mix(-.03, .05, sm(0, 4.5, t)); E.cam.z = t * .015; E.fondo('f_noche', { z: 2, h: 1.42, flow: .05, con: 1.12, bri: .95, y: .02 }); E.p(10, { y: .15, h: 1.5, w: 1.5, c1: [.5, .65, 1], al: .3 });
  [['tierra', -.72, .24, .22, .2], ['bar', .66, .14, .44, -.12], ['armino', -.50, -.12, .42, .13], ['ola', .40, -.22, .26, .1], ['babel', -.14, .34, .24, -.1], ['f_laotse', .92, -.10, .5, .16], ['nietzsche', -.96, -.08, .46, -.12]].forEach(([k, x, y, h, r], i) => {
    const a = pop(.15 + i * .16, .5, t), c = sm(2.5 + i * .13, 3.6 + i * .13, t); if (a) E.d(k, { x: x * (V ? .34 : .86), y: (V ? y * 1.05 : y) + .02 * S(t * 1.2 + i) - c * c * .9, h: h * (V ? .62 : 1) * a, r: r + c * r * 5, z: .3 + (i % 3) * .2, edge: .014, sh: 1, sat: 1 - c * .8, rev: 1 - c * .55 }); });
  E.d('angel', { x: V ? .02 : 0, y: V ? -.08 : -.10 + .014 * S(t * 1.6), h: V ? .36 : .60, sh: 1.5, bri: 1.16 }); E.p(12, { y: -.44, h: .7, a: .5, b: .40, c1: [.06, .10, .28], c2: [.35, .46, .80], al: .95 }); polvo(1, [1, .9, .6], -.8);
}
/* 9 · El vértigo */
function vertigo(t) {
  const b = 2.75; if (t < b) { E.cam.z = .04 + t * .05 + .02 * S(t * 5); E.cam.r = .05 * S(t * 1.7); E.fondo('f_grito', { h: V ? 1.35 : 1.3, y: V ? -.02 : .10, flow: .055, wob: 2.2, con: 1.12, sat: 1.15 }); E.post.ca = .004 + .002 * S(t * 6); E.post.vig = .8; T('VÉRTIGO', { x: 0, y: V ? .30 : .24, w: V ? .42 : .92, a: sm(1.75, 2.1, t), wob: 2.6, tint: CR, r: .04 * S(t * 2.6) }); return; }
  const u = t - b, k = out(0, 4, u); E.cam.z = mix(.22, 0, k); E.fondo('f_marina', { z: 2.2, h: 1.35, y: .03, flow: .02, bri: 1.08, con: 1.08 }); E.p(7, { a: V ? .06 : .2, b: .12, c1: [1, .76, .36], al: 1 }); E.p(12, { y: -.14, h: 1, a: .54, b: .30, c1: [.62, .42, .30], c2: [1, .84, .58], al: .8 });
  T('ES TU|LIBERTAD', { x: 0, y: V ? .30 : .20, w: V ? .42 : 1.24, z: .8, a: sm(.75, 1.2, u), tint: [1, .97, .9] });
  E.d(V ? 'caminante_v' : 'caminante_h', { y: V ? -.20 : -.10, h: V ? .74 : .98, bri: .85, con: 1.1, z: 0 }); E.p(12, { y: -.46, h: .55, a: .52, b: .4, c1: [.50, .32, .24], c2: [1, .82, .58], al: .9 }); polvo(1, [1, .8, .45], .8); E.post.flash = .8 * (1 - sm(0, .5, u));
}
/* 10 · Una idea más grande que tus miedos; cien veces mal */
function practica(t) {
  if (t < 3.65) { E.cam.y = mix(-.12, .06, sm(0, 3.4, t)); E.cam.z = .02 * t; E.fondo('f_noche', { z: 2.4, h: 1.5, flow: .06, crop: [.24, .02, .74, .62], con: 1.1 }); E.p(10, { y: .1, h: 1.6, w: 1.6, c1: [1, .74, .36], al: .35 });
    E.d('babel', { x: 0, y: V ? -.15 : -.03, h: V ? .58 : 1.02, rev: out(0, 2.9, t) * 1.03, sh: 1.6, edge: .007, bri: 1.12, tint: [1.08, 1, .88] }); E.d('hombre', { x: V ? .0 : -.02, y: -.46, h: V ? .20 : .26, edge: .02, sh: 1, bri: 1.6 }); E.p(12, { y: -.46, h: .4, a: .56, b: .3, c1: [.10, .12, .28], c2: [.45, .5, .75], al: .8 }); polvo(1, [1, .85, .5], 1.4); return; }
  const u = t - 3.65, n = Math.min(100, Math.floor(1 + 99 * c01(u / 2.65) ** 1.7)), f = u > 2.75, K = ['armino', 'babel', 'ola', 'nietzsche', 'bar', 'astronomo', 'dios', 'simio'];
  if (!f) { const i = Math.floor(u * 7), z = (u * 7) % 1, h = V ? .46 : .74; E.p(2, { c1: i % 2 ? [.90, .84, .74] : [.09, .08, .10], c2: i % 2 ? [.80, .72, .60] : [.16, .14, .17], h: 1.7 }); E.cam.z = z * .05; const r = ((i * 37) % 11 - 5) * .035; E.d(K[i % 8], { x: ((i * 53) % 9 - 4) * (V ? .012 : .07), y: V ? -.06 : -.13, h, r, sh: 1.6, edge: .012, sat: .2, con: 1.15 }); E.d(K[i % 8], { x: ((i * 53) % 9 - 4) * (V ? .012 : .07) + .012, y: V ? -.065 : -.135, h, r: r + .02, a: .35, tint: [1.4, .3, .2] });
    T(String(n), { x: 0, y: V ? .31 : .27, w: (V ? .12 : .17) * String(n).length, tint: [.88, .16, .09], sh: 1 }); return; }
  const w = u - 2.75; E.cam.z = .12 * (1 - out(0, 1.8, w)); E.p(1, { c1: [.98, .72, .28], c2: [1, .88, .56], c3: [.93, .42, .12], a: 24, h: 1.9 }); E.p(10, { h: 1.6, w: 1.6, c1: [1, .9, .6], al: .6 }); E.d('babel', { y: V ? -.04 : -.14, h: (V ? .50 : .74) * (.86 + .14 * pop(0, .5, w)), sh: 1.8, edge: .010, bri: 1.2 }); E.p(13, { T: w, h: 1.9, w: 1.9, y: .1, c1: [1, .5, .2] }); E.p(13, { T: w * .8, h: 1.5, w: 1.5, x: .2, y: .2, c1: [1, .95, .7] }); T('100', { x: 0, y: V ? .30 : .33, w: V ? .32 : .42, tint: [.72, .1, .06], sh: 1 }); E.post.flash = .9 * (1 - sm(0, .35, w));
}
/* 11 · El sueño y las manos */
function manos(t) {
  const g = out(0, 3.8, t), e = sm(1.85, 2.3, t), f = sm(3.2, 3.9, t); E.cam.z = t * .02 + .1 * f * f; E.p(4, { c1: [.10, .07, .12], c2: [.01, .01, .02], h: 1.5 }); E.fondo('f_cosmos', { z: 3, h: 1.35, a: .5 });
  if (V) { E.p(10, { x: .0, y: .3, h: .9, w: .9, c1: [.4, .6, 1], al: .7 }); E.p(10, { x: 0, y: -.28, h: .9, w: .9, c1: [1, .45, .15], al: .75 * e }); } else { E.p(10, { x: -.45, y: 0, h: 1.3, w: 1.3, c1: [.4, .6, 1], al: .7 }); E.p(10, { x: .45, y: -.1, h: 1.3, w: 1.3, c1: [1, .45, .15], al: .75 * e }); }
  E.d('angel', { x: V ? .0 : mix(-.62, -.42, g), y: V ? mix(.32, .22, g) : .04 + .01 * S(t * 1.6), h: V ? .32 : .60, sh: 1.2, bri: 1.15, tint: [.92, 1, 1.15] }); if (e) E.d('simio', { x: V ? 0 : mix(.72, .46, g), y: V ? mix(-.34, -.21, g) : -.12, h: (V ? .25 : .46), flip: V ? 0 : 1, sh: 1.2, a: e, bri: 1.3, tint: [1.2, .95, .8] });
  E.p(9, { x: 0, y: V ? .015 : -.02, h: .5 * f + .02, w: .5 * f + .02, c1: [1.6, 1.0, .45], al: f }); polvo(1, [1, .8, .5], 1); E.post.flash = sm(4.05, 4.4, t);
}
/* 12 · JinfaX: el gran collage */
function todo(t) {
  E.cam.z = mix(.55, -.02, out(0, 5.6, t)); E.cam.r = mix(.10, 0, out(0, 5, t)); E.p(1, { c1: [.08, .07, .11], c2: [.14, .11, .16], c3: [.55, .24, .10], a: 22, h: 2 }); E.fondo('f_cosmos', { z: 3, h: 1.6, a: .4 }); E.p(10, { h: 1.7, w: 1.7, c1: [1, .62, .26], al: .6 });
  const P = V ? [['f_noche', 0, .40, .34, -.05, 1.2], ['babel', .16, .27, .30, .08, .8], ['dios', -.13, .26, .27, -.06, .7], ['ola', -.06, -.40, .32, .04, .35], ['nietzsche', -.19, -.16, .36, -.06, .5], ['armino', .18, -.17, .36, .06, .45], ['astronomo', .13, -.36, .28, 0, .2], ['tierra', .0, .13, .13, 0, .3], ['simio', -.12, -.33, .15, 0, .1]] : [['f_noche', -.52, .24, .50, -.05, 1.2], ['babel', .56, .22, .50, .05, 1], ['dios', -.70, .10, .56, -.03, .8], ['ola', .62, -.32, .48, .03, .5], ['nietzsche', -.50, -.20, .66, -.05, .5], ['armino', .46, -.12, .66, .05, .5], ['bar', .80, -.10, .60, .05, .45], ['astronomo', -.84, -.24, .56, 0, .3], ['tierra', .0, .37, .24, 0, .7], ['simio', -.16, -.40, .26, 0, .1]];
  P.forEach(([k, x, y, h, r, z], i) => { const a = pop(.05 + i * .12, .5, t); if (a) E.d(k, { x: x * (1 + (1 - a) * 1.2), y: y * (1 + (1 - a)) + .008 * S(t * 1.4 + i), h: h * (.6 + .4 * a), r: r + .015 * S(t + i), z, edge: .010, sh: 1.2, bri: 1.08 }); });
  const q = pop(.92, .45, t); if (q) { T('JINFAX', { x: 0, y: .01, w: (V ? .46 : 1.14) * q, z: 0, tint: CR, sh: 1.6 }); } if (!V) E.d('angel', { x: .10, y: -.33, h: .36, sh: 1.2, bri: 1.15 }); polvo(1, ORO, 1.2); E.post.flash = 1 - sm(0, .5, t); E.post.fade = 1 - sm(5.75, 6.2, t);
}
/* 13 · Empieza la partida */
function final(t) {
  const p = out(3.0, 5.8, t); E.cam.z = t * .012 + .05 * p; E.cam.y = mix(.05, 0, sm(0, 5, t)); cosmos(t, { a: .8 }); const y = V ? .16 : .13;
  E.p(10, { y, h: 1.5, w: 1.5, c1: mixC([.2, .4, 1], [1, .56, .2], p), al: .5 + .3 * p }); E.d('tierra', { y, h: V ? .42 : .60, z: 1, r: t * .025, a: 1 - p, con: 1.1 }); E.p(9, { y, z: 1, h: (V ? .74 : 1.06) * (.75 + .25 * p), w: (V ? .74 : 1.06) * (.75 + .25 * p), c1: [1.7, .92, .36], al: p });
  if (p) { E.p(7, { a: 0, b: y, c1: [1, .66, .3], al: p * .8 }); E.p(8, { c1: [1, .8, .5], al: p, a: 2 }); }
  E.d(V ? 'caminante_v' : 'caminante_h', { y: V ? -.25 : -.22, h: V ? .74 : 1.0, bri: mix(.45, .7, p), con: 1.1, tint: mixC([.8, .9, 1.2], [1.3, 1, .75], p) }); E.p(12, { y: -.45, h: .5, a: .55, b: .40, c1: mixC([.05, .06, .11], [.28, .13, .08], p), c2: mixC([.2, .23, .34], [.86, .52, .28], p), al: .9 }); E.post.fade = sm(0, .9, t);
}
export const TOMAS = [[0, vida], [5.75, pregunta], [8.6, cielo], [12.3, medir], [17.3, nietzsche], [24.0, laotse], [30.8, angel], [36.3, simio], [40.2, multitud], [43.5, suenos], [48.2, vertigo], [55.2, practica], [63.9, manos], [68.3, todo], [74.5, final]];
export function escena(t, e) { E = e; V = e.V; let i = TOMAS.length - 1; while (TOMAS[i][0] > t) i--; TOMAS[i][1](t - TOMAS[i][0]); }
