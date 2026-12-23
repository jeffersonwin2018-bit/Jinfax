// Homenaje a Michael Jackson en 3D, modelado por código:
//  · crearVitrina: sus trece gramófonos dorados, que se encienden uno a uno.
import { AdditiveBlending, BoxGeometry, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, CylinderGeometry, DirectionalLight, DoubleSide, Float32BufferAttribute, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PMREMGenerator, PerspectiveCamera, PlaneGeometry, Scene, SRGBColorSpace, SphereGeometry, TubeGeometry, Vector2, Vector3 } from 'three';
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

/* ---------- El guante: mano hecha de cápsulas fundidas y cubierta de cristales ---------- */

const haz = () => lienzo(256, 512, (c, w, h) => {
  const im = c.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const t = y / h, an = 0.025 + t * 0.27, d = Math.abs(x / w - 0.5) / an, v = Math.exp(-(d ** 2.6) * 2.4) * (0.9 - 0.62 * t) * sm(0, 0.04, t) * (1 - sm(0.7, 0.96, t)), i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = v * 255; }
  c.putImageData(im, 0, 0);
});

function base(cv, movil) {
  const ren = crearRender(cv, { alfa: true, tope: movil ? 1.75 : 1.6 }); ren.toneMapping = 4; ren.toneMappingExposure = 1.1;
  const sc = new Scene(), cam = new PerspectiveCamera(30, 1, 0.1, 80);
  const tirar = (ro) => () => { ro.disconnect(); sc.traverse((x) => { x.geometry?.dispose(); if (x.material) { x.material.map?.dispose(); x.material.dispose(); } }); sc.environment?.dispose(); ren.dispose(); ren.forceContextLoss(); };
  return { ren, sc, cam, tirar, perdido: () => ren.getContext().isContextLost() };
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
