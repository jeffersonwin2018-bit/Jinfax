// Pintura viva en WebGL: un cuadro a pantalla completa con relieve (se mueve con el mouse o el dedo),
// fundidos que «queman» en oro y escarcha en los bordes que se derrite donde tocas.
// La usan la entrada (cine.js) y la portada (antes, hero3d.js).
import { CanvasTexture, DataTexture, LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, RGBAFormat, RepeatWrapping, Scene, ShaderMaterial, Texture, Vector2, Vector4, WebGLRenderer } from 'three';

export function crearRender(cv, { alfa = false, tope = 1.5, suave = alfa } = {}) {
  const r = new WebGLRenderer({ canvas: cv, alpha: alfa, antialias: suave, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, tope));
  return r;
}

/* Ruido suave y repetible (128×128): lo usan los fundidos, la aurora y las montañas */
let ruidoTex;
export function ruido() {
  if (ruidoTex) return ruidoTex;
  const n = 128, d = new Uint8Array(n * n * 4);
  for (let c = 0; c < 4; c++) {
    const acc = new Float32Array(n * n);
    [8, 16, 32, 64].forEach((f, o) => {
      const g = Float32Array.from({ length: f * f }, Math.random), s = (t) => t * t * (3 - 2 * t);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const u = (x / n) * f, v = (y / n) * f, i = Math.floor(u), j = Math.floor(v), a = s(u - i), b = s(v - j), G = (p, q) => g[(q % f) * f + (p % f)];
        acc[y * n + x] += ((G(i, j) * (1 - a) + G(i + 1, j) * a) * (1 - b) + (G(i, j + 1) * (1 - a) + G(i + 1, j + 1) * a) * b) / 2 ** (o + 1);
      }
    });
    acc.forEach((v, k) => { d[k * 4 + c] = Math.min(255, v * 272); });
  }
  ruidoTex = new DataTexture(d, n, n, RGBAFormat);
  ruidoTex.wrapS = ruidoTex.wrapT = RepeatWrapping; ruidoTex.magFilter = ruidoTex.minFilter = LinearFilter; ruidoTex.needsUpdate = true;
  return ruidoTex;
}

/* Escarcha: helechos de hielo que crecen desde los bordes, dibujados una sola vez */
function escarcha(asp) {
  const W = asp > 1 ? 1024 : Math.round(1024 * asp), H = asp > 1 ? Math.round(1024 / asp) : 1024;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.lineCap = 'round'; c.strokeStyle = '#fff';
  const rama = (x, y, a, l, g, n) => {
    const pasos = Math.max(3, Math.round(l / 7));
    for (let i = 0; i < pasos; i++) {
      const nx = x + Math.cos(a) * 7, ny = y + Math.sin(a) * 7, q = 1 - i / pasos;
      c.globalAlpha = 0.16 + q * 0.4; c.lineWidth = Math.max(0.5, g * q); c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke();
      x = nx; y = ny; a += (Math.random() - 0.5) * 0.12;
      if (n > 0 && i % 2 === 0) { const b = l * 0.36 * q * (0.6 + Math.random() * 0.6); if (b > 6) { rama(x, y, a - 1.0, b, g * 0.6, n - 1); rama(x, y, a + 1.0, b, g * 0.6, n - 1); } }
    }
  };
  const per = 2 * (W + H), m = 58;
  for (let k = 0; k < m; k++) {
    let p = (k / m) * per + Math.random() * 24, x, y, a;
    if (p < W) { x = p; y = 0; a = Math.PI / 2; } else if ((p -= W) < H) { x = W; y = p; a = Math.PI; } else if ((p -= H) < W) { x = p; y = H; a = -Math.PI / 2; } else { x = 0; y = p - W; a = 0; }
    const esquina = Math.hypot(Math.min(x, W - x) / W, Math.min(y, H - y) / H);
    rama(x, y, a + (Math.random() - 0.5) * 1.1, (90 + Math.random() * 130) * (1.5 - Math.min(1, esquina * 2)), 2.6, 2);
  }
  // un velo helado muy tenue une los helechos
  c.globalAlpha = 0.5; c.globalCompositeOperation = 'lighter'; c.filter = 'blur(9px)'; c.drawImage(cv, 0, 0);
  const t = new CanvasTexture(cv); t.minFilter = LinearFilter; t.generateMipmaps = false; return t;
}

