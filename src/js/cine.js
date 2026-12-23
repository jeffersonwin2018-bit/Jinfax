// CINE de la entrada: noche con aurora, pinturas vivas, nieve en 3D y la escena de las dos cápsulas
// sobre un espejo negro con lluvia de código. Se descarga aparte, mientras las mascotas saludan.
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, Group, LatheGeometry, LinearFilter, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PMREMGenerator, PerspectiveCamera, PlaneGeometry, PointLight, Points, RepeatWrapping, Scene, ShaderMaterial, SphereGeometry, Vector2, Vector3 } from 'three';
import { crearCuadro, crearRender, ruido } from './cuadro3d.js';

const E = '/assets/epica/';
const vertical = innerWidth < innerHeight;
export const CUADROS = {
  nietzsche: vertical ? { url: `${E}nietzsche.webp`, z: `${E}nietzsche-z.webp`, foco: [0.52, 0.5], zoom: 1.03, tono: 3 } : { url: `${E}nietzsche-h.webp`, z: `${E}nietzsche-h-z.webp`, foco: [0.5, 0.5], zoom: 1.03, tono: 3 },
  simio: vertical ? { url: `${E}simio-v.webp`, z: `${E}simio-v-z.webp`, foco: [0.71, 0.5], zoom: 1.02, tono: 1 } : { url: `${E}simio.webp`, z: `${E}simio-z.webp`, foco: [0.55, 0.46], zoom: 1.02, tono: 1 },
  angel: { url: `${E}angel.webp`, z: `${E}angel-z.webp`, foco: [0.45, 0.6], focoV: [0.34, 0.5], zoom: 1.03, zoomV: 1.02, tono: 2 },
};

/* ---------- Noche: estrellas, aurora, luna, cordillera y nieve con la luz de las mascotas ---------- */
const NOCHE = `
precision highp float; varying vec2 vP; uniform sampler2D uRuido; uniform float uAsp, uT, uLuz, uSuelo; uniform vec2 uRaton; uniform vec3 uFuego, uAzul; // x, fuerza, salto
float r1(float x, float f, float s){ return texture2D(uRuido, vec2(x * f, s)).r; }
void main(){
  vec2 p = vP; float x = (p.x - .5) * uAsp, y = p.y;
  vec3 c = mix(vec3(.035, .07, .14), vec3(.004, .008, .022), smoothstep(.25, 1., y));
  vec2 g = vec2(x, y) * 95. + uRaton * .4, id = floor(g); float h = fract(sin(dot(id, vec2(41.3, 289.1))) * 43758.5);
  c += vec3(.8, .9, 1.) * step(.972, h) * (1. - smoothstep(.0, .32, length(fract(g) - .5))) * (.45 + .55 * sin(uT * (1. + h * 3.) + h * 90.)) * smoothstep(.35, .7, y);
  for (int i = 0; i < 3; i++) { // cortinas de aurora
    float k = float(i), b = .62 + k * .1 + (r1(x + uT * .008, .16, .13 + k * .27) - .5) * .42 + uRaton.y * .008;
    float d = y - b, cor = smoothstep(-.015, .02, d) * exp(-max(d, 0.) * (6.5 - k)), est = .35 + .9 * texture2D(uRuido, vec2(x * 1.6 + uT * .013 * (k + 1.), .4 + k * .2)).g;
    c += mix(vec3(.08, .95, .6), vec3(.3, .32, 1.), clamp(d * 3.4 + k * .18, 0., 1.)) * cor * est * est * (.42 - k * .08);
  }
  vec2 l = vec2(x - (uAsp > 1. ? .5 : -.1), y - (uAsp > 1. ? .66 : .7)) - uRaton * .006; float dl = length(l);
  c += vec3(1., .95, .85) * ((1. - smoothstep(.049, .052, dl)) * (.82 + .2 * texture2D(uRuido, l * 4. + .3).b) + exp(-dl * 9.) * .22);
  for (int i = 0; i < 3; i++) { // tres filas de montañas con nieve en las cumbres
    float k = float(i), px = x + uRaton.x * .012 * (k + 1.) + k * 3.1;
    float m = uSuelo + .27 - k * .085 + (r1(px, .3, .2 + k * .21) - .5) * (.34 - k * .06) + (r1(px, 1.6, .55 + k * .1) - .5) * .06;
    float s = (1. - smoothstep(-.003, .003, y - m)), nv = (1. - smoothstep(.0, .09, m - y + (r1(px, 5., y * 3.) - .5) * .1));
    c = mix(c, mix(vec3(.03, .055, .1) * (1.7 - k * .42), vec3(.36, .5, .68) * (.74 - k * .15), nv * (.85 - k * .2)), s);
  }
  float gs = uSuelo + .035 + (r1(x + uRaton.x * .05, .5, .81) - .5) * .05, s = (1. - smoothstep(-.004, .004, y - gs));
  vec3 nieve = mix(vec3(.27, .38, .54), vec3(.03, .055, .11), smoothstep(0., .26, gs - y)) * (.8 + .3 * texture2D(uRuido, vec2(x * 2., y * 9.)).r);
  float vy = (y - uSuelo + .02) * 4.2; vec2 a = vec2((p.x - uFuego.x) * uAsp * 2.4, vy), b = vec2((p.x - uAzul.x) * uAsp * 2.4, vy);
  nieve += vec3(1., .42, .1) * exp(-dot(a, a) * 1.6) * uFuego.y * .34 + vec3(.12, .5, 1.) * exp(-dot(b, b) * 1.6) * uAzul.y * .34;
  nieve += step(.9965, fract(sin(dot(floor(vec2(x, y) * 260.), vec2(12.9, 78.2))) * 4375.5)) * (.5 + .5 * sin(uT * 3. + x * 60.)) * .7;
  c = mix(c, nieve, s);
  c += (fract(sin(dot(gl_FragCoord.xy + fract(uT) * 60., vec2(12.9898, 78.233))) * 43758.5453) - .5) * .03;
  gl_FragColor = vec4(c * uLuz, 1.);
}`;

