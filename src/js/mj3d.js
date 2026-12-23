// Homenaje a Michael Jackson en 3D, modelado por código:
//  · crearEscenario: el sombrero y el guante de cristales bajo un foco, sobre un piso negro que refleja.
//  · crearVitrina: sus trece gramófonos dorados, que se encienden uno a uno.
import { AdditiveBlending, BoxGeometry, BufferGeometry, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, Color, CylinderGeometry, DirectionalLight, DoubleSide, Float32BufferAttribute, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PMREMGenerator, PerspectiveCamera, PlaneGeometry, Points, PointsMaterial, Quaternion, Scene, SRGBColorSpace, SphereGeometry, SpotLight, TubeGeometry, Vector2, Vector3 } from 'three';
import { crearRender } from './cuadro3d.js';

const lienzo = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t; };
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/* Estudio de luces para los reflejos */
function estudio(ren, paneles, fondo) {
  const s = new Scene(); s.background = new Color(fondo);
  paneles.forEach(([c, i, x, y, z, w, h]) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(i), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); });
  const p = new PMREMGenerator(ren), t = p.fromScene(s, 0.01).texture; p.dispose(); return t;
}
/* Superficie paramétrica: f(i, j) devuelve [x, y, z] */
function malla(f, nu, nv) {
  const p = [], uv = [], ix = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...f(i / nu, j / nv)); uv.push(i / nu, j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; ix.push(a, c, b, b, c, d); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  const n = g.attributes.normal; // cose la costura
  for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, v = new Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
  return g;
}

/* ---------- El sombrero: copa con pliegue, pellizcos y ala caída al frente (el frente mira a +x) ---------- */
function sombrero() {
  const g = new Group(), H = 1.02, V = Math.PI * 2;
  const forma = (x, y, z) => { const alto = sm(0.3, H, y), fr = sm(-0.1, 1.05, x); return [x * (1 - 0.05 * alto), y - 0.2 * fr * sm(0.55, H, y), z * (1 - 0.44 * alto * fr) * (1 - 0.06 * alto)]; };
  const copa = malla((u, v) => {
    const a = u * V, w = v < 0.62 ? v / 0.62 : 1, t = v < 0.62 ? 0 : (v - 0.62) / 0.38, hombro = Math.sin(Math.min(1, t * 4) * Math.PI / 2) * 0.07;
    const r = (1 - 0.13 * w ** 1.5) * (1 - t), x = Math.cos(a) * r * 1.13, z = Math.sin(a) * r * 0.93;
    const hueco = 0.3 * Math.exp(-((z / 0.21) ** 2)) * sm(0.1, 0.55, t) * sm(-1.05, -0.55, x);
    return forma(x, w * (H - 0.07) + hombro - hueco, z);
  }, 96, 60);
  const ala = (dy) => malla((u, v) => {
    const a = u * V, r = 1 + v * 0.66, c = Math.cos(a), s = Math.sin(a), lado = s * s;
    return [c * r * 1.13, 0.02 + dy + (0.3 * lado * v ** 2.1 - 0.2 * Math.max(0, c) ** 1.4 * v ** 1.2 + 0.2 * Math.max(0, -c) ** 1.5 * v ** 2), s * r * 0.96 * (1 - 0.07 * v * lado)];
  }, 120, 22);
  const fieltro = new MeshPhysicalMaterial({ color: '#060607', roughness: 0.78, metalness: 0, sheen: 0.55, sheenRoughness: 0.36, sheenColor: new Color('#4a5270'), envMapIntensity: 0.7, side: DoubleSide });
  const raso = new MeshPhysicalMaterial({ color: '#050506', roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.25, side: DoubleSide });
  g.add(new Mesh(copa, fieltro), new Mesh(ala(0), fieltro), new Mesh(ala(-0.035), fieltro));
  g.add(new Mesh(malla((u, v) => { const a = u * V, y = 0.03 + v * 0.27, r = 1.018 - 0.13 * (y / 0.95) ** 1.5; return forma(Math.cos(a) * r * 1.13, y, Math.sin(a) * r * 0.93); }, 96, 6), raso));
  const borde = new CatmullRomCurve3(Array.from({ length: 80 }, (_, i) => { const a = (i / 80) * V, c = Math.cos(a), s = Math.sin(a), l = s * s; return new Vector3(c * 1.66 * 1.13, 0.003 + 0.3 * l - 0.2 * Math.max(0, c) ** 1.4 + 0.2 * Math.max(0, -c) ** 1.5, s * 1.66 * 0.96 * (1 - 0.07 * l)); }), true);
  g.add(new Mesh(new TubeGeometry(borde, 200, 0.024, 8, true), raso));
  const lazo = new Mesh(new BoxGeometry(0.42, 0.2, 0.045), raso); lazo.position.set(-0.05, 0.17, 0.97); g.add(lazo);
  const nudo = new Mesh(new BoxGeometry(0.09, 0.24, 0.07), raso); nudo.position.set(-0.05, 0.17, 0.985); g.add(nudo);
  return g;
}

