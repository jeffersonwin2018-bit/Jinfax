// QUIZ DE CULTURA: 10 preguntas, 15 s cada una, puntos por rapidez y racha, nota sobre 20
// y registro de la participación con nombre de usuario (api/quiz.js → tabla quiz_results en Neon).
import { $, $$, buzz, toast, local, escapeHTML, reduced } from './util.js';

const SEG = 15; // segundos por pregunta
const N = 10;   // preguntas por partida
const CATS = {
  mixto: 'Mixto', historia: 'Historia', arte: 'Arte', musica: 'Música', filosofia: 'Filosofía',
  ciencia: 'Ciencia', geografia: 'Geografía', cine: 'Cine',
};
// [pregunta, respuesta correcta, ...incorrectas]
const BANCO = {
  historia: [
    ['¿En qué año llegó Cristóbal Colón a América?', '1492', '1500', '1519', '1453'],
    ['¿Qué Inca fue capturado por Pizarro en Cajamarca en 1532?', 'Atahualpa', 'Huáscar', 'Manco Inca', 'Túpac Amaru'],
    ['¿En qué año proclamó San Martín la independencia del Perú?', '1821', '1810', '1824', '1879'],
    ['¿Qué muro cayó en 1989 y reunió a un país dividido?', 'El Muro de Berlín', 'El Muro de Adriano', 'La Gran Muralla', 'El Muro de las Lamentaciones'],
    ['¿Qué civilización construyó Machu Picchu?', 'Los incas', 'Los moches', 'Los nazcas', 'Los chavín'],
    ['¿Quién fue el primer emperador de Roma?', 'Augusto', 'Julio César', 'Nerón', 'Trajano'],
    ['¿En qué año terminó la Segunda Guerra Mundial?', '1945', '1939', '1944', '1950'],
    ['¿Qué batalla de 1824 selló la independencia de Sudamérica?', 'Ayacucho', 'Junín', 'Boyacá', 'Pichincha'],
    ['¿Quién fue la primera persona en pisar la Luna?', 'Neil Armstrong', 'Yuri Gagarin', 'Buzz Aldrin', 'John Glenn'],
    ['¿Qué revolución comenzó con la toma de la Bastilla en 1789?', 'La Revolución francesa', 'La Revolución rusa', 'La Revolución industrial', 'La Revolución inglesa'],
  ],
  arte: [
    ['¿Quién pintó la Mona Lisa?', 'Leonardo da Vinci', 'Miguel Ángel', 'Rafael', 'Botticelli'],
    ['¿Quién pintó «La noche estrellada»?', 'Vincent van Gogh', 'Claude Monet', 'Paul Gauguin', 'Paul Cézanne'],
    ['¿Quién esculpió el David de mármol de Florencia (1504)?', 'Miguel Ángel', 'Donatello', 'Bernini', 'Rodin'],
    ['«El grito» es obra de…', 'Edvard Munch', 'Gustav Klimt', 'Vasili Kandinski', 'Francisco de Goya'],
    ['¿Qué artista español cofundó el cubismo?', 'Pablo Picasso', 'Salvador Dalí', 'Joan Miró', 'Diego Velázquez'],
    ['¿En qué museo se exhibe la Venus de Milo?', 'El Louvre, en París', 'El Museo Británico', 'El Prado', 'Los Museos Vaticanos'],
    ['¿Quién pintó los relojes blandos de «La persistencia de la memoria»?', 'Salvador Dalí', 'René Magritte', 'Max Ernst', 'Joan Miró'],
    ['¿Quién pintó el techo de la Capilla Sixtina?', 'Miguel Ángel', 'Rafael', 'Leonardo da Vinci', 'Caravaggio'],
    ['¿Quién pintó «Las meninas»?', 'Diego Velázquez', 'Francisco de Goya', 'El Greco', 'Bartolomé Murillo'],
    ['¿Qué pintora mexicana es famosa por sus autorretratos?', 'Frida Kahlo', 'Remedios Varo', 'Leonora Carrington', 'Tamara de Lempicka'],
  ],
  musica: [
    ['¿Cuál es el álbum más vendido de la historia, lanzado por Michael Jackson en 1982?', 'Thriller', 'Bad', 'Off the Wall', 'Dangerous'],
    ['¿Qué paso de baile hizo famoso Michael Jackson en 1983?', 'El moonwalk', 'El twist', 'El robot', 'El breakdance'],
    ['¿Qué compositor escribió la Novena Sinfonía estando casi sordo?', 'Beethoven', 'Mozart', 'Bach', 'Chopin'],
    ['¿De qué país es la banda Soda Stereo?', 'Argentina', 'Chile', 'Uruguay', 'México'],
    ['¿Quién compuso «Las cuatro estaciones»?', 'Antonio Vivaldi', 'Johann Sebastian Bach', 'Georg Friedrich Händel', 'Joseph Haydn'],
    ['¿Cuántas teclas tiene un piano estándar?', '88', '76', '61', '96'],
    ['¿Qué banda británica grabó el álbum «Abbey Road»?', 'The Beatles', 'The Rolling Stones', 'Queen', 'Pink Floyd'],
    ['¿Qué género nació en Jamaica y popularizó Bob Marley?', 'Reggae', 'Salsa', 'Bossa nova', 'Cumbia'],
    ['¿Cuántas cuerdas tiene una guitarra clásica?', '6', '4', '7', '12'],
    ['¿Qué instrumento tocaba Frédéric Chopin?', 'El piano', 'El violín', 'El chelo', 'El órgano'],
  ],
  filosofia: [
    ['¿Quién escribió «Así habló Zaratustra»?', 'Friedrich Nietzsche', 'Immanuel Kant', 'Arthur Schopenhauer', 'G. W. F. Hegel'],
    ['¿De quién es la frase «Pienso, luego existo»?', 'René Descartes', 'Baruch Spinoza', 'John Locke', 'David Hume'],
    ['¿Quién fue el maestro de Platón?', 'Sócrates', 'Aristóteles', 'Pitágoras', 'Heráclito'],
    ['¿Qué filósofo fue tutor de Alejandro Magno?', 'Aristóteles', 'Platón', 'Sócrates', 'Diógenes'],
    ['«Solo sé que no sé nada» se atribuye a…', 'Sócrates', 'Platón', 'Confucio', 'Epicuro'],
    ['¿Qué filósofo escribió «La República»?', 'Platón', 'Aristóteles', 'Cicerón', 'Tomás Moro'],
    ['Séneca y Marco Aurelio son figuras de qué escuela?', 'El estoicismo', 'El epicureísmo', 'El cinismo', 'El escepticismo'],
    ['¿Quién popularizó la idea de que «el hombre es un lobo para el hombre»?', 'Thomas Hobbes', 'Jean-Jacques Rousseau', 'John Locke', 'Nicolás Maquiavelo'],
    ['¿Quién escribió «El príncipe»?', 'Nicolás Maquiavelo', 'Thomas Hobbes', 'Dante Alighieri', 'Erasmo de Róterdam'],
    ['¿Quién escribió la frase «Dios ha muerto»?', 'Friedrich Nietzsche', 'Jean-Paul Sartre', 'Karl Marx', 'Albert Camus'],
  ],
  ciencia: [
    ['¿Cuál es el planeta más grande del sistema solar?', 'Júpiter', 'Saturno', 'Neptuno', 'La Tierra'],
    ['¿Cuál es el símbolo químico del oro?', 'Au', 'Ag', 'Or', 'Go'],
    ['¿Quién formuló la teoría de la relatividad?', 'Albert Einstein', 'Isaac Newton', 'Nikola Tesla', 'Stephen Hawking'],
    ['¿Cuántos huesos tiene el cuerpo humano adulto?', '206', '186', '226', '212'],
    ['¿A qué velocidad viaja aproximadamente la luz?', '300 000 km/s', '30 000 km/s', '3 000 000 km/s', '150 000 km/s'],
    ['¿Qué gas absorben las plantas para hacer la fotosíntesis?', 'Dióxido de carbono', 'Oxígeno', 'Nitrógeno', 'Helio'],
    ['¿Qué planeta es conocido como el planeta rojo?', 'Marte', 'Venus', 'Mercurio', 'Júpiter'],
    ['¿Quién propuso la evolución por selección natural?', 'Charles Darwin', 'Gregor Mendel', 'Louis Pasteur', 'Jean-Baptiste Lamarck'],
    ['¿Cuál es el órgano más grande del cuerpo humano?', 'La piel', 'El hígado', 'El cerebro', 'Los pulmones'],
    ['¿Qué sustancia es H₂O?', 'El agua', 'El peróxido', 'La sal', 'El hidrógeno'],
  ],
  geografia: [
    ['¿Cuál es el río más caudaloso del mundo?', 'El Amazonas', 'El Nilo', 'El Misisipi', 'El Yangtsé'],
    ['¿Cuál es la capital de Australia?', 'Canberra', 'Sídney', 'Melbourne', 'Perth'],
    ['¿Qué lago navegable, compartido por Perú y Bolivia, es de los más altos del mundo?', 'El Titicaca', 'El Poopó', 'El Junín', 'El Maracaibo'],
    ['¿Cuál es la montaña más alta del mundo?', 'El Everest', 'El K2', 'El Aconcagua', 'El Kilimanjaro'],
    ['¿Cuál es la montaña más alta de América?', 'El Aconcagua', 'El Huascarán', 'El Chimborazo', 'El Denali'],
    ['¿Qué volcán es el símbolo de Arequipa?', 'El Misti', 'El Cotopaxi', 'El Popocatépetl', 'El Villarrica'],
    ['¿Cuál es el desierto no polar más árido del mundo?', 'Atacama', 'Sahara', 'Gobi', 'Kalahari'],
    ['¿Cuál es el océano más grande?', 'El Pacífico', 'El Atlántico', 'El Índico', 'El Ártico'],
    ['¿Cuál es la capital de Japón?', 'Tokio', 'Kioto', 'Osaka', 'Seúl'],
    ['¿Qué país tiene más habitantes desde 2023?', 'India', 'China', 'Estados Unidos', 'Indonesia'],
  ],
  cine: [
    ['¿Quién dirigió «Pulp Fiction»?', 'Quentin Tarantino', 'Martin Scorsese', 'Guy Ritchie', 'Robert Rodríguez'],
    ['En «Matrix», ¿qué pastilla elige Neo?', 'La roja', 'La azul', 'La verde', 'Ninguna'],
    ['¿Qué actor enfrenta al Depredador en la película de 1987?', 'Arnold Schwarzenegger', 'Sylvester Stallone', 'Bruce Willis', 'Jean-Claude Van Damme'],
    ['¿Quién dirigió «Alien, el octavo pasajero» (1979)?', 'Ridley Scott', 'James Cameron', 'Steven Spielberg', 'John Carpenter'],
    ['¿Quién dirigió «Titanic» (1997)?', 'James Cameron', 'Steven Spielberg', 'Ron Howard', 'Peter Jackson'],
    ['¿Quién dirigió «El club de la pelea»?', 'David Fincher', 'Christopher Nolan', 'Martin Scorsese', 'Stanley Kubrick'],
    ['¿En qué saga se dice «Que la Fuerza te acompañe»?', 'Star Wars', 'Star Trek', 'Dune', 'Avatar'],
    ['¿Quién interpretó al Joker en «The Dark Knight» (2008)?', 'Heath Ledger', 'Joaquin Phoenix', 'Jack Nicholson', 'Jared Leto'],
    ['¿Qué estudio japonés hizo «El viaje de Chihiro»?', 'Studio Ghibli', 'Toei Animation', 'Madhouse', 'Pixar'],
    ['¿Quién dirigió «Origen» (Inception)?', 'Christopher Nolan', 'Denis Villeneuve', 'Ridley Scott', 'Darren Aronofsky'],
  ],
};