export function nieve3d(n, color = '#EAF4FF') {
  const g = new BufferGeometry(), p = new Float32Array(n * 3), s = new Float32Array(n);
  for (let i = 0; i < n; i++) { p.set([Math.random(), Math.random(), Math.random()], i * 3); s[i] = Math.random(); }
  g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('s', new BufferAttribute(s, 1));
  const m = new ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, uniforms: { uT: { value: 0 }, uPx: { value: 1 }, uAsp: { value: 1 }, uK: { value: 1 }, uC: { value: new Color(color) }, uRaton: { value: new Vector2() }, uSube: { value: 0 } },
    vertexShader: `attribute float s; uniform float uT, uPx, uAsp, uSube; uniform vec2 uRaton; varying float vA;
      void main(){ float z = .25 + position.z * 1.75; float y = fract(position.y - uT * (.035 + s * .03) * z * (1. - 2. * uSube));
        float x = fract(position.x + sin(uT * .5 + s * 40.) * .018 * z + uT * .008 * z);
        gl_Position = vec4(vec2(x, y) * 2.3 - 1.15 + uRaton * .05 * z, 0., 1.); gl_PointSize = uPx * z * z * (2.2 + s * 2.8); vA = (z > 1.6 ? .28 : .38 + s * .5); }`,
    fragmentShader: 'uniform vec3 uC; uniform float uK; varying float vA; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(uC, smoothstep(.5, .08, d) * vA * uK); }',
  });
  const pts = new Points(g, m); pts.frustumCulled = false; pts.renderOrder = 20; return pts;
}

