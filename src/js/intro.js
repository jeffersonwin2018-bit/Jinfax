// ENTRADA de JinfaX, como una película (una vez por sesión):
// 1) Claude y Codex llegan corriendo y saludan con su propia voz. 2) La película: la cita de Nietzsche, el Simio, el Ángel y el
// santuario, narrada de principio a fin. 3) «Iniciar partida». 4) Píldora roja (con música) o azul (en silencio).
// El sonido empieza encendido. Si el navegador no deja sonar nada hasta el primer toque, se engancha solo a ese toque.
// La película es un video con su audio (sitio/assets/peli); aquí solo van los subtítulos, con su segundo exacto.
import { sonar, ambiente, contexto } from './sonido.js';
import { session, buzz } from './util.js';

const html = document.documentElement;
const intro = document.getElementById('intro');
const fiesta = html.classList.contains('fiesta');
const PELI = '/assets/peli/';

// *dorado* = el Ángel · _ceniza_ = el Simio · d = segundos que dura la voz
const SALUDO = [
  { id: 'h1', q: 'claude', d: 2.49, t: '¡Hola! Soy *Claude*. ¡Te doy la bienvenida a *JinfaX*!', g: 'is-saluda' },
  { id: 'h2', q: 'codex', d: 2.54, t: 'Y yo soy *Codex*. Te estábamos esperando.', g: 'is-saluda' },
  ...(fiesta ? [{ id: 'f1', q: 'claude', d: 1.91, t: 'Te deseo una muy *feliz Navidad*.', g: 'is-baila', fx: 'claude' }, { id: 'f2', q: 'codex', d: 1.74, t: 'Y yo, un *próspero Año Nuevo*.', g: 'is-baila', fx: 'ambos' }] : []),
  { id: 'h3', q: 'claude', d: 1.98, t: 'Y ahora, te contamos una historia.' },
];
// a = segundo de la película en que empieza la frase; e = escena (para el respaldo sin video)
const HISTORIA = [
  { q: 'nietzsche', a: 0.7, d: 1.5, e: 'cita', t: '¿Qué es el mono para el hombre?' },
  { q: 'nietzsche', a: 2.95, d: 2.5, t: 'Una irrisión o una vergüenza dolorosa.' },
  { q: 'nietzsche', a: 6.35, d: 3.1, t: 'Y justo eso es lo que el hombre debe ser para el superhombre:' },
  { q: 'nietzsche', a: 9.85, d: 2.6, t: 'una irrisión o una vergüenza dolorosa.' },
  { q: 'codex', a: 15.63, d: 7.61, e: 'noche', t: 'Bajo el manto helado del invierno, donde las luces navideñas desafían la noche más larga del año, comienza *la verdadera partida*.' },
  { q: 'codex', a: 23.87, d: 7.24, e: 'simio', t: 'Durante siglos, la humanidad ha luchado por alejarse de _el Simio_: el peso de _lo carnal_, la _esclavitud del instinto básico_,' },
  { q: 'codex', a: 31.5, d: 7.7, t: 'la _comodidad mediocre_ de quien solo busca sobrevivir un día más sin dejar huella. Es la _cadena primitiva_ que nos ata a la tierra.' },
  { q: 'claude', a: 40.06, d: 5.46, e: 'angel', t: 'Pero en lo más alto de la tormenta de nieve se alza *el Ángel*: la idealización máxima del *Superhombre*.' },
  { q: 'claude', a: 46.18, d: 7.69, t: 'No es solo un ser alado, es el *Creador*, *lo divino*, el *arte puro*, la *belleza implacable* y el *genio* que se atreve a *trascender* sus propios límites.' },
  { q: 'claude', a: 54.52, d: 3.43, t: 'Es la *chispa* que toma el caos del mundo y lo esculpe a su voluntad.' },
  { q: 'codex', a: 59.15, d: 6.39, e: 'ambos', t: 'El _hombre común_ vive atrapado a mitad de camino, mirando hacia arriba con miedo y hacia abajo con _vergüenza_.' },
  { q: 'claude', a: 66.22, d: 3.22, t: 'Aquí no nos conformamos con ser espectadores de la *evolución*.' },
  { q: 'claude', a: 70.53, d: 5.72, e: 'final', t: 'Bienvenido a *Jinfax*. Un santuario digital forjado entre el *fuego de la creación* y el *hielo de la estrategia*.' },
  { q: 'codex', a: 76.93, d: 7.09, t: 'Un universo donde dejamos atrás _lo primitivo_ para dar paso al *ingenio*, el *código*, el *arte* y la *ambición sin límites*.' },
  { q: 'claude', a: 84.63, d: 3.65, t: 'La era del _hombre común_ termina hoy. Bienvenido a la *trascendencia*.' },
];
const FIN = 88.6; // termina la última frase: aparece «Iniciar partida»
const NOMBRES = { claude: 'Claude', codex: 'Codex', nietzsche: 'Friedrich Nietzsche' };