/* ---------- El guante: mano hecha de cápsulas fundidas y cubierta de cristales ---------- */
function guante(cuantos) {
  const V = (x, y, z = 0) => new Vector3(x, y, z), huesos = [ // a, b, radio en a, radio en b
    [V(-0.2, -0.1), V(-0.27, 0.5), 0.2, 0.19], [V(0, -0.12), V(0, 0.54), 0.23, 0.2], [V(0.2, -0.1), V(0.24, 0.46), 0.2, 0.17], [V(0, -0.95), V(0, -0.1), 0.235, 0.26],
    [V(-0.29, 0.55), V(-0.37, 1.02, 0.03), 0.128, 0.118], [V(-0.37, 1.02, 0.03), V(-0.41, 1.36, 0.09), 0.118, 0.1],
    [V(-0.09, 0.6), V(-0.11, 1.14, 0.02), 0.132, 0.12], [V(-0.11, 1.14, 0.02), V(-0.12, 1.53, 0.08), 0.12, 0.1],
    [V(0.11, 0.57), V(0.16, 1.07, 0.03), 0.126, 0.116], [V(0.16, 1.07, 0.03), V(0.19, 1.42, 0.1), 0.116, 0.098],
    [V(0.28, 0.46), V(0.39, 0.86, 0.04), 0.112, 0.1], [V(0.39, 0.86, 0.04), V(0.46, 1.12, 0.1), 0.1, 0.086],
    [V(-0.2, 0), V(-0.55, 0.36, 0.12), 0.16, 0.13], [V(-0.55, 0.36, 0.12), V(-0.73, 0.68, 0.16), 0.13, 0.105]];
  const ab = new Vector3(), ap = new Vector3();
  const dCap = (p, [a, b, ra, rb]) => { ab.subVectors(b, a); ap.subVectors(p, a); const t = Math.max(0, Math.min(1, ap.dot(ab) / ab.lengthSq())); return ap.addScaledVector(ab, -t).length() - (ra + (rb - ra) * t); };
  const plano = (p) => { p.z *= 1.32; return p; }, q = new Vector3();
  const campo = (p) => { q.copy(p); plano(q); let s = 0; for (const h of huesos) s += Math.exp(-dCap(q, h) * 26); return -Math.log(s) / 26; };
  const normal = (p, o) => { const e = 0.004, k = (x, y, z) => campo(new Vector3(p.x + x, p.y + y, p.z + z)); return o.set(k(e, 0, 0) - k(-e, 0, 0), k(0, e, 0) - k(0, -e, 0), k(0, 0, e) - k(0, 0, -e)).normalize(); };
  const g = new Group(), tela = new MeshStandardMaterial({ color: '#e9eef8', roughness: 0.75, metalness: 0 }), arriba = new Vector3(0, 1, 0);
  huesos.forEach(([a, b, ra, rb]) => { const l = a.distanceTo(b), m = new Mesh(new CapsuleGeometry((ra + rb) / 2 - 0.012, l, 6, 18), tela); m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2 / 1.32); m.quaternion.setFromUnitVectors(arriba, new Vector3().subVectors(b, a).normalize()); m.scale.z = 1 / 1.32; g.add(m); });
  /* cristales repartidos sin encimarse */
  const paso = 0.034, celdas = new Map(), pts = [], n = new Vector3(), cl = (p) => `${Math.floor(p.x / paso)},${Math.floor(p.y / paso)},${Math.floor(p.z / paso)}`;
  for (let k = 0; k < cuantos * 9 && pts.length < cuantos; k++) {
    const h = huesos[(Math.random() * huesos.length) | 0], p = new Vector3().lerpVectors(h[0], h[1], Math.random()), d = new Vector3().randomDirection(); p.addScaledVector(d, h[2] + 0.02); p.z /= 1.32;
    for (let i = 0; i < 3; i++) { normal(p, n); p.addScaledVector(n, -campo(p) * 0.9); }
    if (Math.abs(campo(p)) > 0.01 || p.y < -0.98) continue;
    const c = [Math.floor(p.x / paso), Math.floor(p.y / paso), Math.floor(p.z / paso)]; let libre = true;
    for (let x = -1; x < 2 && libre; x++) for (let y = -1; y < 2 && libre; y++) for (let z = -1; z < 2; z++) if (celdas.get(`${c[0] + x},${c[1] + y},${c[2] + z}`)?.some((o) => o.distanceToSquared(p) < 0.00075)) { libre = false; break; }
    if (!libre) continue; const id = cl(p); if (!celdas.has(id)) celdas.set(id, []); celdas.get(id).push(p); pts.push([p, normal(p, n).clone()]);
  }
  const joya = new CylinderGeometry(0.0075, 0.0165, 0.0125, 6), cristal = new MeshStandardMaterial({ color: '#ffffff', metalness: 0.42, roughness: 0.1, flatShading: true, envMapIntensity: 2.1 });
  const im = new InstancedMesh(joya, cristal, pts.length), M = new Matrix4(), Q = new Quaternion(), uno = new Vector3(1, 1, 1);
  pts.forEach(([p, nn], i) => { nn.x += (Math.random() - 0.5) * 0.5; nn.y += (Math.random() - 0.5) * 0.5; nn.normalize(); Q.setFromUnitVectors(arriba, nn); im.setMatrixAt(i, M.compose(p, Q, uno)); }); g.add(im);
  const puno = new Mesh(new CylinderGeometry(0.262, 0.275, 0.09, 40), cristal); puno.position.y = -0.98; puno.scale.z = 0.78; g.add(puno);
  return g;
}