/* ---------- Lluvia de código para la escena de las cápsulas ---------- */
function atlasCodigo() {
  const S = [...'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789:.=*+-<>¦╌'].slice(0, 64), cv = document.createElement('canvas'); cv.width = cv.height = 512;
  const c = cv.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '600 50px "MS Gothic", "Hiragino Kaku Gothic ProN", "Noto Sans CJK JP", monospace';
  S.forEach((ch, i) => { c.save(); c.translate((i % 8) * 64 + 32, Math.floor(i / 8) * 64 + 34); c.scale(-1, 1); c.fillText(ch, 0, 0); c.restore(); });
  const t = new CanvasTexture(cv); t.minFilter = LinearFilter; t.generateMipmaps = false; return t;
}
const LLUVIA = `
precision highp float; varying vec2 vU; uniform sampler2D uAt; uniform float uT, uCol, uFil, uK, uSem; uniform vec3 uTinte;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uSem) * 43758.5453); }
void main(){
  vec2 g = vU * vec2(uCol, uFil), id = floor(g), f = fract(g); float a = 0., cab = 0.;
  for (int i = 0; i < 2; i++) { float k = float(i), v = .22 + h(vec2(id.x, k)) * .5, y = fract(h(vec2(id.x, k + 7.)) - uT * v * .32), d = id.y / uFil - y; d = d < 0. ? d + 1. : d;
    float largo = .25 + h(vec2(id.x, k + 3.)) * .45; a = max(a, pow(max(0., 1. - d / largo), 1.7)); cab = max(cab, step(d, 1.05 / uFil)); }
  float gl = floor(h(vec2(id.x, id.y + floor(uT * (1. + h(id) * 5.)) * 13.)) * 64.);
  float t = texture2D(uAt, (vec2(mod(gl, 8.), 7. - floor(gl / 8.)) + f) / 8.).r;
  vec3 c = mix(uTinte, vec3(.88, 1., .92), cab); gl_FragColor = vec4(c * t * (a + cab * .9) * uK, 1.);
}`;

function capsula(tinte, env) { // cápsula de gel: dos mitades que se abren, con luz por dentro
  const g = new Group(), R = 0.36, L = 0.52, pts = (r, l) => { const a = [new Vector2(r, 0)]; for (let i = 0; i <= 18; i++) { const t = (i / 18) * Math.PI / 2; a.push(new Vector2(Math.max(0.0001, Math.cos(t) * r), l + Math.sin(t) * r)); } return a; };
  const gel = (o) => new MeshPhysicalMaterial({ color: tinte.gel, roughness: 0.07, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, envMap: env, envMapIntensity: 1.5, transparent: true, opacity: o, emissive: tinte.luz, emissiveIntensity: 0.16 });
  const nucleo = new ShaderMaterial({
    uniforms: { uC: { value: new Color(tinte.luz) }, uF: { value: new Color(tinte.fondo) }, uK: { value: 1 } },
    vertexShader: 'varying vec3 vN, vV; void main(){ vec4 m = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-m.xyz); gl_Position = projectionMatrix * m; }',
    fragmentShader: 'varying vec3 vN, vV; uniform vec3 uC, uF; uniform float uK; void main(){ float f = max(0., dot(normalize(vN), normalize(vV))); vec3 c = mix(uC * 1.1, uF, pow(f, .8)); c += uC * pow(max(0., -vN.y), 2.) * .55; gl_FragColor = vec4(c * uK, 1.); }',
  });
  const mitad = (s, r) => {
    const m = new Group(), sh = new Mesh(new LatheGeometry(pts(r, L), 48), gel(0.72)), nu = new Mesh(new LatheGeometry(pts(r * 0.86, L), 32), nucleo);
    sh.renderOrder = 3; nu.renderOrder = 2; m.add(nu, sh);
    if (s < 0) m.rotation.z = Math.PI; g.add(m); return m;
  };
  const arr = mitad(1, R), aba = mitad(-1, R * 0.955);
  const aro = new Mesh(new LatheGeometry([new Vector2(R * 0.96, -0.02), new Vector2(R * 1.03, -0.012), new Vector2(R * 1.03, 0.02), new Vector2(R, 0.028)], 48), gel(0.95)); aro.renderOrder = 4; arr.add(aro);
  const luz = new Mesh(new SphereGeometry(0.17, 20, 14), new MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0 })); luz.renderOrder = 1; g.add(luz);
  return { g, arr, aba, luz, nucleo };
}