if (!intro || !html.classList.contains('con-intro')) intro?.remove();
else {
  intro.classList.add('intro--js'); // apaga el seguro CSS que la oculta si el JS fallara
  const $ = (s) => intro.querySelector(s);
  const dlg = $('[data-intro-dlg]'), quien = $('[data-intro-quien]'), txt = $('[data-intro-txt]'), voz = $('[data-intro-voz]'), peli = $('[data-intro-peli]');
  const pildoras = [...intro.querySelectorAll('[data-pil]')], iniciar = $('[data-intro-iniciar]'), saltar = $('[data-intro-saltar]'), bSon = $('[data-intro-son]');
  const resto = [...document.body.children].filter((n) => n !== intro); resto.forEach((n) => { n.inert = true; }); // el foco no se escapa detrás
  const movil = !matchMedia('(hover: hover) and (pointer: fine)').matches;
  let cine = null, acto = 'saludo', vivo = true, salida = false, escena = 'noche', sonido = true, trabado = false;

  import('./cine.js').then((m) => m.crearCine($('.intro__cine'), { movil })).then((c) => {
    if (!vivo) { c.tirar(); return; }
    cine = c; piso(); c.escena(acto === 'pildoras' ? 'pildoras' : 'noche'); intro.classList.add('con-cine');
  }).catch(() => intro.classList.add('sin-cine')); // sin WebGL queda la versión en CSS

  /* ---------- Actores: títeres con física de videojuego ---------- */
  const actores = Object.fromEntries([...intro.querySelectorAll('[data-actor]')].map((el, i) => [el.dataset.actor, { el, i, x: i ? innerWidth + 260 : -300, y: 0, vx: 0, vy: 0, a: 0, va: 0, meta: 0, corre: null, aire: false, pega: null, ojos: el.querySelector('.tit'), reloj: 0 }]));
  const lista = Object.values(actores); let suelo = 0, metaSuelo = 0, ancho = 100, escalaA = 1;
  const piso = () => {
    const W = innerWidth, H = innerHeight, mov = W < 900, top = dlg.offsetTop;
    ancho = lista[0].el.offsetWidth; escalaA = acto === 'saludo' ? (mov ? 1.5 : 1.62) : acto === 'peli' ? (mov ? 0.8 : 0.78) : 1;
    metaSuelo = acto === 'pildoras' ? (mov ? 14 : 26) : acto === 'peli' ? (mov ? H - top + 8 : 22) : H - top - (mov ? 3 : 5);
    if (acto === 'saludo') { metaSuelo += mov ? 26 : 40; const c = Math.min(W * 0.25, 300); lista[0].meta = W / 2 - c; lista[1].meta = W / 2 + c; }
    else if (acto === 'pildoras') { lista[0].meta = mov ? ancho * 0.62 : W * 0.14; lista[1].meta = mov ? W - ancho * 0.62 : W * 0.86; }
    else { const m = mov ? ancho * 0.5 : Math.max(ancho * 0.55, W / 2 - 560); lista[0].meta = m; lista[1].meta = W - m; }
    if (!suelo) suelo = metaSuelo;
    cine?.suelo((metaSuelo + 8) / H);
  };
  const gesto = (a, c, ms = 900) => { a.el.classList.remove('is-saluda', 'is-baila', 'is-salta'); void a.el.offsetWidth; if (!c) return; a.el.classList.add(c); clearTimeout(a.reloj); a.reloj = setTimeout(() => a.el.classList.remove(c), ms); };
  const saltarA = (a, v = 720) => { if (a.y < 4) { a.vy = v; a.va = (Math.random() - 0.5) * 60; sonar('salto'); } };
  const chispas = (x, y, colores, n = 14, r = 120) => {
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i'), an = (i / n) * 6.28 + Math.random() * 0.4, d = r * (0.5 + Math.random() * 0.7); s.className = 'intro__chispa'; s.style.background = colores[i % colores.length]; intro.append(s);
      s.animate([{ transform: `translate(${x}px, ${y}px) scale(1.3)`, opacity: 1 }, { transform: `translate(${x + Math.cos(an) * d}px, ${y + Math.sin(an) * d + 40}px) scale(0)`, opacity: 0 }], { duration: 700 + Math.random() * 600, easing: 'cubic-bezier(.1, .7, .3, 1)' }).onfinish = () => s.remove();
    }
  };
  const FUEGO = ['#FF7A1A', '#FFD25E', '#FFF3D0'], HIELO = ['#2F9BFF', '#9BE1FF', '#FFFFFF'];
  const centro = (a) => { const r = a.el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const mover = (dt) => {
    suelo += (metaSuelo - suelo) * Math.min(1, dt * 5);
    lista.forEach((a) => {
      if (a.pega) { a.vx = (a.pega.x - a.x) * 14; a.vy = (a.pega.y - a.y) * 14; a.x += a.vx * dt; a.y += a.vy * dt; a.va += (a.vx * 0.05 - a.a) * dt * 40; a.va *= 0.9; a.a += a.va * dt * 6; } else {
        if (a.y > 0 || a.vy > 0) { a.vy -= 2400 * dt; a.y += a.vy * dt; a.x += a.vx * dt; a.a += a.va * dt; if (a.y <= 0) { // aterriza y rebota
          a.y = 0; const g = -a.vy; if (g > 500) { chispas(a.x, innerHeight - suelo, a.i ? HIELO : FUEGO, 9, 60 + g * 0.05); buzz(10); a.el.classList.add('is-plaf'); setTimeout(() => a.el.classList.remove('is-plaf'), 180); } a.vy = g > 420 ? g * 0.38 : 0; a.vx *= 0.6; a.va = -a.a * 5; } } else {
          a.a += (0 - a.a) * Math.min(1, dt * 12); const d = a.meta - a.x, q = Math.abs(d) < 4 ? 0 : Math.sign(d) * Math.min(innerWidth < 900 ? 420 : 760, 60 + Math.abs(d) * 3.4); a.vx += (q - a.vx) * Math.min(1, dt * 9); a.x += a.vx * dt;
        }
        const m = ancho * 0.4; if (a.y > 0 && (a.x < m || a.x > innerWidth - m)) { a.x = Math.max(m, Math.min(innerWidth - m, a.x)); a.vx *= -0.7; } // rebota en los bordes
      }
      const corre = a.y === 0 && !a.pega && Math.abs(a.vx) > 45, aire = a.y > 6 || !!a.pega;
      if (corre !== a.corre) { a.corre = corre; a.el.classList.toggle('is-corre', corre); } if (aire !== a.aire) { a.aire = aire; a.el.classList.toggle('is-aire', aire); }
      a.el.style.transform = `translate3d(${(a.x - ancho / 2).toFixed(1)}px, ${(-suelo - a.y).toFixed(1)}px, 0) rotate(${a.a.toFixed(1)}deg) scale(${escalaA})`;
    });
    cine?.luz(actores.claude.x / innerWidth, actores.codex.x / innerWidth);
  };
  lista.forEach((a) => {
    const el = a.el; let ini = null;
    el.addEventListener('pointerdown', (e) => { if (salida) return; e.stopPropagation(); el.setPointerCapture(e.pointerId); ini = { x: e.clientX, y: e.clientY, ax: a.x, ay: a.y, t: performance.now() }; });
    el.addEventListener('pointermove', (e) => { if (!ini) return; const dx = e.clientX - ini.x, dy = ini.y - e.clientY; if (!a.pega && Math.hypot(dx, dy) < 7) return; a.pega = { x: ini.ax + dx, y: Math.max(0, ini.ay + dy) }; el.classList.add('is-pega'); });
    const fin = () => {
      if (!ini) return; const volo = !!a.pega; ini = null; a.pega = null; el.classList.remove('is-pega');
      if (volo) { a.vx = Math.max(-1500, Math.min(1500, a.vx)); a.vy = Math.max(-900, Math.min(1500, a.vy)); a.y = Math.max(1, a.y); a.va = a.vx * 0.25; sonar('latigo'); } else toque(a);
    };
    el.addEventListener('pointerup', fin); el.addEventListener('pointercancel', fin);
    el.addEventListener('click', (e) => { e.stopPropagation(); if (e.detail === 0) toque(a); }); // teclado
  });
  const toque = (a) => { saltarA(a, 860); a.va = (Math.random() < 0.5 ? -1 : 1) * 520; const [x, y] = centro(a); chispas(x, y, a.i ? HIELO : FUEGO, 16, 130); buzz(14); };

  /* ---------- Diálogo ---------- */
  const escapar = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  // La frase entra entera y se queda hasta la siguiente: nada de letras sueltas (en celular se perdían sobre el video)
  const componer = (t) => escapar(t).replace(/\*([^*]+)\*/g, '<b class="oro">$1</b>').replace(/_([^_]+)_/g, '<b class="ceniza">$1</b>');
  let i = -1, hablando = null, t0L = 0, linea = null, reloj = 0, sinPeli = false, quieto = 0, antes = -1;
  const callar = () => { if (hablando) { hablando.el.classList.remove('is-habla'); hablando = null; } };
  const poner = (l) => {
    callar(); linea = l; dlg.classList.remove('is-lista'); dlg.dataset.q = l.q; quien.textContent = NOMBRES[l.q]; txt.innerHTML = componer(l.t); txt.classList.remove('entra'); void txt.offsetWidth; txt.classList.add('entra'); voz.textContent = l.t.replace(/[*_]/g, '');
    t0L = performance.now();
    const a = actores[l.q]; if (a) { hablando = a; a.el.classList.add('is-habla'); if (l.g) gesto(a, l.g, 2300); else saltarA(a, 420); }
    if (l.e) { escena = l.e; intro.dataset.escena = l.e; if (sinPeli) cine?.escena(l.e); } // el respaldo sin video cambia de cuadro
  };
  const alHablar = (seg) => { if (seg > linea.d) callar(); };

  /* ---------- Sonido: encendido desde el inicio ---------- */
  const buf = {}; let fuente = null, volumen = null;
  const voces = () => { const a = contexto(); if (!a) return null; if (!volumen) { volumen = a.createGain(); volumen.connect(a.destination); SALUDO.forEach((l) => { fetch(`${PELI}${l.id}.mp3`).then((r) => r.arrayBuffer()).then((d) => a.decodeAudioData(d)).then((d) => { buf[l.id] = d; if (linea === l && acto === 'saludo' && performance.now() - t0L < 700) decir(l, (performance.now() - t0L) / 1000); }).catch(() => {}); }); } return a; };
  const suena = () => contexto()?.state === 'running';
  const decir = (l, desde = 0) => { try { fuente?.stop(); } catch { /* ya paró */ } fuente = null; const a = voces(); if (!a || !sonido || !suena() || !buf[l.id]) return; fuente = a.createBufferSource(); fuente.buffer = buf[l.id]; fuente.connect(volumen); fuente.start(0, desde); };
  const letrero = () => { bSon.textContent = !sonido ? 'Sonido: no' : trabado ? 'Toca y suena' : 'Sonido: sí'; bSon.setAttribute('aria-pressed', String(sonido)); bSon.classList.toggle('es-trabado', sonido && trabado); };
  const mudo = (m) => { peli.muted = m; };
  // Los navegadores suelen exigir un gesto antes de sonar: el primer toque, clic o tecla en cualquier parte lo destraba
  const destrabar = () => {
    if (!trabado || !sonido || salida) return false; trabado = false; letrero(); const a = contexto(); a?.resume();
    if (acto === 'peli') { mudo(false); if (!sinPeli && !acabo) peli.play().catch(() => {}); }
    else if (acto === 'saludo') { mudo(false); if (!sinPeli) peli.play().then(() => { if (acto === 'saludo') { peli.pause(); peli.currentTime = 0; } }).catch(() => {}); // iOS pide que el video también nazca de un gesto
      ambiente(true); const l = linea; if (l) { setTimeout(() => { if (linea === l && acto === 'saludo') { poner(l); decir(l); } }, 60); } }
    return true;
  };
  const probar = () => { trabado = sonido && !suena(); letrero(); if (sonido && !trabado && acto === 'saludo') ambiente(true); };

  /* ---------- Saludo ---------- */
  const siguiente = () => {
    const l = SALUDO[++i]; if (!l) { aPeli(); return; }
    poner(l); decir(l);
    if (l.fx) { const a = actores.claude, b = actores.codex; setTimeout(() => { saltarA(a, 900); chispas(...centro(a), [...FUEGO, '#E3342B', '#3BC47A'], 26, 230); if (l.fx === 'ambos') { saltarA(b, 980); chispas(...centro(b), [...HIELO, '#FFD25E'], 26, 230); } sonar('cohete'); }, 420); }
    piso();
  };

  /* ---------- Película ---------- */
  const aPeli = () => {
    acto = 'peli'; i = -1; linea = null; callar(); intro.dataset.acto = acto; dlg.classList.add('is-vacio'); dlg.dataset.q = 'nietzsche'; quien.textContent = ''; txt.textContent = ''; ambiente(false); try { fuente?.stop(); } catch { /* ya paró */ } piso();
    mudo(!sonido || trabado); peli.currentTime = 0;
    peli.play().catch((e) => { if (e.name !== 'NotAllowedError') return; trabado = sonido; mudo(true); letrero(); peli.play().catch(caer); });
  };
  const ahora = () => (sinPeli ? reloj : peli.currentTime);
  // Al llegar al final ya no se vuelve atrás: el botón se queda pase lo que pase con el video
  let acabo = false;
  const acabar = () => {
    if (acabo || acto !== 'peli') return; acabo = true; callar(); esperar(false); intro.classList.add('es-fin'); lista.forEach((a) => gesto(a, 'is-baila', 2000)); iniciar.focus({ preventScroll: true });
  };
  const esperar = (si) => intro.classList.toggle('es-espera', si);
  peli.addEventListener('ended', () => { acabar(); intro.classList.add('es-quieta'); }); // queda la última imagen, sin video debajo
  const correr = (dt) => {
    if (acabo) return;
    if (sinPeli) reloj += dt; const t = ahora(); if (!sinPeli && !document.hidden && t < FIN) { quieto = t === antes ? quieto + dt : 0; antes = t; esperar(quieto > 0.9); if (quieto > 8) caer(); } let k = -1; while (k + 1 < HISTORIA.length && HISTORIA[k + 1].a <= t) k++;
    if (k !== i) { i = k; if (k >= 0) { dlg.classList.remove('is-vacio'); poner(HISTORIA[k]); } }
    if (linea) { alHablar(t - linea.a); dlg.classList.toggle('is-vacio', !HISTORIA[k + 1] ? t > linea.a + linea.d + 0.8 : HISTORIA[k + 1].a - linea.a - linea.d > 5 && t > linea.a + linea.d + 2.2); } // solo se retira en los silencios largos
    if (t > FIN) acabar();
  };
  const saltarFrase = () => { if (acabo) return; const n = HISTORIA[i + 1]; if (!n) return; if (sinPeli) reloj = n.a; else peli.currentTime = n.a - 0.05; };
  // Sin video, o atascado 8 s por una conexión lenta: la historia sigue con subtítulos sobre las pinturas
  const caer = () => { if (!vivo || salida || sinPeli) return; reloj = acto === 'peli' ? peli.currentTime || 0 : 0; sinPeli = true; esperar(false); peli.pause(); intro.classList.add('sin-peli'); intro.classList.remove('con-peli'); if (acto === 'peli') cine?.escena(escena); };
  peli.addEventListener('error', caer);

  const hablar = (dt) => {
    if (acto === 'peli') { correr(dt); return; }
    if (acto !== 'saludo' || !linea) return; const s = (performance.now() - t0L) / 1000; alHablar(s); if (s > linea.d + 0.35) { if (!dlg.classList.contains('is-lista')) dlg.classList.add('is-lista'); if (s > linea.d + 0.6) siguiente(); }
  };
  const avanzar = () => { if (salida || i < 0) return; if (acto === 'saludo') siguiente(); else if (acto === 'peli') saltarFrase(); };

  /* ---------- Píldoras ---------- */
  const aPildoras = () => {
    if (acto === 'pildoras') return; callar(); try { fuente?.stop(); } catch { /* ya paró */ } peli.pause(); acto = 'pildoras'; intro.dataset.acto = acto; intro.classList.remove('es-fin', 'es-quieta'); cine?.escena('pildoras'); sonar('latigo');
    lista.forEach((a) => { gesto(a, ''); saltarA(a, 640); }); piso(); ambiente(false); setTimeout(() => pildoras[0].focus({ preventScroll: true }), 900);
  };
  const entrar = (b, conMusica) => {
    if (salida) return; salida = true; trabado = false; ambiente(false);
    session.set('jx-intro', '1'); session.set('jx-son', conMusica ? '1' : '0');
    cine?.elegir(conMusica ? -1 : 1);
    if (conMusica) { sonar('latigo'); dispatchEvent(new CustomEvent('jx:musica')); } // dentro del toque: el navegador lo permite
    buzz([20, 40, 60]); intro.dataset.mira = b.dataset.pil; b.classList.add('is-elegida'); peli.removeAttribute('src'); peli.load(); intro.classList.add('is-saliendo'); saltarA(lista[conMusica ? 0 : 1], 1100);
    setTimeout(() => { html.classList.remove('con-intro'); html.classList.add('saliendo-intro'); resto.forEach((n) => { n.inert = false; }); dispatchEvent(new CustomEvent('jx:intro')); }, 1500);
    setTimeout(() => { vivo = false; html.classList.remove('saliendo-intro'); cine?.tirar(); intro.remove(); removeEventListener('resize', medir); removeEventListener('keydown', tecla); }, 2500);
  };
  pildoras.forEach((b) => {
    const v = b.dataset.pil === 'roja' ? -1 : 1, act = actores[v < 0 ? 'claude' : 'codex'];
    const mirar = () => { if (!salida && acto === 'pildoras') { cine?.sobre(v); intro.dataset.mira = b.dataset.pil; } }, soltar = () => { if (!salida) { cine?.sobre(0); delete intro.dataset.mira; } };
    b.addEventListener('pointerenter', () => { mirar(); if (acto === 'pildoras') saltarA(act, 520); }); b.addEventListener('focus', () => { if (b.matches(':focus-visible')) mirar(); });
    b.addEventListener('pointerleave', soltar); b.addEventListener('blur', soltar); b.addEventListener('click', () => entrar(b, v < 0));
  });

  /* ---------- Controles ---------- */
  intro.addEventListener('pointermove', (e) => {
    cine?.mirar(e.clientX, e.clientY);
    lista.forEach((a) => { const dx = e.clientX - a.x, dy = e.clientY - (innerHeight - suelo - ancho * 0.4), d = Math.max(60, Math.hypot(dx, dy)); a.ojos.style.setProperty('--mx', `${(dx / d * ancho * 0.022).toFixed(1)}px`); a.ojos.style.setProperty('--my', `${(dy / d * ancho * 0.018).toFixed(1)}px`); });
  }, { passive: true });
  // el primer gesto destraba el sonido; tocar la pantalla nunca salta frases (para eso está la flecha)
  ['pointerdown', 'pointerup', 'keydown', 'touchend'].forEach((ev) => addEventListener(ev, (e) => { if (vivo && trabado && navigator.userActivation?.isActive !== false && !e.target.closest?.('[data-intro-son]')) destrabar(); }, true));
  $('[data-intro-sig]').addEventListener('click', avanzar);
  iniciar.addEventListener('click', () => { buzz([10, 30, 20]); aPildoras(); }); saltar.addEventListener('click', aPildoras);
  bSon.addEventListener('click', () => {
    if (trabado && sonido) { destrabar(); return; }
    sonido = !sonido; session.set('jx-son', sonido ? '1' : '0'); contexto()?.resume(); trabado = false; letrero(); mudo(!sonido); if (volumen) volumen.gain.value = sonido ? 1 : 0; ambiente(sonido && acto === 'saludo'); if (sonido && acto === 'saludo') sonar('brillo');
  });
  const tecla = (e) => {
    if (salida) return;
    if (e.key === 'Escape') { if (acto === 'pildoras') entrar(pildoras[1], false); else aPildoras(); }
    if (acto === 'pildoras') { if (e.key === 'ArrowLeft') pildoras[0].focus(); if (e.key === 'ArrowRight') pildoras[1].focus(); } else if ((e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') && !e.target.closest?.('button')) { e.preventDefault(); avanzar(); }
  };
  addEventListener('keydown', tecla);
  const medir = () => { cine?.medir(); piso(); }; addEventListener('resize', medir);

  peli.addEventListener('playing', () => { const f = $('[data-intro-final]'); if (acto === 'peli' && !f.src) f.src = `${PELI}final-${innerWidth < innerHeight * 0.85 ? 'v' : 'h'}.webp`; });
  peli.src = `${PELI}intro-${innerWidth < innerHeight * 0.85 ? 'v' : 'h'}.mp4?v=2`; peli.addEventListener('playing', () => intro.classList.add('con-peli'));
  session.set('jx-son', '1'); piso(); suelo = metaSuelo; letrero(); voces(); contexto()?.addEventListener('statechange', () => { if (vivo && trabado && suena() && acto === 'saludo') { probar(); if (linea) decir(linea, (performance.now() - t0L) / 1000); } }); setTimeout(() => { if (vivo && !salida) probar(); }, 450);
  document.addEventListener('visibilitychange', () => { if (!vivo || acto !== 'peli' || sinPeli || acabo) return; if (document.hidden) peli.pause(); else peli.play().catch(() => {}); });
  let prev = performance.now(), t0 = prev;
  const frame = (t) => {
    if (!vivo) return; requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - prev) / 1000); if (dt < 0.012) return; prev = t;
    if (acto === 'saludo' && i < 0 && t - t0 > 1500) siguiente();
    mover(dt); hablar(dt); try { if (cine?.perdido()) throw 0; if (acto !== 'peli' || !intro.classList.contains('con-peli')) cine?.pintar(dt); } catch { cine = null; intro.classList.remove('con-cine'); intro.classList.add('sin-cine'); } // si el equipo pierde el 3D, sigue en CSS
  };
  requestAnimationFrame(frame);
}