const haz = () => lienzo(256, 512, (c, w, h) => {
  const im = c.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const t = y / h, an = 0.025 + t * 0.27, d = Math.abs(x / w - 0.5) / an, v = Math.exp(-(d ** 2.6) * 2.4) * (0.9 - 0.62 * t) * sm(0, 0.04, t) * (1 - sm(0.7, 0.96, t)), i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = v * 255; }
  c.putImageData(im, 0, 0);
});
const charco = () => lienzo(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,.55)'); g.addColorStop(0.6, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });

function base(cv, movil) {
  const ren = crearRender(cv, { alfa: true, tope: movil ? 1.75 : 1.6 }); ren.toneMapping = 4; ren.toneMappingExposure = 1.1;
  const sc = new Scene(), cam = new PerspectiveCamera(30, 1, 0.1, 80);
  const tirar = (ro) => () => { ro.disconnect(); sc.traverse((x) => { x.geometry?.dispose(); if (x.material) { x.material.map?.dispose(); x.material.dispose(); } }); sc.environment?.dispose(); ren.dispose(); ren.forceContextLoss(); };
  return { ren, sc, cam, tirar, perdido: () => ren.getContext().isContextLost() };
}

export function crearEscenario(cv, { movil }) {
  const { ren, sc, cam, tirar, perdido } = base(cv, movil);
  sc.environment = estudio(ren, [['#fff', 12, 0, 7, 1, 3, 3], ['#cfe0ff', 6, -6, 2, -3, 0.8, 6], ['#ffd9a0', 6, 6, 2, -2, 0.8, 6], ['#fff', 5, -3, 4, 5, 0.5, 2.5], ['#fff', 7, 3.4, 1, 5, 0.3, 1.6], ['#ffe6bd', 4, 1, -3, 6, 2, 0.3]], '#050507');
  const todo = new Group(), som = sombrero(), gua = guante(movil ? 3000 : 4600); sc.add(todo);
  const actor = new Group(); actor.add(som, gua); todo.add(actor);
  som.position.set(-0.5, 0.2, 0.55); som.rotation.set(0.03, -0.72, 0.02); gua.position.set(1.28, 1.42, -0.95); gua.rotation.set(-0.06, -0.3, -0.13); gua.scale.setScalar(1.36);
  /* reflejo en el piso: la misma escena, boca abajo, vista a través del charol negro */
  const espejo = actor.clone(true); espejo.scale.y = -1; todo.add(espejo);
  const piso = new Mesh(new PlaneGeometry(40, 40), new MeshBasicMaterial({ color: '#030304', transparent: true, opacity: 0.84 })); piso.rotation.x = -Math.PI / 2; piso.renderOrder = 1; todo.add(piso);
  const luzPiso = new Mesh(new PlaneGeometry(9, 9), new MeshBasicMaterial({ map: charco(), color: '#6e6250', transparent: true, blending: AdditiveBlending, depthWrite: false })); luzPiso.rotation.x = -Math.PI / 2; luzPiso.position.y = 0.004; luzPiso.renderOrder = 2; todo.add(luzPiso);
  const tH = haz(), hazM = (c, o) => new MeshBasicMaterial({ map: tH, color: c, transparent: true, opacity: o, blending: AdditiveBlending, depthWrite: false, side: DoubleSide });
  const focos = [[0.2, -1.4, 10, 0.46, '#ffe9c2'], [-5, -3.4, 7, 0.24, '#a9c4ff'], [5.2, -3.6, 7, 0.24, '#ffcf8a']].map(([x, z, w, o, c], i) => { const g = new Group(), m = new Mesh(new PlaneGeometry(w, 11), hazM(c, o)); m.position.y = -5.5; g.position.set(x, 10.6, z); g.add(m); todo.add(g); return { g, i }; });
  const foco = new SpotLight('#fff1d6', 420, 30, 0.42, 0.7, 2); foco.position.set(0.6, 10, 3); foco.target.position.set(0, 0.4, 0); todo.add(foco, foco.target);
  const cI = new DirectionalLight('#9db9ff', 3.2); cI.position.set(-6, 3, -5); const cD = new DirectionalLight('#ffc878', 3.4); cD.position.set(6, 2.5, -5); todo.add(cI, cD);
  /* polvo en la luz */
  const N = movil ? 160 : 280, pp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pp[i * 3] = (Math.random() - 0.5) * 9; pp[i * 3 + 1] = Math.random() * 7; pp[i * 3 + 2] = (Math.random() - 0.5) * 6; }
  const pg = new BufferGeometry(); pg.setAttribute('position', new Float32BufferAttribute(pp, 3)); const polvo = new Points(pg, new PointsMaterial({ size: 0.035, map: charco(), color: '#ffe3ae', transparent: true, opacity: 0.6, blending: AdditiveBlending, depthWrite: false })); todo.add(polvo);

  const e = { mx: 0, my: 0, rx: 0, ry: 0, ritmo: 0, meta: 0 };
  const medir = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; ren.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 34 : 28; const v = w < 900 || w < h; todo.position.x = v ? 0 : 2.35; cam.position.set(0, 2.1, v ? 12.6 : 12.2); const q = v ? (h < 740 ? 0.52 : 0.8) : 1; cam.lookAt(0, v ? (h < 740 ? 1.35 : 1.7) : 2.2, 0); actor.scale.setScalar(q); espejo.scale.set(q, -q, q); actor.position.x = espejo.position.x = v ? -0.1 : 0; cam.updateProjectionMatrix(); };
  medir(); const ro = new ResizeObserver(medir); ro.observe(cv);
  return {
    perdido, mirar: (x, y) => { e.mx = x; e.my = y; }, sonar: (si) => { e.meta = si ? 1 : 0; }, tirar: tirar(ro),
    pintar(dt, t, giro = 0) {
      const k = Math.min(1, dt * 3); e.rx += (e.my - e.rx) * k; e.ry += (e.mx - e.ry) * k; e.ritmo += (e.meta - e.ritmo) * k;
      const pulso = e.ritmo * Math.max(0, Math.sin(t * 5.4)) ** 6;
      todo.rotation.y = e.ry * 0.22 + giro * 0.5 + Math.sin(t * 0.25) * 0.09; cam.position.y = 2.1 + e.rx * 0.35;
      actor.children[0].rotation.z = espejo.children[0].rotation.z = 0.02 + pulso * 0.05; actor.children[1].rotation.y = espejo.children[1].rotation.y = -0.3 + Math.sin(t * 0.6) * 0.22; actor.children[1].rotation.z = espejo.children[1].rotation.z = -0.13 + e.ritmo * Math.sin(t * 2.7) * 0.05;
      focos.forEach(({ g, i }) => { g.rotation.z = i ? (i === 1 ? 0.34 : -0.34) + Math.sin(t * (0.35 + e.ritmo * 0.9) + i * 2) * 0.16 : 0; });
      foco.intensity = 300 + pulso * 160; for (let i = 0; i < N; i++) { pp[i * 3 + 1] -= dt * 0.05; if (pp[i * 3 + 1] < 0) pp[i * 3 + 1] = 7; } pg.attributes.position.array.set(pp); pg.attributes.position.needsUpdate = true; polvo.rotation.y = t * 0.02;
      ren.render(sc, cam);
    },
  };
}