export async function crearCine(cv, { movil }) {
  const ren = crearRender(cv, { tope: movil ? 1.6 : 1.25, suave: true }); ren.autoClear = false;
  const cuadro = crearCuadro({ frio: 0.5 });
  Object.values(CUADROS).forEach((c) => { cuadro.bajar(c.url).catch(() => {}); cuadro.bajar(c.z).catch(() => {}); });
  const un = { uRuido: { value: ruido() }, uAsp: { value: 1 }, uT: { value: 0 }, uLuz: { value: 0 }, uSuelo: { value: 0.3 }, uRaton: cuadro.u.uRaton, uFuego: { value: new Vector3(0.3, 0, 0) }, uAzul: { value: new Vector3(0.7, 0, 0) } };
  const noche = new Scene(), quad = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ uniforms: un, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vP; void main(){ vP = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: NOCHE })); quad.frustumCulled = false; noche.add(quad);
  const copos = nieve3d(movil ? 170 : 320), capaNieve = new Scene(); capaNieve.add(copos); copos.material.uniforms.uRaton = cuadro.u.uRaton;

  /* ---------- escena de las cápsulas ---------- */
  const pil = new Scene(), cam = new PerspectiveCamera(34, 1, 0.1, 60); pil.background = new Color('#010302');
  const estudio = new Scene(), panel = (c, i, x, y, z, w, h) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(i), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); estudio.add(m); };
  panel('#ffffff', 9, -3, 5, 4, 1.1, 3.4); panel('#d8ffe8', 5, 5, 3, 3, 0.5, 5); panel('#0aff70', 2.2, 0, 1, -6, 12, 3); panel('#0a7a3c', 0.8, 0, -5, 0, 10, 10); panel('#ffffff', 3, -6, 0.5, 1, 0.25, 6);
  const pm = new PMREMGenerator(ren), env = pm.fromScene(estudio, 0.015).texture; pm.dispose();
  const at = atlasCodigo(), capas = [[-3.5, 15, 13, 34, 26, 0.5], [-8, 30, 20, 58, 38, 0.36], [-15, 54, 34, 96, 58, 0.22]].map(([z, w, h, col, fil, k], i) => {
    const m = new Mesh(new PlaneGeometry(w, h), new ShaderMaterial({ transparent: true, blending: AdditiveBlending, depthWrite: false, uniforms: { uAt: { value: at }, uT: { value: 0 }, uCol: { value: col }, uFil: { value: fil }, uK: { value: k }, uSem: { value: i * 3.7 }, uTinte: { value: new Color(0.05, 0.85, 0.36) } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: LLUVIA }));
    m.position.set(0, h / 2 - 1.05, z); m.userData.k = k; pil.add(m);
    const r = m.clone(); r.scale.y = -1; r.position.y = -h / 2 - 1.05; r.renderOrder = -5; r.material.side = DoubleSide; pil.add(r); return m; // reflejo en el piso
  });
  const piezas = [capsula({ gel: '#ff1a12', luz: '#ff2a18', fondo: '#6e0202' }, env), capsula({ gel: '#1457ff', luz: '#2f7bff', fondo: '#02105e' }, env)];
  const par = piezas.map((q) => q.g), espejo = par.map((p) => { const m = p.clone(); pil.add(p, m); m.traverse((o) => { o.renderOrder -= 12; }); return m; });
  const piso = new Mesh(new PlaneGeometry(60, 40), new MeshBasicMaterial({ color: '#010403', transparent: true, opacity: 0.66, depthWrite: false })); piso.rotation.x = -Math.PI / 2; piso.position.y = -1.05; piso.renderOrder = -4; pil.add(piso);
  const halo = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new CanvasTexture(c); })();
  const charco = ['#ff2a18', '#2f7bff'].map((c) => { const m = new Mesh(new PlaneGeometry(3, 3), new MeshBasicMaterial({ map: halo, color: c, transparent: true, opacity: 0.5, blending: AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = -1.04; m.renderOrder = -3; pil.add(m); return m; });
  const aura = ['#ff2a18', '#2f7bff'].map((c) => { const m = new Mesh(new PlaneGeometry(4, 4), new MeshBasicMaterial({ map: halo, color: c, transparent: true, opacity: 0.4, blending: AdditiveBlending, depthWrite: false })); m.renderOrder = -1; pil.add(m); return m; });
  const luces = ['#ff3a20', '#3a80ff'].map((c) => { const l = new PointLight(c, 6, 9); pil.add(l); return l; });
  const blanca = new PointLight('#fff', 10, 20); blanca.position.set(0, 4, 4); pil.add(blanca);

  let w = 1, h = 1, modo = 'noche', t = 0, tp = 0, mira = 0, lado = [0, 0], elegida = -1, te = 0, lento = 0, escala = 1, vel = 1, tl = 0;
  const metas = { noche: 1, cuadro: 0, rayo: 0, frio: 0.5 };
  const medir = () => {
    w = cv.clientWidth || innerWidth; h = cv.clientHeight || innerHeight; ren.setSize(w, h, false);
    un.uAsp.value = w / h; cuadro.medir(w, h); copos.material.uniforms.uPx.value = ren.getPixelRatio() * (movil ? 1.15 : 1.5);
    cam.aspect = w / h; cam.updateProjectionMatrix();
  };
  medir();
  const v3 = new Vector3();
  const api = {
    medir, perdido: () => ren.getContext().isContextLost(),
    luz: (f, a) => { un.uFuego.value.x = f; un.uAzul.value.x = a; },
    suelo: (y) => { un.uSuelo.value = y; },
    mirar: (x, y) => cuadro.mirar(x / w, y / h, 1),
    escena(n) {
      modo = n === 'pildoras' ? 'pildoras' : 'historia'; tp = 0;
      metas.noche = n === 'noche' ? 1 : 0; metas.cuadro = { negro: 0, noche: 0, cita: 0.34, simio: 0.95, angel: 1.05, ambos: 0.95, final: 0.42 }[n] ?? 0; metas.rayo = { angel: 0.95, ambos: 0.3, final: 0.6, cita: 0.12 }[n] ?? 0; metas.frio = n === 'angel' ? 0.42 : n === 'final' ? 0.75 : 0.56;
      if (n === 'cita') cuadro.mostrar(CUADROS.nietzsche, 0); if (n === 'simio') cuadro.mostrar(CUADROS.simio, 1900); if (n === 'angel') { cuadro.mostrar(CUADROS.angel, 2100); cuadro.u.uDestello.value = 3.2; }
      if (n === 'ambos') { cuadro.partir({ ...CUADROS.angel, foco: [0.4, 0.68], focoV: [0.34, 0.62], zoomV: 1.02 }, { ...CUADROS.simio, foco: vertical ? [0.68, 0.5] : [0.55, 0.66] }); cuadro.u.uDestello.value = 1.6; }
      if (n === 'final') { cuadro.mostrar(CUADROS.angel, 1600); cuadro.u.uDestello.value = 3; }
    },
    sobre: (v) => { mira = v; }, // −1 roja, 0 ninguna, 1 azul
    elegir(v) { elegida = v < 0 ? 0 : 1; te = 0; },
    puntos() { return par.map((p) => { v3.copy(p.position).project(cam); return [(v3.x * 0.5 + 0.5) * w, (0.5 - v3.y * 0.5) * h]; }); },
    pintar(dt) {
      t += dt; tp += dt;
      lento = dt > 0.034 ? lento + 1 : Math.max(0, lento - 0.5); if (lento > 18 && escala > 0.55) { lento = 0; escala *= 0.8; ren.setPixelRatio(Math.min(devicePixelRatio || 1, movil ? 1.6 : 1.25) * escala); medir(); }
      const k = Math.min(1, dt * 1.8), cu = cuadro.u;
      cuadro.avanzar(dt, t, movil);
      if (modo !== 'pildoras') {
        un.uT.value = t; un.uLuz.value += (metas.noche - un.uLuz.value) * k; const br = Math.min(1, un.uLuz.value); un.uFuego.value.y += (br - un.uFuego.value.y) * k; un.uAzul.value.y = un.uFuego.value.y;
        cu.uLuz.value += (metas.cuadro - cu.uLuz.value) * k * 1.3; cu.uDestello.value += (metas.rayo - cu.uDestello.value) * k * 0.9; cu.uFrio.value += (metas.frio - cu.uFrio.value) * k;
        const c = copos.material.uniforms; c.uT.value = t; c.uK.value += (1 - c.uK.value) * k;
        ren.clear(); if (un.uLuz.value > 0.02 && cu.uLuz.value < 0.02) ren.render(noche, cuadro.cam); else ren.render(cuadro.escena, cuadro.cam);
        ren.render(capaNieve, cuadro.cam); return;
      }
      const e = elegida >= 0; if (e) { te += dt; vel += dt * 9; }
      const llega = 1 - (1 - Math.min(1, tp / 2.6)) ** 3, vert = w < h, r = cu.uRaton.value, sep = vert ? 0.52 : 1.55, tam = vert ? 0.68 : 0.98;
      tl += dt * vel; capas.forEach((m) => { m.material.uniforms.uT.value = tl; m.material.uniforms.uK.value = m.userData.k * (e ? 1 + te : 0.35 + llega * 0.65); });
      cam.position.set(r.x * 0.45, 0.28 + r.y * 0.16 + (1 - llega) * 2.4, (vert ? 7.6 : 6.4) + (1 - llega) * 13); cam.lookAt(0, vert ? 0.02 : -0.02, 0);
      if (e) { const z = Math.min(1, te / 1.15) ** 3; cam.position.lerp(v3.set(par[elegida].position.x, par[elegida].position.y, 0.6), z); cam.lookAt(par[elegida].position.x * Math.min(1, te * 1.8), par[elegida].position.y * Math.min(1, te * 1.8), 0); }
      par.forEach((p, i) => {
        const v = i ? 1 : -1; lado[i] += ((mira === v || elegida === i ? 1 : 0) - lado[i]) * Math.min(1, dt * 6); const s = lado[i], u = piezas[i];
        p.position.set(v * sep, 0.12 + Math.sin(t * 1.2 + i * 2) * 0.06 + s * 0.16, s * 0.45); p.scale.setScalar(tam * (1 + s * 0.14) * (e && elegida !== i ? Math.max(0.001, 1 - te * 2.4) : 1));
        p.rotation.set(Math.sin(t * 0.7 + i) * 0.16 + r.y * -0.2, t * (0.35 + s * 1.2) + (e ? te * 7 : 0), v * -0.62 + Math.sin(t * 0.9 + i) * 0.09);
        if (elegida === i) { const a = Math.max(0, te - 0.3); u.arr.position.y = a * 0.9; u.aba.position.y = -a * 0.9; u.luz.material.opacity = Math.min(1, a * 4); u.luz.scale.setScalar(1 + a * a * 26); }
        u.nucleo.uniforms.uK.value = 0.9 + s * 0.55 + Math.sin(t * 2.2 + i) * 0.07;
        const m = espejo[i]; m.position.set(p.position.x, -2.1 - p.position.y, p.position.z); m.rotation.copy(p.rotation); m.rotation.x *= -1; m.rotation.z *= -1; m.scale.copy(p.scale);
        charco[i].position.x = p.position.x; charco[i].position.z = p.position.z; charco[i].material.opacity = (0.34 + s * 0.4) * llega; aura[i].position.set(p.position.x, p.position.y, -0.7); aura[i].material.opacity = (0.2 + s * 0.34) * llega; luces[i].position.set(p.position.x * 0.6, 0.9, 1.6); luces[i].intensity = 4 + s * 9;
      });
      ren.clear(); ren.render(pil, cam); const c = copos.material.uniforms; c.uT.value = t; c.uK.value = 0.35; ren.render(capaNieve, cuadro.cam);
    },
    tirar() { cuadro.tirar(); [pil, noche, capaNieve].forEach((s) => s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); })); env.dispose(); at.dispose(); ren.dispose(); ren.forceContextLoss(); },
  };
  return api;
}