const mezclar = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const titulo = (nota) => (nota >= 20 ? ['Leyenda del saber', 'Perfecto. Nada se te escapa.']
  : nota >= 17 ? ['Erudito', 'Cultura de biblioteca antigua.']
    : nota >= 14 ? ['Sabio en formación', 'Vas por muy buen camino.']
      : nota >= 11 ? ['Aprobado con estilo', 'Pasaste. La próxima, por más.']
        : nota >= 6 ? ['Curioso', 'Hay base. Otra vuelta y sube.']
          : ['Recién llegado', 'Todo sabio empezó así. ¡Otra!']);

// sonidos cortos sintetizados (sin archivos)
let actx = null;
function tono(tipo) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
    o.connect(g); g.connect(actx.destination);
    if (tipo === 'ok') { o.type = 'triangle'; o.frequency.setValueAtTime(660, t); o.frequency.setValueAtTime(990, t + 0.08); }
    else if (tipo === 'mal') { o.type = 'sawtooth'; o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.25); }
    else { o.type = 'sine'; o.frequency.setValueAtTime(880, t); }
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(tipo === 'mal' ? 0.08 : 0.12, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + (tipo === 'mal' ? 0.3 : 0.22));
    o.start(t); o.stop(t + 0.32);
  } catch { /* sin audio */ }
}