/* ---------- Trece gramófonos ---------- */
export function crearVitrina(cv, { movil }) {
  const { ren, sc, cam, tirar, perdido } = base(cv, movil);
  sc.environment = estudio(ren, [['#fff', 9, 0, 6, 3, 8, 1.2], ['#fff', 5, -6, 1, 3, 0.7, 6], ['#ffd08a', 5, 6, 1, 3, 0.7, 6], ['#fff', 3, 0, 1.5, 7, 5, 0.25], ['#7a4a1a', 1.4, 0, -5, 2, 12, 3]], '#0b0806');
  const oro = new MeshStandardMaterial({ color: '#f0b552', metalness: 1, roughness: 0.16, side: DoubleSide }), oroM = new MeshStandardMaterial({ color: '#c88a35', metalness: 1, roughness: 0.34, side: DoubleSide }), negro = new MeshPhysicalMaterial({ color: '#070608', roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12 });
  const bocina = malla((u, v) => { const a = u * Math.PI * 2, r = 0.055 + 0.5 * v ** 2.7, on = 1 + 0.055 * Math.cos(a * 9) * sm(0.25, 1, v); return [Math.cos(a) * r * on, v * 0.78, Math.sin(a) * r * on]; }, 108, 34);
  const labio = new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 108 }, (_, i) => { const a = (i / 108) * Math.PI * 2, r = 0.555 * (1 + 0.055 * Math.cos(a * 9)); return new Vector3(Math.cos(a) * r, 0.78, Math.sin(a) * r); }), true), 216, 0.013, 6, true);
  const cuello = new TubeGeometry(new CatmullRomCurve3([[0.3, 0.6, 0], [0.32, 0.8, 0], [0.22, 0.98, 0], [0.02, 1.02, 0], [-0.08, 1.12, 0.03]].map((p) => new Vector3(...p))), 40, 0.052, 16);
  const peana = new LatheGeometry([[0, 0], [0.52, 0], [0.52, 0.07], [0.47, 0.1], [0.47, 0.25], [0.5, 0.28], [0, 0.28]].map((p) => new Vector2(...p)), 56), plato = new CylinderGeometry(0.33, 0.33, 0.035, 48), caja = new BoxGeometry(0.72, 0.24, 0.6), filo = new BoxGeometry(0.78, 0.035, 0.66), chapa = new CylinderGeometry(0.474, 0.474, 0.09, 40, 1, true, -0.55, 1.1), bola = new SphereGeometry(0.07, 20, 14);
  const trofeo = () => {
    const g = new Group(), pon = (ge, m, x, y, z) => { const o = new Mesh(ge, m); o.position.set(x, y, z); g.add(o); return o; };
    pon(peana, negro, 0, 0, 0); pon(chapa, oro, 0, 0.175, 0); pon(filo, oro, 0, 0.3, 0); pon(caja, oroM, 0, 0.43, 0); pon(filo, oro, 0, 0.56, 0); pon(plato, oro, -0.04, 0.6, 0.02); pon(bola, oro, 0.3, 0.62, 0); pon(cuello, oro, 0, 0, 0);
    const b = new Group(); b.add(new Mesh(bocina, oro), new Mesh(labio, oro)); b.position.set(-0.05, 1.1, 0.02); b.rotation.set(0.98, 0, 0.3); g.add(b); return g;
  };
  const piezas = Array.from({ length: 13 }, trofeo), suelo = new Group(); sc.add(suelo); piezas.forEach((p) => suelo.add(p));
  const tablas = [0, 1, 2].map(() => { const m = new Mesh(new BoxGeometry(1, 0.08, 1.5), negro); suelo.add(m); return m; });
  const luz = new DirectionalLight('#fff0d0', 2.4); luz.position.set(1, 5, 5); sc.add(luz); const tH = haz(), rayos = [0, 1, 2, 3].map((i) => { const m = new Mesh(new PlaneGeometry(4.2, 9), new MeshBasicMaterial({ map: tH, color: '#ffd38a', transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false })); sc.add(m); return m; });
  let pos = [], filas = [], t0 = -1, mx = 0, rx = 0;
  const medir = () => {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; ren.setSize(w, h, false); cam.aspect = w / h; const v = w < 700; filas = v ? [4, 4, 5] : [8, 5]; pos = []; let i = 0; const paso = v ? 1.24 : 1.32, alto = v ? 1.72 : 1.62; // las ocho de 1984, delante
    tablas.forEach((m) => { m.visible = false; });
    filas.forEach((n, f) => { const m = tablas[f]; m.visible = true; m.scale.x = (v ? 5 : 8) * paso + 0.5; m.position.set(0, f * alto - 0.04, -f * 1.15); for (let k = 0; k < n; k++) pos[i++] = [(k - (n - 1) / 2) * paso, f * alto, -f * 1.15]; });
    const H = filas.length * alto + 0.5, W = (v ? 5 : 8) * paso + 0.7; cam.fov = 24; const tg = Math.tan(12 * Math.PI / 180), z = Math.max(H / 2 / tg, W / 2 / tg / cam.aspect) + 1.1; cam.position.set(0, H / 2 + 0.5, z); cam.lookAt(0, H / 2 - 0.18, 0); cam.updateProjectionMatrix(); cam.userData = { y: H / 2 - 0.18 };
    rayos.forEach((m, k) => m.position.set((k - 1.5) * (W / 4), H - 1.6, -3.4));
  };
  medir(); const ro = new ResizeObserver(medir); ro.observe(cv);
  return {
    perdido, tirar: tirar(ro), mirar: (x) => { mx = x; }, encender: () => { if (t0 < 0) t0 = 0; },
    pintar(dt, t) {
      if (t0 >= 0) t0 += dt; rx += (mx - rx) * Math.min(1, dt * 3);
      piezas.forEach((p, i) => { const q = t0 < 0 ? 0 : sm(0, 0.8, t0 - i * 0.13), [x, y, z] = pos[i]; p.visible = q > 0; p.position.set(x, y + (1 - q) * 0.5, z); p.scale.setScalar(0.6 + q * 0.4); p.rotation.y = (1 - q) * -2.4 + Math.sin(t * 0.5 + i * 0.55) * 0.24 + rx * 0.3; });
      rayos.forEach((m, k) => { m.material.opacity = (t0 < 0 ? 0 : Math.min(1, t0 / 2)) * 0.13; m.rotation.z = Math.sin(t * 0.3 + k * 1.4) * 0.12; });
      cam.position.x = rx * 0.9; cam.lookAt(0, cam.userData.y, 0); ren.render(sc, cam);
    },
  };
}
