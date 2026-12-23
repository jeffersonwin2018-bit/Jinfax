// El revólver en 3D: acero pavonado, tambor niquelado, cachas de nogal, incrustaciones de oro y hielo colgando.
// Está modelado por código. revolver.js manda (qué red, abrir, disparar) y aquí solo se representa.
import { AdditiveBlending, BoxGeometry, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, CircleGeometry, Color, ConeGeometry, CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, Group, LatheGeometry, MathUtils, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PMREMGenerator, Path, PerspectiveCamera, PlaneGeometry, PointLight, Scene, Shape, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, TubeGeometry, Vector2, Vector3 } from 'three';
import { crearRender } from './cuadro3d.js';

const lienzo = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
const poli = (pts) => { const s = new Shape(); s.moveTo(...pts[0]); pts.slice(1).forEach((p) => (p.length === 2 ? s.lineTo(...p) : p.length === 4 ? s.quadraticCurveTo(...p) : s.bezierCurveTo(...p))); s.closePath(); return s; };
const extruir = (s, d, b = 0.03, seg = 4) => { const g = new ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: seg, curveSegments: 28 }); g.translate(0, 0, -(d - 2 * b) / 2); return g; };

function nogal() {
  return lienzo(256, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#8a4a26'); g.addColorStop(0.5, '#5b2a14'); g.addColorStop(1, '#3a180b'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { c.strokeStyle = i % 3 ? 'rgba(28,9,3,.34)' : 'rgba(214,138,82,.2)'; c.lineWidth = 0.6 + Math.random() * 2.4; c.beginPath(); const x = (i / 90) * w * 1.5 - 60, f = Math.random() * 6; for (let y = 0; y <= h; y += 16) c.lineTo(x + Math.sin(y / 74 + f) * 13 + Math.sin(y / 190 + i / 14) * 26, y); c.stroke(); }
  });
}
const rolos = () => lienzo(512, 512, (c) => { // roleos de grabador
  c.fillStyle = '#000'; c.fillRect(0, 0, 512, 512); c.strokeStyle = '#fff'; c.lineCap = 'round';
  const espiral = (x, y, r, a, s, n) => { c.lineWidth = Math.max(3, r / 9); c.beginPath(); for (let t = 0; t < 9.4; t += 0.12) { const q = r * (1 - t / 10.4); c.lineTo(x + Math.cos(a + t * s) * q, y + Math.sin(a + t * s) * q); } c.stroke(); if (n) for (let k = 0; k < 3; k++) { const b = a - s * (0.5 + k * 0.7); espiral(x + Math.cos(b) * r * 1.42, y + Math.sin(b) * r * 1.42, r * 0.5, b + Math.PI, -s, n - 1); } };
  espiral(270, 215, 92, 1.2, 1, 2); espiral(190, 395, 60, -0.6, -1, 1);
});
const brillo = () => lienzo(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(0.25, 'rgba(255,220,160,.8)'); g.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const llama = () => lienzo(256, 256, (c) => { c.translate(128, 128); for (let i = 0; i < 13; i++) { const a = (i / 13) * 6.28, r = i % 2 ? 122 : 70, g = c.createLinearGradient(0, 0, Math.cos(a) * r, Math.sin(a) * r); g.addColorStop(0, 'rgba(255,250,225,1)'); g.addColorStop(0.5, 'rgba(255,165,60,.75)'); g.addColorStop(1, 'rgba(255,80,20,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(Math.cos(a - 0.22) * 20, Math.sin(a - 0.22) * 20); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.lineTo(Math.cos(a + 0.22) * 20, Math.sin(a + 0.22) * 20); c.fill(); } });
const humoTex = () => lienzo(128, 128, (c) => { for (let i = 0; i < 26; i++) { const x = 64 + (Math.random() - 0.5) * 56, y = 64 + (Math.random() - 0.5) * 56, r = 14 + Math.random() * 20, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(225,235,245,.16)'); g.addColorStop(1, 'rgba(225,235,245,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); } });

/* culata del cartucho con el icono de la red */
function culata(id, rgb) {
  const cv = lienzo(256, 256, (c) => {
    const g = c.createRadialGradient(100, 90, 10, 128, 128, 128); g.addColorStop(0, '#ffe9b8'); g.addColorStop(0.55, '#d59a45'); g.addColorStop(1, '#8a5a20'); c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    c.strokeStyle = 'rgba(70,36,8,.7)'; c.lineWidth = 5; c.beginPath(); c.arc(128, 128, 111, 0, 7); c.stroke(); c.fillStyle = '#0b0d12'; c.beginPath(); c.arc(128, 128, 88, 0, 7); c.fill(); c.strokeStyle = `rgb(${rgb})`; c.lineWidth = 6; c.stroke();
  });
  const t = new CanvasTexture(cv); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  const s = document.querySelector(id); if (s) {
    const at = [...s.attributes].filter((a) => a.name !== 'id').map((a) => `${a.name}="${a.value}"`).join(' '), im = new Image();
    im.onload = () => { cv.getContext('2d').drawImage(im, 78, 78, 100, 100); t.needsUpdate = true; };
    im.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" ${at} width="200" height="200" fill="currentColor" style="color:rgb(${rgb})">${s.innerHTML}</svg>`)}`;
  }
  return t;
}

/* acero cepillado: vetas finas que rompen el reflejo */
const cepillo = (h) => { const t = new CanvasTexture(lienzo(256, 256, (c) => { c.fillStyle = '#8c8c8c'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { const v = 90 + Math.random() * 130; c.fillStyle = `rgba(${v},${v},${v},.3)`; const l = 12 + Math.random() * 90; if (h) c.fillRect(Math.random() * 256, Math.random() * 256, l, 0.8); else c.fillRect(Math.random() * 256, Math.random() * 256, 0.8, l); } })); t.wrapS = t.wrapT = 1000; t.repeat.set(1.6, 1.6); return t; };
/* la bala misteriosa de la ruleta */
const incognita = () => { const t = new CanvasTexture(lienzo(256, 256, (c) => { const g = c.createRadialGradient(100, 90, 10, 128, 128, 128); g.addColorStop(0, '#ffe9b8'); g.addColorStop(0.55, '#d59a45'); g.addColorStop(1, '#8a5a20'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); c.fillStyle = '#0b0d12'; c.beginPath(); c.arc(128, 128, 90, 0, 7); c.fill(); c.fillStyle = '#ffd98a'; c.font = '700 138px "Space Grotesk", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 128, 137); })); t.colorSpace = SRGBColorSpace; return t; };

export function crearRevolver(cv, { datos, movil, fiesta, alCaer }) {
  const ren = crearRender(cv, { alfa: true, tope: movil ? 2 : 1.75 }); ren.toneMapping = 4; ren.toneMappingExposure = 1.12;
  const sc = new Scene(), cam = new PerspectiveCamera(28, 1.447, 0.1, 60); cam.position.set(0, 0.25, 9.6); cam.lookAt(0, 0, 0);
  /* estudio de fotos para los reflejos */
  const est = new Scene(), panel = (c, i, x, y, z, w, h) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(i), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); est.add(m); };
  est.background = new Color('#0a0f18'); panel('#fff', 9, 0, 6, 2.5, 9, 1.5); panel('#bfe0ff', 5, -6, 1.5, 3, 1.1, 6); panel('#ffb070', 5, 6, 0, 3, 0.9, 5); panel('#4a8fd8', 1.6, 0, -5, 3, 12, 2.4); panel('#fff', 3.4, 1.5, 1.2, 7, 3.4, 0.28); panel('#8fc4ff', 2, 0, 2, -6, 12, 2); panel('#c9dcf2', 0.62, 0, 0.6, 9, 13, 7); panel('#fff', 2.6, -4.5, 3.2, 6, 2.2, 2.2);
  const pm = new PMREMGenerator(ren); sc.environment = pm.fromScene(est, 0.012).texture; pm.dispose();

  const M = (c, r, m = 1, o = {}) => new MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
  const pavon = M('#74849a', 0.42, 1, { roughnessMap: cepillo(true) }), oscuro = M('#46515f', 0.34), niquel = M('#cbd4de', 0.3, 1, { roughnessMap: cepillo(false) }), oro = M('#e9ad5c', 0.24), negro = M('#030406', 0.8, 0.2), cobre = M('#cc7a48', 0.28), laton = M('#dca650', 0.25);
  const tMad = new CanvasTexture(nogal()); tMad.colorSpace = SRGBColorSpace; tMad.wrapS = tMad.wrapT = 1000; tMad.repeat.set(0.55, 0.45);
  const madera = new MeshPhysicalMaterial({ map: tMad, roughness: 0.42, metalness: 0, clearcoat: 0.75, clearcoatRoughness: 0.22 });
  const gun = new Group(), cuerpo = new Group(); gun.add(cuerpo); sc.add(gun); cuerpo.position.set(-0.78, 0.68, 0);
  const pon = (g, m, x = 0, y = 0, z = 0, p = cuerpo) => { const o = new Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };
  const torno = (pts, m, x, y, p = cuerpo, n = 56) => { const o = pon(new LatheGeometry(pts.map((q) => new Vector2(q[0], q[1])), n), m, x, y, 0, p); o.rotation.z = -Math.PI / 2; return o; };

  /* cañón, cinta ventilada y faldón */
  torno([[0.115, 2.84], [0.115, 2.9], [0.15, 2.92], [0.205, 2.9], [0.222, 2.86], [0.222, 0.06], [0.24, 0.03], [0.24, 0]], pavon, 0.68, 0.42);
  torno([[0.112, 0], [0.112, 2.86]], M('#07090c', 0.5, 0.8, { side: DoubleSide }), 0.68, 0.42); pon(new CircleGeometry(0.115, 24), negro, 3.1, 0.42).rotation.y = Math.PI / 2;
  pon(extruir(poli([[0.7, 0.2], [3.36, 0.2], [3.46, 0.12], [3.42, -0.04], [3.3, -0.12], [0.7, -0.16]]), 0.29, 0.07), pavon);
  const varilla = pon(new CapsuleGeometry(0.045, 0.5, 6, 16), niquel, 3.25, 0.03); varilla.rotation.z = Math.PI / 2; varilla.scale.set(1, 0.6, 1);
  const cinta = poli([[0.7, 0.62], [3.4, 0.62], [3.4, 0.74], [0.7, 0.78]]); for (let i = 0; i < 5; i++) { const x = 0.95 + i * 0.47, h = new Path(); h.moveTo(x, 0.655); h.lineTo(x + 0.3, 0.655); h.lineTo(x + 0.3, 0.7); h.lineTo(x, 0.7); h.closePath(); cinta.holes.push(h); }
  pon(extruir(cinta, 0.11, 0.012, 2), oscuro);
  pon(extruir(poli([[3.02, 0.72], [3.34, 0.72], [3.34, 0.97], [3.22, 0.97]]), 0.07, 0.012, 2), oscuro); pon(new BoxGeometry(0.02, 0.14, 0.075), M('#ff4a30', 0.4, 0, { emissive: '#ff3018', emissiveIntensity: 0.9 }), 3.27, 0.88, 0);
  /* armazón con su ventana */
  const arm = poli([[-1.36, 0.36], [-1.2, 0.62, -0.98, 0.76], [-0.7, 0.83], [0.98, 0.83], [1.0, 0.1], [0.96, -0.4], [0.86, -0.76, 0.5, -0.86], [-0.6, -0.88], [-0.84, -0.98, -0.98, -1.35], [-1.7, -1.25], [-1.82, -0.6, -1.66, -0.2], [-1.6, 0.06, -1.36, 0.36]]);
  const ven = new Path(); ven.moveTo(-0.67, 0.67); ven.lineTo(-0.67, -0.67); ven.lineTo(0.67, -0.67); ven.lineTo(0.67, 0.67); ven.closePath(); arm.holes.push(ven);
  pon(extruir(arm, 0.42, 0.055, 5), pavon);
  const placa = pon(new CylinderGeometry(0.61, 0.63, 0.11, 48), pavon, -0.72, 0, 0); placa.rotation.z = Math.PI / 2; placa.scale.z = 0.78;
  pon(new BoxGeometry(0.16, 0.12, 0.26), oscuro, -0.86, 0.86);
  [[0.82, -0.5], [-0.9, -0.62], [-1.32, -0.3]].forEach(([x, y]) => { const t = pon(new CylinderGeometry(0.062, 0.062, 0.03, 20), niquel, x, y, 0.212); t.rotation.x = Math.PI / 2; pon(new BoxGeometry(0.1, 0.014, 0.012), negro, x, y, 0.23).rotation.z = x * 2; });
  const pest = pon(extruir(poli([[-1.08, 0.18], [-0.82, 0.24], [-0.8, 0.02], [-1.04, -0.08]]), 0.09, 0.025), oscuro, 0, 0, 0.23); pest.name = 'cierre';
  /* oro incrustado */
  const tR = new CanvasTexture(rolos()), incr = new MeshStandardMaterial({ color: '#f0b767', metalness: 1, roughness: 0.26, alphaMap: tR, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  pon(new PlaneGeometry(0.72, 0.8), incr, -1.22, -0.55, 0.2115); 
  const tF = new CanvasTexture(lienzo(1024, 160, (c) => { c.fillStyle = '#000'; c.fillRect(0, 0, 1024, 160); c.fillStyle = '#fff'; c.font = '700 122px "Space Grotesk", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('J I N F A X', 512, 86); }));
  pon(new PlaneGeometry(1.5, 0.234), new MeshStandardMaterial({ color: '#f0b767', metalness: 0.9, roughness: 0.3, alphaMap: tF, transparent: true, emissive: '#7a4a14', emissiveIntensity: 0.6 }), 1.95, 0.42, 0.2275);
  /* guardamonte, gatillo y martillo */
  const arco = pon(new TubeGeometry(new CatmullRomCurve3([[0.62, -0.82], [0.56, -1.12], [0.3, -1.4], [-0.1, -1.5], [-0.5, -1.42], [-0.78, -1.2], [-0.9, -0.98]].map((p) => new Vector3(...p, 0))), 50, 0.05, 14), pavon); arco.scale.z = 1.9;
  const gat = new Group(); gat.position.set(-0.2, -0.84, 0); cuerpo.add(gat); const lg = pon(new TubeGeometry(new CatmullRomCurve3([[0, 0.06], [0.05, -0.12], [0.03, -0.28], [0.1, -0.45]].map((p) => new Vector3(...p, 0))), 24, 0.042, 12), oro, 0, 0, 0, gat); lg.scale.z = 1.8;
  const mar = new Group(); mar.position.set(-1.2, 0.02, 0); cuerpo.add(mar); pon(extruir(poli([[-0.12, 0], [0.12, 0.05], [0.14, 0.5], [0.24, 0.62], [0.2, 0.78], [0.02, 0.8], [-0.2, 0.93, -0.44, 0.92], [-0.46, 0.84], [-0.24, 0.8, -0.16, 0.6], [-0.2, 0.3]]), 0.17, 0.035), oscuro, 0, 0, 0, mar);
  for (let i = 0; i < 5; i++) pon(new BoxGeometry(0.014, 0.03, 0.16), niquel, -0.42 + i * 0.045, 0.925 - i * 0.004, 0, mar);
  /* cachas de nogal */
  const cacha = extruir(poli([[-0.86, -0.92], [-1.04, -1.02, -1.02, -1.4], [-1.02, -1.9, -1.2, -2.32], [-1.24, -2.52, -1.42, -2.52], [-2.04, -2.5], [-2.2, -2.46, -2.16, -2.26], [-2.06, -1.7, -1.84, -1.16], [-1.76, -0.86, -1.74, -0.48], [-1.36, -0.74, -0.86, -0.92]]), 0.62, 0.19, 9); pon(cacha, madera);
  pon(extruir(poli([[-1.22, -2.4], [-1.24, -2.6, -1.42, -2.6], [-2.06, -2.58], [-2.22, -2.54, -2.18, -2.36], [-1.7, -2.44]]), 0.56, 0.05), oro);
  const med = pon(new CylinderGeometry(0.13, 0.13, 0.03, 36), oro, -1.52, -1.12, 0.31); med.rotation.x = Math.PI / 2; const tJ = new CanvasTexture(lienzo(128, 128, (c) => { c.fillStyle = '#000'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#fff'; c.font = '700 78px "Space Grotesk", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('JX', 64, 70); })); pon(new CircleGeometry(0.115, 30), new MeshStandardMaterial({ color: '#4a2206', alphaMap: tJ, transparent: true, roughness: 0.6 }), -1.52, -1.12, 0.328);

  /* grúa y tambor */
  const grua = new Group(); grua.position.set(0, -0.6, 0.1); cuerpo.add(grua); const cil = new Group(); cil.position.set(0, 0.6, -0.1); grua.add(cil);
  const brazo = pon(new BoxGeometry(0.14, 0.62, 0.16), pavon, 0.76, 0.28, -0.08, grua); brazo.scale.set(1, 1, 0.9);
  const contorno = (hondo) => { const s = new Shape(); for (let i = 0; i <= 180; i++) { const a = (i / 180) * Math.PI * 2, d = Math.abs(((a * 180 / Math.PI + 360) % 60) - 30), f = d < 14 ? Math.cos((d / 14) * Math.PI / 2) ** 1.2 * hondo : 0, r = 0.63 - f; const x = -Math.sin(a) * r, y = Math.cos(a) * r; if (i) s.lineTo(x, y); else s.moveTo(x, y); } for (let k = 0; k < 6; k++) { const h = new Path(), a = (k * Math.PI) / 3; h.absarc(-Math.sin(a) * 0.4, Math.cos(a) * 0.4, 0.152, 0, 6.2832, true); s.holes.push(h); } return s; };
  const disco = (hondo, x0, x1, b) => { const g = new ExtrudeGeometry(contorno(hondo), { depth: x1 - x0 - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 20 }); g.translate(0, 0, x0 + b); g.rotateY(Math.PI / 2); return pon(g, niquel, 0, 0, 0, cil); };
  disco(0, -0.6, -0.22, 0.022); disco(0.12, -0.24, 0.6, 0.03);
  for (let k = 0; k < 6; k++) { const a = (k + 0.5) * Math.PI / 3, m = pon(new BoxGeometry(0.12, 0.05, 0.09), negro, -0.42, Math.cos(a) * 0.622, Math.sin(a) * 0.622, cil); m.rotation.x = a; }
  const estr = pon(new CylinderGeometry(0.2, 0.2, 0.05, 6), oro, -0.61, 0, 0, cil); estr.rotation.z = Math.PI / 2; const eje = pon(new CylinderGeometry(0.06, 0.06, 0.9, 20), niquel, 0.86, 0, 0, cil); eje.rotation.z = Math.PI / 2;
  const balas = datos.map((d, k) => {
    const b = new Group(), a = (k * Math.PI) / 3; b.position.set(0, Math.cos(a) * 0.4, Math.sin(a) * 0.4); cil.add(b);
    const v = pon(new CylinderGeometry(0.146, 0.146, 0.9, 30), laton, -0.12, 0, 0, b); v.rotation.z = Math.PI / 2; const r = pon(new CylinderGeometry(0.176, 0.176, 0.05, 36), laton, -0.622, 0, 0, b); r.rotation.z = Math.PI / 2;
    const t = culata(d.icono, d.c), c = pon(new CircleGeometry(0.172, 40), new MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#fff', emissiveIntensity: 0.55, roughness: 0.4, metalness: 0.35 }), -0.649, 0, 0, b); c.rotation.y = -Math.PI / 2;
    const p = pon(new SphereGeometry(0.128, 24, 16), cobre, 0.44, 0, 0, b); p.scale.x = 1.25; return { b, c, t, y0: b.position.y, z0: b.position.z, libre: null, entra: 1 };
  });
  let tapa = null;
  /* hielo que cuelga del cañón y foquitos */
  if (fiesta) {
    const hielo = new MeshPhysicalMaterial({ color: '#d9f0ff', roughness: 0.06, metalness: 0, transparent: true, opacity: 0.62, clearcoat: 1, envMapIntensity: 1.8, emissive: '#6fb8ff', emissiveIntensity: 0.12 });
    for (let i = 0; i < 15; i++) { const l = 0.1 + Math.abs(Math.sin(i * 2.7)) * 0.34, x = 0.84 + i * 0.172; const c = pon(new ConeGeometry(0.045 + l * 0.09, l, 10), hielo, x, -0.13 + (i / 15) * 0.03 - l / 2, Math.sin(i * 1.9) * 0.06); c.rotation.x = Math.PI; }
    const nv = M('#f3f9ff', 0.85, 0); [[-0.35, 0.82, 0.62], [0.45, 0.82, 0.5], [2.0, 0.755, 0.8], [-1.6, -0.5, 0.01]].forEach(([x, y, w]) => { if (w < 0.1) return; for (let i = 0; i < 7; i++) { const s = pon(new SphereGeometry(0.075, 14, 10), nv, x + (i / 6 - 0.5) * w, y + 0.012, Math.sin(i * 2.3) * 0.02); s.scale.set(1.35, 0.55 + 0.3 * Math.sin((i / 6) * Math.PI), y > 0.8 ? 1.9 : 0.8); } });
  }

  const llave = new DirectionalLight('#fff4e4', 2.1); llave.position.set(2, 5, 5); sc.add(llave); const filo = new DirectionalLight('#6fb6ff', 2.4); filo.position.set(-4, 2, -4); sc.add(filo);
  const marca = new PointLight('#fff', 7, 9); marca.position.set(-0.6, -1.7, 2.4); sc.add(marca); const fog = new PointLight('#ffb060', 0, 14); sc.add(fog);
  const spr = (t, b = AdditiveBlending) => { const s = new Sprite(new SpriteMaterial({ map: t, blending: b, transparent: true, depthWrite: false, opacity: 0 })); sc.add(s); return s; };
  const tB = new CanvasTexture(brillo()), tL = new CanvasTexture(llama()), tH = new CanvasTexture(humoTex()), f1 = spr(tL), f2 = spr(tB), humo = Array.from({ length: 12 }, () => ({ s: spr(tH, 1), t: 9, vx: 0, vy: 0, g: 0 }));

  const boca = new Vector3(), v = new Vector3(), e = { abierto: 0, meta: 0, ang: 0, amart: 0, amartM: 0, retro: 0, vr: 0, fuego: 0, rx: 0, ry: 0, mx: 0, my: 0, va: 0, sac: 0, ay: 0, az: 0, ax: 0, es: 1, px: 0, py: 0 };
  /* hacia dónde apunta: libre · a la visita (de frente) · al rival */
  const POSE = { libre: [0, 0, 0, movil ? 0.93 : 1, movil ? -0.12 : 0, 0], tu: [-1.02, 0.04, 0.1, 0.92, 0.1, 0.1], rival: movil ? [0.14, 0.5, 0, 0.74, -0.2, 0.1] : [0.16, 0.1, 0, 0.9, -0.4, -0.05] }; let pose = POSE.libre;
  const medir = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  medir(); const ro = new ResizeObserver(medir); ro.observe(cv);
  const S = (x) => x * x * (3 - 2 * x), L = MathUtils.lerp;
  return {
    abrir: (si) => { e.meta = si ? 1 : 0; }, angulo: (g) => { e.ang = (g * Math.PI) / 180; }, amartillar: (si) => { e.amartM = si ? 1 : 0; },
    color: (c) => marca.color.set(`rgb(${c.replace(/\s/g, '')})`), mirar: (x, y) => { e.mx = x; e.my = y; }, perdido: () => ren.getContext().isContextLost(),
    apuntar: (q) => { pose = POSE[q] || POSE.libre; },
    /* las balas salen del tambor por su propio peso; queda la k, sin rostro */
    vaciar(k) {
      tapa = tapa || incognita(); let n = 0;
      balas.forEach((q, i) => { if (i === k) { q.c.material.map = q.c.material.emissiveMap = tapa; return; } sc.attach(q.b); q.libre = { t: -n++ * 0.13, vx: (Math.random() - 0.5) * 2.6, vy: 1.6 + Math.random() * 1.5, vz: 1.9 + Math.random() * 1.6, wx: (Math.random() - 0.5) * 9, wy: (Math.random() - 0.5) * 9, wz: (Math.random() - 0.5) * 12, b: 0 }; });
    },
    llenar() { balas.forEach((q, i) => { q.c.material.map = q.c.material.emissiveMap = q.t; if (q.libre) { q.libre = null; cil.add(q.b); q.b.rotation.set(0, 0, 0); q.b.scale.setScalar(1); q.b.visible = true; } q.b.position.set(0, q.y0, q.z0); q.entra = -i * 0.12; }); },
    disparar() { e.sac = 1; e.amart = 0; e.amartM = 0; e.vr = 9; e.fuego = 1; f1.material.rotation = Math.random() * 6; humo.forEach((h, i) => { h.t = -i * 0.05; h.vx = 0.5 + Math.random() * 1.5; h.vy = 0.3 + Math.random() * 0.7; h.g = Math.random() * 6; }); },
    boca() { const r = cv.getBoundingClientRect(); v.copy(boca).project(cam); return { x: r.left + (v.x * 0.5 + 0.5) * r.width, y: r.top + (0.5 - v.y * 0.5) * r.height }; },
    /* dónde cae cada bala en el lienzo (0..1) y su radio: los botones reales se ponen encima */
    puntos() { return balas.map(({ c }) => { c.getWorldPosition(v); v.project(cam); return [v.x * 0.5 + 0.5, 0.5 - v.y * 0.5]; }); },
    get quieto() { return Math.abs(e.abierto - e.meta) < 0.002 && Math.abs(e.va) < 0.01 && Math.abs(pose[0] - e.ay) < 0.004 && !balas.some((q) => q.libre?.b < 9 || q.entra < 1) && e.fuego < 0.01 && Math.abs(e.retro) < 0.001; },
    pintar(dt, t) {
      e.va += ((e.meta - e.abierto) * 46 - e.va * 9.5) * dt; e.abierto += e.va * dt; const exc = e.abierto - Math.max(0, Math.min(1, e.abierto)), ab = e.abierto - exc, o = S(ab), gira = S(Math.min(1, ab * 1.5)), saca = S(Math.max(0, Math.min(1, (ab - 0.18) * 1.5))) + exc * 0.7;
      e.amart += (e.amartM - e.amart) * Math.min(1, dt * 16); mar.rotation.z = e.amart * 0.62; gat.rotation.z = -e.amart * 0.3 - (e.fuego > 0.4 ? 0.34 : 0);
      e.vr += (-e.retro * 190 - e.vr * 15) * dt; e.retro += e.vr * dt;
      const k = Math.min(1, dt * 5); e.rx += (e.my - e.rx) * k; e.ry += (e.mx - e.ry) * k;
      cil.rotation.x = e.ang - saca * 1.72; balas.forEach((q) => {
        const { b, libre: l } = q;
        if (!l) { b.rotation.x = -e.ang; if (q.entra < 1) { q.entra = Math.min(1, q.entra + dt * 3.4); const f = 1 - Math.max(0, q.entra); b.position.x = -f * f * 1.7; b.visible = q.entra > 0; } return; }
        if (l.b > 9) return; l.t += dt; if (l.t < 0) return;
        l.vy -= 10.5 * dt; b.position.x += l.vx * dt; b.position.y += l.vy * dt; b.position.z += l.vz * dt; b.rotation.x += l.wx * dt; b.rotation.y += l.wy * dt; b.rotation.z += l.wz * dt;
        if (b.position.y < -1.75 && l.vy < 0) { l.b++; b.position.y = -1.75; l.vy *= -0.42; l.vx *= 0.7; l.vz *= 0.4; l.wx *= 0.6; l.wz *= 0.5; alCaer?.(l.b); }
        if (l.t > 1.15) { const f = Math.max(0, 1 - (l.t - 1.15) * 2.2); b.scale.setScalar(Math.max(0.001, f)); if (!f) { b.visible = false; l.b = 10; } }
      });
      grua.rotation.x = saca * 1.72; grua.position.z = 0.1 + saca * 0.42;
      const kp = Math.min(1, dt * 4.2); e.ay += (pose[0] - e.ay) * kp; e.az += (pose[1] - e.az) * kp; e.ax += (pose[2] - e.ax) * kp; e.es += (pose[3] - e.es) * kp; e.px += (pose[4] - e.px) * kp; e.py += (pose[5] - e.py) * kp; e.sac *= Math.exp(-dt * 7);
      cam.position.x = (Math.random() - 0.5) * 0.22 * e.sac; cam.position.y = 0.25 + (Math.random() - 0.5) * 0.22 * e.sac;
      const esc = L(0.94 * e.es, 1.72, o); gun.scale.setScalar(esc);
      gun.rotation.set(L(0.05 + e.ax + e.rx * 0.14 + Math.sin(t * 0.8) * 0.015, 0.03, o), L(-0.3 + e.ay + e.ry * 0.3 + Math.sin(t * 0.55) * 0.06, 1.36 + e.ry * 0.1, gira), L(0.035 + e.az + Math.sin(t * 1.1) * 0.012, 0, o) + e.retro * 1.15);
      gun.position.set(-e.retro * 0.7 + e.px * (1 - o), Math.sin(t * 1.3) * 0.035 * (1 - o) + e.retro * 0.25 + e.py * (1 - o), 0); gun.updateMatrixWorld(true);
      if (o > 0) { cil.getWorldPosition(v); gun.position.x -= v.x * o; gun.position.y -= (v.y - 0.1) * o; gun.updateMatrixWorld(true); }
      boca.set(3.66, 0.42, 0); cuerpo.localToWorld(boca);
      e.fuego = Math.max(0, e.fuego - dt * 6.5); f1.position.copy(boca); f1.position.x += 0.35; f2.position.copy(boca); f1.scale.setScalar(1.2 + (1 - e.fuego) * 2.4); f2.scale.setScalar(2.4 + (1 - e.fuego) * 3); f1.material.opacity = e.fuego > 0 ? Math.min(1, e.fuego * 1.6) : 0; f2.material.opacity = e.fuego * 0.95; fog.position.copy(boca); fog.position.z += 1.2; fog.intensity = e.fuego * 90;
      humo.forEach((h) => { h.t += dt; const q = h.t / 1.9; if (q < 0 || q > 1) { h.s.material.opacity = 0; return; } h.s.position.set(boca.x + h.vx * (1 - (1 - q) ** 3) * 0.8, boca.y + h.vy * q * 2.2, boca.z + 0.2); h.s.scale.setScalar(0.5 + q * 2.1); h.s.material.rotation = h.g + q; h.s.material.opacity = Math.sin(Math.min(1, q * 1.15) * Math.PI) * 0.8; });
      ren.render(sc, cam);
    },
    tirar() { ro.disconnect(); sc.traverse((x) => { x.geometry?.dispose(); if (x.material) { x.material.map?.dispose(); x.material.alphaMap?.dispose(); x.material.dispose(); } }); sc.environment.dispose(); ren.dispose(); ren.forceContextLoss(); },
  };
}
