// "Nocturno de dos ciudades": paisaje original grabado línea a línea. Arequipa (Chachani, Misti,
// Pichu Pichu y arcos de sillar) a un lado, el Pacífico de Lima al otro. La luna tiene la fase real de hoy.
import { TAU, COBRE, PAPEL, TINTA, rgba, azar, linea, punto, plancha, obra } from './buril.js';
import { finePointer, lerp } from '../util.js';

const MES = 29.530588853;
export function faseLunar(fecha = new Date()) {
  const edad = (((fecha.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5) % MES + MES) % MES;
  const f = edad / MES, luz = (1 - Math.cos(f * TAU)) / 2;
  const nombre = f < 0.03 || f > 0.97 ? 'luna nueva' : f < 0.22 ? 'luna creciente' : f < 0.28 ? 'cuarto creciente'
    : f < 0.47 ? 'gibosa creciente' : f < 0.53 ? 'luna llena' : f < 0.72 ? 'gibosa menguante' : f < 0.78 ? 'cuarto menguante' : 'luna menguante';
  return { f, luz, nombre };
}

/** Altura de un perfil definido por puntos (x en 0..1), con la roca un poco irregular. */
function perfil(puntos, w, h, semilla, aspereza) {
  const rnd = azar(semilla), n = Math.ceil(w / 3), ruido = [];
  let r = 0;
  for (let i = 0; i <= n; i++) { r = r * 0.82 + (rnd() - 0.5) * aspereza; ruido.push(r); }
  return (x) => {
    const u = Math.min(1, Math.max(0, x / w));
    let i = 1;
    while (i < puntos.length - 1 && puntos[i][0] < u) i++;
    const [x0, y0] = puntos[i - 1], [x1, y1] = puntos[i], k = (u - x0) / (x1 - x0 || 1);
    return (y0 + (y1 - y0) * k) * h + ruido[Math.round(u * n)];
  };
}

/** Un monte: silueta opaca + líneas de ladera que bajan desde la cresta. La sombra lleva más tinta. */
function monte(p, alto, w, h, { semilla, paso, tono, nieve = 0 }) {
  const rnd = azar(semilla + 99);
  p.t((g) => {
    g.beginPath(); g.moveTo(0, h);
    for (let x = 0; x <= w; x += 3) g.lineTo(x, alto(x));
    g.lineTo(w, h); g.closePath(); g.fillStyle = TINTA; g.fill();
  });
  for (let x = 0; x <= w; x += paso) {
    const y = alto(x), pend = (alto(x + 14) - alto(x - 14)) / 28; // >0: la ladera baja hacia la derecha
    const sombra = pend > 0.04;
    const n = sombra ? 3 : 1;
    for (let k = 0; k < n; k++) {
      const pts = [];
      let px = x + rnd() * paso, py = alto(px) + 1.5 + k * h * 0.07 * rnd();
      const largo = h * (0.07 + rnd() * (sombra ? 0.26 : 0.14));
      for (let s = 0; s < 8; s++) {
        pts.push(px, py);
        px += Math.max(-1.4, Math.min(1.4, pend)) * largo * 0.1 + (rnd() - 0.5) * 1.6;
        py += largo / 8;
      }
      p.t((g) => linea(g, pts, rgba(sombra ? COBRE : PAPEL, tono * (sombra ? 0.85 : 0.55)), 0.6));
    }
    p.t((g) => linea(g, [x, y, x + paso, alto(x + paso)], rgba(PAPEL, Math.min(1, tono * 1.5)), 0.9));
  }
  // curvas de nivel: el volumen del grabado
  for (let k = 1; k <= 26; k++) {
    const baja = k * h * 0.022;
    for (let x = rnd() * 30; x < w;) {
      const l = 10 + rnd() * 34, pts = [];
      for (let s = 0; s <= 6; s++) { const px = x + (l * s) / 6; pts.push(px, alto(px) + baja + Math.sin((s / 6) * Math.PI) * 2.5); }
      const sombra = alto(x + l) - alto(x) > l * 0.08;
      if (sombra || rnd() > 0.6) p.t((g) => linea(g, pts, rgba(sombra ? COBRE : PAPEL, tono * (sombra ? 0.5 : 0.28) * (1 - k / 32)), 0.6));
      x += l + 4 + rnd() * 18;
    }
  }
  if (nieve) { // vetas de nieve en la cumbre
    let cima = 0;
    for (let x = 0; x <= w; x += 3) if (alto(x) < alto(cima)) cima = x;
    for (let i = 0; i < 70; i++) {
      const x0 = cima + (rnd() - 0.5) * nieve * 2, y0 = alto(x0) + 1, d = (x0 - cima) * 0.25;
      const l = h * 0.1 * rnd() * (1 - Math.abs(x0 - cima) / (nieve * 1.3));
      p.t((g) => linea(g, [x0, y0, x0 + d * 0.4, y0 + l * 0.6, x0 + d * 0.5 + (rnd() - 0.5) * 4, y0 + l], rgba(PAPEL, 0.95), 1.1));
    }
  }
}

function cielo(p, w, h, luna) {
  const rnd = azar(3);
  const lx = w * 0.8, ly = h * 0.2, lr = Math.min(46, Math.max(22, w * 0.032));
  // anillos de halo, interrumpidos como en un grabado
  for (let k = 1; k <= 16; k++) {
    const r = lr * (1.35 + k * 0.42);
    for (let a = rnd(); a < TAU; a += 0.5 + rnd() * 0.5) {
      const fin = a + 0.12 + rnd() * 0.36;
      p.t((g) => { g.beginPath(); g.arc(lx, ly, r, a, fin); g.strokeStyle = rgba(PAPEL, 0.2 * (1 - k / 18)); g.lineWidth = 0.6; g.stroke(); });
    }
  }
  for (let i = 0; i < w * 0.36; i++) {
    const x = rnd() * w, y = rnd() ** 1.5 * h * 0.62;
    if (Math.hypot(x - lx, y - ly) < lr * 1.6) continue;
    p.t((g) => punto(g, x, y, 0.25 + rnd() ** 4 * 1.3, rgba(rnd() > 0.85 ? COBRE : PAPEL, 0.25 + rnd() * 0.6)));
  }
  // Cruz del Sur, la constelación que se ve desde Perú
  const s = Math.min(w * 0.1, 90), ox = w * 0.1, oy = h * 0.08;
  const cruz = [[0.5, 0], [0.56, 1], [0.12, 0.42], [0.86, 0.5], [0.68, 0.72]].map(([x, y]) => [ox + x * s, oy + y * s]);
  p.t((g) => { g.setLineDash([2, 4]); linea(g, [...cruz[0], ...cruz[1]], rgba(COBRE, 0.55), 0.7); linea(g, [...cruz[2], ...cruz[3]], rgba(COBRE, 0.55), 0.7); });
  cruz.forEach(([x, y], i) => p.t((g) => {
    const r = i === 4 ? 1.4 : 2.4;
    punto(g, x, y, r, rgba(PAPEL, 1));
    linea(g, [x - r * 3, y, x + r * 3, y], rgba(PAPEL, 0.45), 0.5); linea(g, [x, y - r * 3, x, y + r * 3], rgba(PAPEL, 0.45), 0.5);
  }));
  p.t((g) => { g.fillStyle = rgba(PAPEL, 0.45); g.font = '10px "IBM Plex Mono", monospace'; g.fillText('CRUX', ox + s * 0.34, oy + s + 18); });
  // luna: desde el hemisferio sur la parte creciente se ilumina por la izquierda
  p.t((g) => { punto(g, lx, ly, lr, '#15171c'); g.beginPath(); g.arc(lx, ly, lr, 0, TAU); g.strokeStyle = rgba(PAPEL, 0.4); g.lineWidth = 0.8; g.stroke(); });
  const creciente = luna.f < 0.5, k = Math.cos(luna.f * TAU);
  for (let dy = -lr + 0.8; dy < lr; dy += 2) {
    const medio = Math.sqrt(lr * lr - dy * dy);
    let a = k * medio, b = medio;
    if (creciente) [a, b] = [-b, -a];
    if (b - a > 0.6) p.t((g) => linea(g, [lx + a, ly + dy, lx + b, ly + dy], rgba(PAPEL, 0.94), 1.45));
  }
  for (let i = 0; i < 26; i++) {
    const a = rnd() * TAU, r = Math.sqrt(rnd()) * lr * 0.82;
    p.t((g) => punto(g, lx + Math.cos(a) * r, ly + Math.sin(a) * r, 0.6 + rnd() * lr * 0.07, rgba('120,110,98', 0.3)));
  }
}

/** Primer plano: portales de sillar y torres, la piedra blanca de Arequipa. */
function ciudad(p, w, h) {
  const rnd = azar(17), base = h * 0.93, ancho = Math.min(w * 0.58, 760);
  const a = Math.max(30, ancho / 16), alto = a * 1.5;
  p.t((g) => { g.fillStyle = TINTA; g.fillRect(0, base - alto, ancho, h); });
  for (let piso = 0; piso < 1; piso++) {
    for (let i = 0; i * a < ancho - a * 0.5; i++) {
      const x = i * a, y = base - piso * alto, r = a * 0.34;
      p.t((g) => { g.beginPath(); g.moveTo(x + a / 2 - r, y); g.lineTo(x + a / 2 - r, y - alto * 0.5); g.arc(x + a / 2, y - alto * 0.5, r, Math.PI, TAU); g.lineTo(x + a / 2 + r, y); g.strokeStyle = rgba(PAPEL, 0.75); g.lineWidth = 0.9; g.stroke(); });
      p.t((g) => { g.beginPath(); g.arc(x + a / 2, y - alto * 0.5, r + 4, Math.PI, TAU); g.strokeStyle = rgba(COBRE, 0.65); g.lineWidth = 0.7; g.stroke(); });
      for (let d = -r + 3; d < r; d += 3.4) p.t((g) => linea(g, [x + a / 2 + d, y, x + a / 2 + d, y - alto * 0.5 - Math.sqrt(r * r - d * d) + 2], rgba(COBRE, d > 0 ? 0.42 : 0.14), 0.6));
      p.t((g) => linea(g, [x, y, x, y - alto], rgba(PAPEL, 0.4), 0.8));
    }
  }
  for (let y = base - alto; y > base - alto - 12; y -= 4) p.t((g) => linea(g, [0, y, ancho, y], rgba(PAPEL, 0.5), 0.8));
  for (const cx of [ancho * 0.16, ancho * 0.84]) { // torres
    const tw = a * 1.15, top = base - alto - a * 2.6;
    p.t((g) => { g.fillStyle = TINTA; g.fillRect(cx - tw / 2, top, tw, base - alto - 12 - top); });
    for (let y = base - alto - 16; y > top; y -= 6) {
      const corte = cx - tw / 2 + rnd() * tw;
      p.t((g) => { linea(g, [cx - tw / 2, y, cx + tw / 2, y], rgba(PAPEL, 0.24), 0.6); linea(g, [corte, y, corte, y - 6], rgba(PAPEL, 0.24), 0.6); });
    }
    p.t((g) => { g.strokeStyle = rgba(PAPEL, 0.75); g.lineWidth = 0.9; g.strokeRect(cx - tw / 2, top, tw, base - alto - 12 - top); });
    p.t((g) => { g.beginPath(); g.arc(cx, top + a * 0.95, a * 0.24, Math.PI, TAU); g.lineTo(cx + a * 0.24, top + a * 1.5); g.lineTo(cx - a * 0.24, top + a * 1.5); g.closePath(); g.fillStyle = rgba(COBRE, 0.85); g.fill(); });
    for (let k = 0; k <= 8; k++) p.t((g) => { g.beginPath(); g.moveTo(cx - tw / 2 + (k / 8) * tw, top); g.quadraticCurveTo(cx - tw / 2 + (k / 8) * tw, top - a * 0.8, cx, top - a); g.strokeStyle = rgba(PAPEL, 0.55); g.lineWidth = 0.6; g.stroke(); });
    p.t((g) => { linea(g, [cx, top - a, cx, top - a * 1.55], rgba(COBRE, 1), 1.2); linea(g, [cx - a * 0.18, top - a * 1.36, cx + a * 0.18, top - a * 1.36], rgba(COBRE, 1), 1.2); });
  }
  p.t((g) => linea(g, [0, base, ancho, base], rgba(PAPEL, 0.7), 1));
  for (let y = base + 5, k = 0; y < h; y += 5 + k, k++) {
    for (let x = rnd() * 9; x < ancho - k * 18;) { const x0 = x, l = 5 + rnd() * (10 + k * 3), yy = y; p.t((g) => linea(g, [x0, yy, x0 + l, yy], rgba(PAPEL, 0.3 - k * 0.04), 0.8)); x += l + 4 + rnd() * 6; }
  }
}

export function montarNocturno(el) {
  const lienzo = el.querySelector('[data-lienzo]');
  const luna = faseLunar();
  const pie = el.querySelector('[data-luna]');
  if (pie) pie.textContent = `Hoy: ${luna.nombre}, ${Math.round(luna.luz * 100)} % iluminada`;
  let mx = 0, x = 0;
  if (finePointer) el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - 0.5; });

  obra(lienzo, (w, caja) => {
    const h = caja.clientHeight;
    const capa = (n) => plancha(caja, `noc__capa noc__capa--${n}`, w, h);
    const sky = capa(0), lejos = capa(1), misti = capa(2), front = capa(3), mar = capa(4), vivo = capa(5);
    cielo(sky, w, h, luna);
    const paso = w < 600 ? 3.5 : 4;
    // Chachani (varias cumbres) y Pichu Pichu (cresta dentada) al fondo
    monte(lejos, perfil([[0, .66], [.06, .56], [.11, .48], [.14, .52], [.18, .45], [.22, .53], [.3, .66], [.44, .74], [.56, .66], [.6, .55], [.63, .59], [.66, .52], [.69, .58], [.73, .54], [.8, .68], [1, .78]], w, h, 5, 2.4), w, h, { semilla: 5, paso: paso + 2, tono: 0.34 });
    // El Misti: cono casi perfecto
    monte(misti, perfil([[0, .86], [.14, .76], [.25, .61], [.33, .43], [.385, .29], [.4, .275], [.418, .292], [.432, .282], [.48, .42], [.57, .62], [.68, .75], [.8, .82], [1, .88]], w, h, 11, 1.8), w, h, { semilla: 11, paso, tono: 0.6, nieve: w * 0.055 });
    ciudad(front, w, h);
    // Pacífico: la costa de Lima entra en diagonal, con el reflejo de la luna
    const rnd = azar(29), mx0 = Math.min(w * 0.58, 760), lx = w * 0.8, nivel = h * 0.76;
    const costa = (y) => mx0 - ((y - nivel) / (h - nivel)) * w * 0.09 + Math.sin(y / 9) * 5;
    mar.t((g) => { g.beginPath(); g.moveTo(costa(nivel), nivel); for (let y = nivel; y <= h; y += 4) g.lineTo(costa(y), y); g.lineTo(w, h); g.lineTo(w, nivel); g.fillStyle = TINTA; g.fill(); });
    mar.t((g) => linea(g, [costa(nivel), nivel, w, nivel], rgba(PAPEL, 0.45), 0.8));
    for (let y = nivel + 3, k = 0; y < h; y += 3 + k * 0.4, k++) {
      for (let px = costa(y) + 8; px < w;) {
        const l = 6 + rnd() * (16 + k * 4), cerca = Math.max(0, 1 - Math.abs(px - lx) / (24 + k * 9));
        const a = px, fin = Math.min(w, px + l), yy = y;
        mar.t((g) => linea(g, [a, yy, (a + fin) / 2, yy - 1 - cerca, fin, yy], rgba(cerca > 0.2 ? COBRE : PAPEL, 0.18 + cerca * 0.75 * Math.max(0.25, luna.luz)), 0.7 + cerca * 0.8));
        px = fin + 3 + rnd() * 14;
      }
    }
    // espuma y acantilado achurado
    for (let y = nivel; y < h; y += 4) {
      const yy = y, x0 = costa(y);
      mar.t((g) => linea(g, [x0 - 2, yy, x0 + 3 + rnd() * 6, yy + 2], rgba(PAPEL, 0.75), 1));
      mar.t((g) => linea(g, [x0 - 5, yy, x0 - 14 - rnd() * 26, yy + 9 + rnd() * 10], rgba(COBRE, 0.38), 0.6));
    }
    // faro sobre el acantilado
    const fx = mx0 + 14, fa = h * 0.2, fy = nivel;
    mar.t((g) => { g.beginPath(); g.moveTo(fx - 9, fy); g.lineTo(fx - 5, fy - fa); g.lineTo(fx + 5, fy - fa); g.lineTo(fx + 9, fy); g.closePath(); g.fillStyle = TINTA; g.fill(); g.strokeStyle = rgba(PAPEL, 0.85); g.lineWidth = 0.9; g.stroke(); });
    for (let k = 1; k < 9; k++) { const y = fy - (fa * k) / 9, m = 9 - (4 * k) / 9; mar.t((g) => linea(g, [fx - m, y, fx + m, y], rgba(k % 2 ? COBRE : PAPEL, 0.7), k % 2 ? 2 : 0.6)); }
    mar.t((g) => { g.strokeStyle = rgba(PAPEL, 0.9); g.lineWidth = 0.9; g.strokeRect(fx - 5, fy - fa - 9, 10, 9); g.beginPath(); g.arc(fx, fy - fa - 9, 6, Math.PI, TAU); g.stroke(); punto(g, fx, fy - fa - 4.5, 3, rgba(COBRE, 1)); });
    // capa viva: destellos en el agua, estrellas que titilan y una estrella fugaz de vez en cuando
    const destellos = Array.from({ length: 46 }, () => ({ x: mx0 + 20 + rnd() * (w - mx0 - 20), y: h * (0.77 + rnd() * 0.22), f: rnd() * TAU, l: 4 + rnd() * 14 }));
    const estrellas = Array.from({ length: 26 }, () => ({ x: rnd() * w, y: rnd() * h * 0.3, f: rnd() * TAU }));
    const capas = [sky, lejos, misti, front, mar];
    return {
      planchas: capas, ms: 5200,
      vivo(t, s) {
        const g = vivo.ctx;
        g.clearRect(0, 0, w, h);
        for (const d of destellos) { const v = Math.sin(t / 700 + d.f); if (v > 0.2) linea(g, [d.x - d.l * v / 2, d.y, d.x + d.l * v / 2, d.y], rgba(COBRE, v * 0.8), 1); }
        for (const e of estrellas) punto(g, e.x, e.y, 0.7 + Math.max(0, Math.sin(t / 900 + e.f)) * (1 + s.beat), rgba(PAPEL, 0.3 + 0.5 * Math.max(0, Math.sin(t / 900 + e.f))));
        // haz del faro: barre el cielo despacio
        const giro = Math.sin(t / 2600), ly0 = h * 0.76 - h * 0.2 - 4.5, x0 = Math.min(w * 0.58, 760) + 14;
        const haz = g.createLinearGradient(x0, ly0, x0 + giro * w * 0.3, ly0);
        haz.addColorStop(0, rgba(COBRE, 0.34)); haz.addColorStop(1, rgba(COBRE, 0));
        g.beginPath(); g.moveTo(x0, ly0); g.lineTo(x0 + giro * w * 0.3, ly0 - 22); g.lineTo(x0 + giro * w * 0.3, ly0 + 14); g.fillStyle = haz; g.fill();
        const ciclo = (t % 11000) / 1100;
        if (ciclo < 1) {
          const fx = w * (0.22 + ciclo * 0.3), fy = h * (0.04 + ciclo * 0.16);
          const gr = g.createLinearGradient(fx - 90, fy - 48, fx, fy);
          gr.addColorStop(0, rgba(PAPEL, 0)); gr.addColorStop(1, rgba(PAPEL, Math.sin(ciclo * Math.PI)));
          linea(g, [fx - 90, fy - 48, fx, fy], gr, 1.2);
        }
        x = lerp(x, mx, 0.06);
        [sky, lejos, misti, front].forEach((p, i) => { p.cv.style.transform = `translate3d(${(-x * (i + 1) * 4).toFixed(2)}px,0,0)`; });
        const n = el.querySelector('[data-trazos]');
        if (n) { const total = capas.reduce((a, p) => a + p.n, 0).toLocaleString('es-PE'); if (n.textContent !== total) n.textContent = total; }
      },
    };
  });
}