const VERT = 'varying vec2 vP; void main(){ vP = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const FRAG = `
precision highp float; varying vec2 vP;
uniform sampler2D uA, uB, zA, zB, uRuido, uHielo, uCalor;
uniform vec4 cA, cB; // foco.xy, zoom, proporción de la imagen
uniform float tA, tB, relA, relB, uMix, uAsp, uT, uLuz, uFrio, uParte, uDestello, uVelo; uniform vec2 uRaton;
vec2 cubre(vec2 p, float s, vec4 c){ vec2 k = (s > c.w ? vec2(1., c.w / s) : vec2(s / c.w, 1.)) / c.z; vec2 f = clamp(c.xy, k * .5, 1. - k * .5); return f + (p - .5) * k; }
vec3 tono(vec3 c, float t, vec2 p){
  float g = dot(c, vec3(.3, .59, .11));
  if (t < .5) return c;
  if (t < 1.5) return mix(vec3(g), c, .3) * mix(vec3(.62, .2, .15), vec3(1.05, .86, .78), smoothstep(.1, .85, g)) * 1.02;       // simio: ceniza y rojo oscuro
  if (t < 2.5) return mix(c, c * vec3(1.12, .98, .8), .75) + vec3(.34, .2, .05) * smoothstep(.62, 1., g) * .55;                  // ángel: oro
  return vec3(g) * mix(vec3(.5, .56, .66), vec3(1.05, 1.03, .98), g) * .92;                                                       // retrato: plata
}
vec3 pinta(sampler2D im, sampler2D z, vec4 c, float t, float rel, vec2 p, float s){
  vec2 u = cubre(p, s, c); float h = rel > 0. ? texture2D(z, u).r : (1. - p.y) * .5;
  vec2 d = uRaton * (h - .45) * .034; u += d; if (rel > 0.) { h = texture2D(z, u).r; u += (uRaton * (h - .45) * .034 - d); }
  return tono(texture2D(im, clamp(u, .001, .999)).rgb, t, p);
}
void main(){
  vec2 p = vP; vec2 px = vec2(1. / 700. / max(uAsp, 1.) , 1. / 700.);
  // escarcha: refracta lo que hay detrás y brilla en el filo
  float calor = texture2D(uCalor, p).r, hi = 0.; vec2 n = vec2(0.);
  if (uFrio > .01) {
    vec2 q = abs(p - .5) * 2.; q.x = 1. - (1. - q.x) * min(1., uAsp) ; q.y = 1. - (1. - q.y) * min(1., 1. / uAsp);
    float borde = smoothstep(1.12 - uFrio * .62, 1.12, max(q.x, q.y) + (texture2D(uRuido, p * 1.7).r - .5) * .3) * (1. - calor);
    float h0 = texture2D(uHielo, p).r; hi = h0 * borde;
    n = vec2(h0 - texture2D(uHielo, p + vec2(px.x * 2., 0.)).r, h0 - texture2D(uHielo, p + vec2(0., px.y * 2.)).r) * borde;
    p += n * .05;
  }
  // un solo camino para los dos modos: si se duplica, el compilador de Direct3D revienta
  bool dos = uParte > .001; float s = dos ? uAsp / .58 : uAsp;
  vec3 a = pinta(uA, zA, cA, tA, relA, dos ? vec2(p.x, (p.y - .42) / .58) : p, s), b = pinta(uB, zB, cB, tB, relB, dos ? vec2(p.x, p.y / .58) : p, s);
  float corte = .5 + (texture2D(uRuido, vec2(p.x * .7, .3)).r - .5) * .16 + (texture2D(uRuido, vec2(p.x * 3., .7)).g - .5) * .035, d = p.y - corte; // grieta de fuego
  float vena = (exp(-abs(d) * 75.) + exp(-abs(d) * 16.) * .3) * uParte;
  float r = texture2D(uRuido, p * vec2(uAsp, 1.) * .55).r * .75 + texture2D(uRuido, p * vec2(uAsp, 1.) * 2.1).g * .25, k = uMix * 1.5 - .25; // quemado en oro
  float q = 1. - smoothstep(k - .03, k + .03, r), filo = (1. - smoothstep(0., .1, abs(r - k))) * step(.001, uMix) * step(uMix, .999);
  vec3 col = dos ? mix(d > 0. ? a : b * .8, vec3(1., .7, .32), clamp(vena, 0., 1.)) + vec3(1., .5, .15) * vena * .5 : mix(a, b, q) + vec3(1., .62, .24) * filo * filo * 1.5;
  // rayos de luz que bajan
  float ang = (p.x - .5) * uAsp / (1.35 - p.y), ray = texture2D(uRuido, vec2(ang * .8 + uT * .004, .2)).r * texture2D(uRuido, vec2(ang * 2.3 - uT * .006, .6)).g;
  col += vec3(1., .85, .6) * smoothstep(.22, .55, ray) * p.y * p.y * uDestello;
  float vi = 1. - smoothstep(.35, 1.25, length((vP - vec2(.5, .56)) * vec2(1., 1.1)) * 1.35); col *= mix(1., vi, uVelo);
  col *= uLuz;
  float filoH = clamp(length(n) * 5., 0., 1.); vec3 hielo = vec3(.72, .88, 1.);
  float brillo = .3 + .7 * max(uLuz, .35);
  col = mix(col, col * .72 + hielo * .3 * brillo, clamp(hi * 1.1, 0., .8)); col += hielo * filoH * .5 * brillo + vec3(1.) * pow(max(0., dot(normalize(vec3(n * 9., .5)), normalize(vec3(uRaton * .8 + vec2(.3, .5), .6)))), 40.) * hi * .5 * brillo;
  col += (fract(sin(dot(gl_FragCoord.xy + fract(uT) * 60., vec2(12.9898, 78.233))) * 43758.5453) - .5) * .035; // grano de película
  gl_FragColor = vec4(col, 1.);
}`;

const vacia = () => { const t = new DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, RGBAFormat); t.needsUpdate = true; return t; };

export function crearCuadro({ frio = 0.5, velo = 1 } = {}) {
  const nada = vacia(), cache = new Map();
  // el calor es una rejilla pequeña: donde pasa el dedo el hielo se derrite y luego vuelve
  const cw = 48, ch = 48, calor = new Uint8Array(cw * ch * 4), calorF = new Float32Array(cw * ch), tc = new DataTexture(calor, cw, ch, RGBAFormat);
  tc.magFilter = tc.minFilter = LinearFilter; tc.needsUpdate = true;
  const u = {
    uA: { value: nada }, uB: { value: nada }, zA: { value: nada }, zB: { value: nada }, uRuido: { value: ruido() }, uHielo: { value: nada }, uCalor: { value: tc },
    cA: { value: new Vector4(0.5, 0.5, 1, 1) }, cB: { value: new Vector4(0.5, 0.5, 1, 1) }, tA: { value: 0 }, tB: { value: 0 }, relA: { value: 0 }, relB: { value: 0 },
    uMix: { value: 0 }, uAsp: { value: 1 }, uT: { value: 0 }, uLuz: { value: 0 }, uFrio: { value: frio }, uParte: { value: 0 }, uDestello: { value: 0 }, uVelo: { value: velo }, uRaton: { value: new Vector2() },
  };
  const mat = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u, depthTest: false, depthWrite: false });
  const malla = new Mesh(new PlaneGeometry(2, 2), mat); malla.frustumCulled = false; malla.renderOrder = -10;
  const escena = new Scene(); escena.add(malla); const cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const textura = (img) => { const t = new Texture(img); t.minFilter = LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; };
  const bajar = (url) => { if (!cache.has(url)) cache.set(url, new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(textura(i)); i.onerror = mal; i.src = url; })); return cache.get(url); };
  let mezcla = null, meta = { x: 0, y: 0 }, aspHielo = 0, turno = 0, base = [1, 1];
  const poner = (l, t, z, d) => {
    u[`u${l}`].value = t; u[`z${l}`].value = z || nada; u[`rel${l}`].value = z ? 1 : 0; u[`t${l}`].value = d.tono || 0;
    const vert = u.uAsp.value < 1, f = (vert && d.focoV) || d.foco || [0.5, 0.5], zo = (vert && d.zoomV) || d.zoom || 1.06;
    u[`c${l}`].value.set(f[0], f[1], zo, t.image.width / t.image.height); base[l === 'A' ? 0 : 1] = zo;
  };
  const acabar = () => { if (!mezcla) return; const v = u.cB.value; u.uA.value = u.uB.value; u.zA.value = u.zB.value; u.relA.value = u.relB.value; u.tA.value = u.tB.value; u.cA.value.copy(v); base[0] = base[1]; u.uMix.value = 0; mezcla = null; };
  const api = {
    u, escena, cam, bajar,
    /* cambia de cuadro: { url, z, foco, focoV, zoom, tono } */
    async mostrar(d, ms = 1500) {
      const yo = ++turno, [t, z] = await Promise.all([bajar(d.url), d.z ? bajar(d.z).catch(() => null) : null]);
      if (yo !== turno) return; acabar(); u.uParte.value = 0;
      if (u.uA.value === nada || !ms) { poner('A', t, z, d); return; }
      poner('B', t, z, d); mezcla = { p: 0, ms };
    },
    async partir(a, b) { // dos cuadros a la vez, uno sobre otro
      const yo = ++turno, [t1, z1, t2, z2] = await Promise.all([bajar(a.url), bajar(a.z), bajar(b.url), bajar(b.z)]);
      if (yo !== turno) return; acabar(); poner('A', t1, z1, a); poner('B', t2, z2, b); u.uParte.value = 0.01;
    },
    mirar(x, y, toca = 1) { // 0..1 en pantalla
      meta = { x: (x - 0.5) * 2, y: (0.5 - y) * 2 };
      const cx = x * cw, cy = (1 - y) * ch, R = 5.5, as = u.uAsp.value, rx = as > 1 ? R / as : R, ry = as > 1 ? R : R * as;
      for (let j = Math.max(0, Math.floor(cy - ry)); j < Math.min(ch, cy + ry); j++) for (let i = Math.max(0, Math.floor(cx - rx)); i < Math.min(cw, cx + rx); i++) {
        const d = Math.hypot((i + 0.5 - cx) / rx, (j + 0.5 - cy) / ry); if (d < 1) calorF[j * cw + i] = Math.min(1, calorF[j * cw + i] + (1 - d) * 0.5 * toca);
      }
    },
    medir(w, h) {
      const a = w / h; u.uAsp.value = a;
      if (Math.abs(a - aspHielo) > 0.12) { aspHielo = a; if (u.uHielo.value !== nada) u.uHielo.value.dispose(); u.uHielo.value = escarcha(a); }
    },
    avanzar(dt, t, movil) {
      u.uT.value = t % 1000;
      if (movil) { meta.x = Math.sin(t * 0.5) * 0.7 + meta.x * 0.2; meta.y = Math.cos(t * 0.37) * 0.5; } // sin mouse, la cámara respira sola
      const r = u.uRaton.value, k = Math.min(1, dt * 3.2); r.x += (meta.x - r.x) * k; r.y += (meta.y - r.y) * k;
      base[0] += dt * 0.011; base[1] += dt * 0.011; u.cA.value.z = Math.min(1.7, base[0]); u.cB.value.z = Math.min(1.7, base[1]);
      if (u.uParte.value > 0) u.uParte.value = Math.min(1, u.uParte.value + dt * 0.8);
      if (mezcla) { mezcla.p += (dt * 1000) / mezcla.ms; u.uMix.value = Math.min(1, mezcla.p); if (mezcla.p >= 1) acabar(); }
      let algo = false; for (let i = 0; i < calorF.length; i++) if (calorF[i] > 0) { calorF[i] = Math.max(0, calorF[i] - dt * 0.22); calor[i * 4] = calorF[i] * 255; algo = true; }
      if (algo) tc.needsUpdate = true;
    },
    tirar() { turno++; cache.forEach((p) => p.then((t) => t.dispose()).catch(() => {})); mat.dispose(); malla.geometry.dispose(); u.uHielo.value.dispose(); tc.dispose(); },
  };
  return api;
}