const fecha = (iso) => { try { return new Date(iso).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' }); } catch { return ''; } };

export function mountQuiz(el) {
  const off = [];
  let timer = 0, raf = 0;
  const pantalla = (html) => { el.innerHTML = html; el.classList.remove('is-in'); void el.offsetWidth; el.classList.add('is-in'); };
  let cat = local.get('jx-quiz-cat') || 'mixto';
  if (!CATS[cat]) cat = 'mixto';

  /* ---------- Ranking ---------- */
  const rankingHTML = (d, yo) => {
    if (!d || !d.top?.length) return '<p class="qz-rank__vacio">Aún no hay nadie en el ranking. ¡Sé el primero!</p>';
    return `<ol class="qz-rank__lista">${d.top.map((r, i) => `
      <li class="${yo && r.name === yo.name && r.score === yo.score ? 'is-yo' : ''}" style="--i:${i}">
        <span class="qz-rank__pos">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</span>
        <span class="qz-rank__n">${escapeHTML(r.name)}<small>${CATS[r.category] || 'Mixto'} · ${r.correct}/${r.total} · ${fecha(r.created_at)}</small></span>
        <b>${Number(r.grade).toFixed(1).replace('.0', '')}<small>/20</small></b>
        <span class="qz-rank__pts">${r.score} pts</span>
      </li>`).join('')}</ol><p class="qz-rank__total">${d.total} participación${d.total === 1 ? '' : 'es'} registrada${d.total === 1 ? '' : 's'}</p>`;
  };
  const cargarRanking = async (yo) => {
    const box = $('[data-qz-rank]', el); if (!box) return;
    try {
      const r = await fetch('/api/quiz/', { cache: 'no-store' });
      const d = await r.json();
      if (box.isConnected) box.innerHTML = rankingHTML(d, yo);
    } catch { if (box.isConnected) box.innerHTML = '<p class="qz-rank__vacio">El ranking no cargó. Inténtalo en un rato.</p>'; }
  };

  /* ---------- Inicio ---------- */
  const inicio = () => {
    const nombre = local.get('jx-quiz-name') || '';
    const mejor = local.get('jx-quiz-best');
    pantalla(`
      <div class="qz-inicio">
        <div class="qz-hero">
          <span class="qz-hero__k">// quiz de cultura</span>
          <h4>¿Cuánto <em>sabes</em> de verdad?</h4>
          <p>${N} preguntas · ${SEG} s cada una · más rápido, más puntos · 3 seguidas activan la racha</p>
        </div>
        <label class="qz-campo"><span>Tu nombre de usuario</span>
          <input data-qz-nombre type="text" maxlength="20" autocomplete="nickname" placeholder="Ej. jinfax_fan" value="${escapeHTML(nombre)}">
        </label>
        <div class="qz-cats" role="radiogroup" aria-label="Categoría">${Object.entries(CATS).map(([k, v]) => `<button type="button" class="chip" role="radio" data-qz-cat="${k}" aria-checked="${k === cat}" aria-pressed="${k === cat}">${v}</button>`).join('')}</div>
        <button class="qz-go" type="button" data-qz-go><span>Empezar</span><svg><use href="#i-play"/></svg></button>
        ${mejor ? `<p class="qz-mejor">Tu mejor nota en este dispositivo: <b>${mejor}/20</b></p>` : ''}
      </div>
      <section class="qz-rank"><h5>Ranking del quiz</h5><div data-qz-rank><p class="qz-rank__vacio">Cargando…</p></div></section>`);
    $$('[data-qz-cat]', el).forEach((b) => b.addEventListener('click', () => {
      cat = b.dataset.qzCat; local.set('jx-quiz-cat', cat);
      $$('[data-qz-cat]', el).forEach((x) => { const s = x === b; x.setAttribute('aria-checked', String(s)); x.setAttribute('aria-pressed', String(s)); });
      buzz(5);
    }));
    const input = $('[data-qz-nombre]', el);
    const go = () => {
      const n = input.value.replace(/\s+/g, ' ').trim();
      if (n.length < 2) { input.focus(); input.closest('.qz-campo').classList.add('is-error'); toast('Escribe tu nombre para registrar tu nota'); return; }
      local.set('jx-quiz-name', n.slice(0, 20));
      partida(n.slice(0, 20));
    };
    $('[data-qz-go]', el).addEventListener('click', go);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    input.addEventListener('input', () => input.closest('.qz-campo').classList.remove('is-error'));
    cargarRanking();
  };

  /* ---------- Partida ---------- */
  const partida = (nombre) => {
    const pool = cat === 'mixto' ? Object.values(BANCO).flat() : BANCO[cat];
    const preguntas = mezclar(pool).slice(0, N).map(([q, ok, ...malas]) => ({ q, ok, ops: mezclar([ok, ...malas]) }));
    let k = 0, puntos = 0, aciertos = 0, racha = 0, mejorRacha = 0;

    const pregunta = () => {
      const p = preguntas[k];
      pantalla(`
        <div class="qz-juego">
          <div class="qz-top">
            <span class="qz-num">${String(k + 1).padStart(2, '0')}<small>/${N}</small></span>
            <div class="qz-prog"><i style="transform:scaleX(${k / N})"></i></div>
            <span class="qz-pts" data-qz-pts>${puntos}<small>pts</small></span>
          </div>
          <div class="qz-mid">
            <svg class="qz-reloj" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><circle class="qz-reloj__arco" data-qz-arco cx="22" cy="22" r="19"/></svg>
            <span class="qz-seg" data-qz-seg>${SEG}</span>
            <span class="qz-racha${racha >= 3 ? ' is-on' : ''}" data-qz-racha>🔥 x${racha >= 5 ? 2 : 1.5}</span>
          </div>
          <p class="qz-cat">${CATS[cat]}</p>
          <h4 class="qz-q">${escapeHTML(p.q)}</h4>
          <div class="qz-ops">${p.ops.map((o, i) => `<button type="button" class="qz-op" data-qz-op="${i}" style="--i:${i}"><kbd>${'ABCD'[i]}</kbd><span>${escapeHTML(o)}</span></button>`).join('')}</div>
        </div>`);
      const arco = $('[data-qz-arco]', el), segEl = $('[data-qz-seg]', el);
      const t0 = performance.now();
      let hecho = false;
      const LARGO = 2 * Math.PI * 19;
      arco.style.strokeDasharray = LARGO;
      const tick = () => {
        const pasado = (performance.now() - t0) / 1000, queda = Math.max(0, SEG - pasado);
        arco.style.strokeDashoffset = String(LARGO * (1 - queda / SEG));
        segEl.textContent = Math.ceil(queda);
        el.classList.toggle('is-apurado', queda < 5);
        if (queda <= 0) { responder(-1, 0); return; }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      const responder = (i, queda) => {
        if (hecho) return; hecho = true;
        cancelAnimationFrame(raf); el.classList.remove('is-apurado');
        const botones = $$('.qz-op', el);
        const iOk = p.ops.indexOf(p.ok);
        botones.forEach((b) => { b.disabled = true; });
        botones[iOk].classList.add('is-ok');
        if (i === iOk) {
          racha += 1; mejorRacha = Math.max(mejorRacha, racha); aciertos += 1;
          const mult = racha >= 5 ? 2 : racha >= 3 ? 1.5 : 1;
          const gana = Math.round((100 + 100 * (queda / SEG)) * mult);
          puntos += gana;
          const f = document.createElement('span'); f.className = 'qz-flota'; f.textContent = `+${gana}${mult > 1 ? ` 🔥x${mult}` : ''}`;
          botones[i].append(f);
          $('[data-qz-pts]', el).innerHTML = `${puntos}<small>pts</small>`;
          const rEl = $('[data-qz-racha]', el); rEl.textContent = `🔥 x${racha >= 5 ? 2 : 1.5}`; rEl.classList.toggle('is-on', racha >= 3);
          tono('ok'); buzz(12);
        } else {
          racha = 0;
          if (i >= 0) botones[i].classList.add('is-mal'); else el.querySelector('.qz-q').classList.add('is-tiempo');
          tono('mal'); buzz([30, 40, 30]);
        }
        timer = setTimeout(() => { k += 1; if (k < N) pregunta(); else final(); }, i === iOk ? 1100 : 1700);
      };
      $$('.qz-op', el).forEach((b) => b.addEventListener('click', () => responder(+b.dataset.qzOp, Math.max(0, SEG - (performance.now() - t0) / 1000))));
      teclas = (e) => {
        const m = { a: 0, b: 1, c: 2, d: 3, 1: 0, 2: 1, 3: 2, 4: 3 }[e.key.toLowerCase()];
        if (m != null && !e.target.closest('input')) responder(m, Math.max(0, SEG - (performance.now() - t0) / 1000));
      };
    };

    const final = () => {
      teclas = null;
      const nota = Math.round((aciertos / N) * 200) / 10;
      const [t, frase] = titulo(nota);
      const mejor = Number(local.get('jx-quiz-best') || 0);
      if (nota > mejor) local.set('jx-quiz-best', String(nota));
      dispatchEvent(new CustomEvent('jx:quiz', { detail: nota }));
      pantalla(`
        <div class="qz-final${nota >= 11 ? ' is-aprobado' : ''}">
          <span class="qz-hero__k">// calificación de ${escapeHTML(nombre)}</span>
          <div class="qz-nota"><b data-qz-nota>0</b><small>/20</small></div>
          <h4>${t}</h4>
          <p>${frase}</p>
          <ul class="qz-datos">
            <li><b>${aciertos}/${N}</b><span>aciertos</span></li>
            <li><b>${puntos}</b><span>puntos</span></li>
            <li><b>${mejorRacha}</b><span>mejor racha</span></li>
          </ul>
          <p class="qz-registro" data-qz-reg><i class="qz-spin"></i>Registrando tu participación…</p>
          <div class="qz-acc">
            <button class="qz-go" type="button" data-qz-otra><span>Jugar otra vez</span><svg><use href="#i-refresh"/></svg></button>
            <button class="qz-sec" type="button" data-qz-share><svg><use href="#i-share"/></svg>Compartir</button>
          </div>
        </div>
        <section class="qz-rank"><h5>Ranking del quiz</h5><div data-qz-rank><p class="qz-rank__vacio">Cargando…</p></div></section>`);
      // la nota sube como un contador
      const nEl = $('[data-qz-nota]', el), t0 = performance.now();
      const sube = () => {
        const p = Math.min(1, (performance.now() - t0) / 1200), e = 1 - (1 - p) ** 3;
        nEl.textContent = (nota * e).toFixed(nota % 1 ? 1 : 0);
        if (p < 1) raf = requestAnimationFrame(sube);
      };
      raf = requestAnimationFrame(sube);
      if (nota >= 14 && !reduced) chispas(el);
      $('[data-qz-otra]', el).addEventListener('click', () => partida(nombre));
      $('[data-qz-share]', el).addEventListener('click', async () => {
        const txt = `Saqué ${nota}/20 (${t}) en el quiz de cultura de JinfaX. ¿Me superas?`;
        try { if (navigator.share) { await navigator.share({ text: txt, url: `${location.origin}/baje-de-pepa/` }); return; } } catch { return; }
        try { await navigator.clipboard.writeText(`${txt} ${location.origin}/baje-de-pepa/`); toast('Copiado. Pégalo donde quieras ✦'); } catch { toast(txt); }
      });
      const yo = { name: nombre, score: puntos };
      fetch('/api/quiz/', {
        method: 'POST', headers: { 'content-type': 'application/json', 'x-jx': '1' },
        body: JSON.stringify({ name: nombre, score: puntos, correct: aciertos, total: N, category: cat }),
      }).then((r) => r.json().then((d) => ({ r, d }))).then(({ r, d }) => {
        const reg = $('[data-qz-reg]', el); if (!reg) return;
        if (r.ok && d.ok) { reg.innerHTML = `<svg><use href="#i-heart"/></svg>Registrado como <b>${escapeHTML(nombre)}</b> · puesto <b>#${d.puesto}</b>`; reg.classList.add('is-ok'); }
        else { reg.textContent = d.error || 'No se pudo registrar esta vez.'; reg.classList.add('is-error'); }
        cargarRanking(yo);
      }).catch(() => {
        const reg = $('[data-qz-reg]', el); if (reg) { reg.textContent = 'Sin conexión: tu nota no se registró.'; reg.classList.add('is-error'); }
        cargarRanking(yo);
      });
    };
    pregunta();
  };

  let teclas = null;
  const onKey = (e) => teclas?.(e);
  addEventListener('keydown', onKey);
  off.push(() => removeEventListener('keydown', onKey), () => { clearTimeout(timer); cancelAnimationFrame(raf); });
  inicio();
  return () => off.forEach((f) => f());
}

function chispas(el) {
  const cols = ['#E99B63', '#6FAE8C', '#EDEAE3', '#FFD36B'];
  const box = el.querySelector('.qz-nota');
  for (let i = 0; i < 34; i++) {
    const s = document.createElement('i'); s.className = 'qz-chispa';
    s.style.background = cols[i % cols.length];
    box.append(s);
    const a = Math.random() * Math.PI * 2, d = 70 + Math.random() * 120;
    s.animate([
      { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d + 60}px)) rotate(${Math.random() * 540}deg) scale(.6)`, opacity: 0 },
    ], { duration: 900 + Math.random() * 700, easing: 'cubic-bezier(.16,1,.3,1)', delay: 600 }).onfinish = () => s.remove();
  }
}
