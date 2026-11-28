// AJEDREZ JinfaX: juegas contra la máquina (5 niveles) y tu Elo se ajusta tras cada partida.
// El Elo es una estimación propia de JinfaX (no es Elo FIDE ni de Lichess) y se guarda en este dispositivo.
import { Chess } from 'chess.js';
import { $, $$, buzz, toast, local, escapeHTML, reduced } from './util.js';

export const BOTS = [
  { level: 1, name: 'Peón', elo: 400, desc: 'Mueve casi al azar' },
  { level: 2, name: 'Caballo', elo: 800, desc: 'Ve una jugada' },
  { level: 3, name: 'Alfil', elo: 1100, desc: 'Piensa dos jugadas' },
  { level: 4, name: 'Torre', elo: 1400, desc: 'Calcula cambios' },
  { level: 5, name: 'Reina', elo: 1700, desc: 'Busca a fondo' },
];
const KEY = 'jx-chess';
const fresh = () => ({ elo: 1000, games: 0, w: 0, d: 0, l: 0, hist: [1000] });
export function loadStats() { try { return { ...fresh(), ...JSON.parse(local.get(KEY) || '{}') }; } catch { return fresh(); } }
const saveStats = (s) => local.set(KEY, JSON.stringify(s));

// Piezas propias (SVG): blancas color hueso con trazo tinta, negras tinta con trazo cobre
const SHAPES = {
  p: '<circle cx="22.5" cy="13" r="5.2"/><path d="M22.5 18.5c-3.2 0-5.2 2.4-5.2 5.2 0 2 1 3.6 2.6 4.6-3.3 1.6-6.2 5-6.6 8.9h18.4c-.4-3.9-3.3-7.3-6.6-8.9 1.6-1 2.6-2.6 2.6-4.6 0-2.8-2-5.2-5.2-5.2z"/><path d="M11.5 37.2h22v2.6h-22z"/>',
  r: '<path d="M11 37h23v3H11zM13.5 34l1.5-13h15l1.5 13z"/><path d="M12 21h21v-8h-4.5v3.2h-4.2V13h-3.6v3.2h-4.2V13H12z"/><path d="M15 21h15" fill="none"/>',
  n: '<path d="M14 37.5h20c.4-8.6-1.6-15-6.2-19.7.9-2.3.8-4.2-.3-6.3-3.3 1-5.4 3-6.5 5.2-4.3.2-8.3 3.4-9.6 8.5l3.3 2.2 3.3-2.9c1 3.4-.3 7-4 13z"/><circle cx="21.5" cy="20.5" r="1.3" class="eye"/><path d="M12 37.5h22v2.4H12z"/>',
  b: '<circle cx="22.5" cy="9.5" r="2.6"/><path d="M15.2 30.5c0-6.5 3-12.2 7.3-17 4.3 4.8 7.3 10.5 7.3 17z"/><path d="M19.6 24.6l5.8-6.2" fill="none" class="cut"/><path d="M12.5 36.5c3.2-1.4 6.8-1.4 10-3.6 3.2 2.2 6.8 2.2 10 3.6v3h-20z"/>',
  q: '<path d="M10 18.5l4.4 14.5h16.2L35 18.5l-6.4 7.2-3.4-11.4-2.7 11.4-2.7-11.4-3.4 11.4z"/><circle cx="10" cy="17" r="2.2"/><circle cx="16.6" cy="12.6" r="2.2"/><circle cx="22.5" cy="11" r="2.2"/><circle cx="28.4" cy="12.6" r="2.2"/><circle cx="35" cy="17" r="2.2"/><path d="M13 33h19v3.4H13zM11.5 36.4h22v3.2h-22z"/>',
  k: '<path d="M22.5 5.5v8M19 9h7" fill="none" class="cross"/><path d="M13 32.5c-2.4-6.4.8-12.8 6.2-13.6 2-.3 3.3 1.1 3.3 3.1 0-2 1.3-3.4 3.3-3.1 5.4.8 8.6 7.2 6.2 13.6z"/><path d="M12.5 32.5h20v3.6h-20zM11 36.1h23v3.4H11z"/>',
};
const PIECES = `<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true">${Object.entries(SHAPES).map(([t, s]) => `<symbol id="pc-${t}" viewBox="0 0 45 45">${s}</symbol>`).join('')}</svg>`;
const pieceSVG = (p) => `<svg class="pc pc--${p.color}" aria-hidden="true"><use href="#pc-${p.type}"/></svg>`;
const NAMES = { p: 'peón', n: 'caballo', b: 'alfil', r: 'torre', q: 'dama', k: 'rey' };
const FILES = 'abcdefgh';

let worker = null;
const getWorker = () => worker || (worker = new Worker('/assets/js/chess-worker.js'));

export function mountChess(root) {
  if (!$('#pc-p')) document.body.insertAdjacentHTML('afterbegin', PIECES);
  const el = {
    setup: $('#chessSetup', root), play: $('#chessPlay', root), board: $('#board', root), over: $('#chessOver', root),
    elo: $('#chessElo', root), bots: $('#chessBots', root), color: $('#chessColor', root), moves: $('#chessMoves', root),
    botName: $('#chessBotName', root), botElo: $('#chessBotElo', root), think: $('#chessThink', root), you: $('#chessYou', root),
    capTop: $('#chessCapTop', root), capBot: $('#chessCapBot', root), status: $('#chessStatus', root), spark: $('#chessSpark', root),
  };
  let stats = loadStats(), bot = BOTS[1], side = 'w', game = null, sel = null, busy = false, reqId = 0, lastMove = null, ended = false;

  const renderStats = () => {
    el.elo.textContent = `Tu Elo: ${Math.round(stats.elo)}${stats.games < 5 ? ' (provisional)' : ''}`;
    $('#chessRec', root).textContent = `${stats.games} partidas · ${stats.w} ganadas · ${stats.d} tablas · ${stats.l} perdidas`;
    // mini gráfico de tu Elo
    const h = stats.hist.slice(-30), min = Math.min(...h) - 20, max = Math.max(...h) + 20, W = 220, H = 44;
    const pts = h.map((v, i) => `${(i / Math.max(1, h.length - 1)) * W},${H - ((v - min) / (max - min || 1)) * H}`).join(' ');
    el.spark.innerHTML = h.length > 1 ? `<polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>` : '';
    // nivel sugerido: el bot más cercano a tu Elo
    const sug = BOTS.reduce((a, b) => (Math.abs(b.elo - stats.elo) < Math.abs(a.elo - stats.elo) ? b : a));
    el.bots.innerHTML = BOTS.map((b) => `<button type="button" class="cbot${b.level === bot.level ? ' is-on' : ''}" data-level="${b.level}" aria-pressed="${b.level === bot.level}">
      <svg class="pc pc--b"><use href="#pc-${['p', 'n', 'b', 'r', 'q'][b.level - 1]}"/></svg><strong>${b.name}</strong><span>Elo ${b.elo}</span><small>${b.level === sug.level ? 'Recomendado' : b.desc}</small></button>`).join('');
  };

  const sqName = (r, c) => (side === 'w' ? `${FILES[c]}${8 - r}` : `${FILES[7 - c]}${r + 1}`);
  function draw(animate) {
    const legal = sel ? game.moves({ square: sel, verbose: true }) : [];
    const targets = new Map(legal.map((m) => [m.to, m]));
    const checkSq = game.inCheck() ? findKing(game.turn()) : null;
    let html = '';
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const sq = sqName(r, c), p = game.get(sq), dark = (r + c) % 2 === 1;
      const cls = ['csq', dark ? 'is-dark' : 'is-light', sel === sq && 'is-sel', lastMove && (lastMove.from === sq || lastMove.to === sq) && 'is-last', targets.has(sq) && (p ? 'is-cap' : 'is-dot'), checkSq === sq && 'is-check'].filter(Boolean).join(' ');
      const coordR = c === 0 ? `<i class="ccoord ccoord--r">${sq[1]}</i>` : '', coordF = r === 7 ? `<i class="ccoord ccoord--f">${sq[0]}</i>` : '';
      html += `<button type="button" class="${cls}" data-sq="${sq}" aria-label="${sq}${p ? `, ${NAMES[p.type]} ${p.color === 'w' ? 'blanco' : 'negro'}` : ''}">${coordR}${coordF}${p ? pieceSVG(p) : ''}</button>`;
    }
    el.board.innerHTML = html;
    if (animate && lastMove && !reduced) slide(lastMove);
    renderMoves(); renderCaptured();
  }
  const findKing = (color) => { for (const row of game.board()) for (const s of row) if (s && s.type === 'k' && s.color === color) return s.square; return null; };
  function slide(m) {
    const from = $(`[data-sq="${m.from}"]`, el.board), to = $(`[data-sq="${m.to}"]`, el.board), pc = to && $('.pc', to);
    if (!from || !pc) return;
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    pc.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.16,1,.3,1)' });
  }
  function renderMoves() {
    const h = game.history();
    let out = '';
    for (let i = 0; i < h.length; i += 2) out += `<li><b>${i / 2 + 1}.</b> ${escapeHTML(h[i])} ${h[i + 1] ? escapeHTML(h[i + 1]) : ''}</li>`;
    el.moves.innerHTML = out; el.moves.scrollLeft = el.moves.scrollWidth;
  }
  function renderCaptured() {
    const caps = { w: [], b: [] };
    game.history({ verbose: true }).forEach((m) => { if (m.captured) caps[m.color].push({ type: m.captured, color: m.color === 'w' ? 'b' : 'w' }); });
    const val = { p: 1, n: 3, b: 3, r: 5, q: 9 };
    const sum = (l) => l.reduce((s, p) => s + val[p.type], 0);
    const mine = caps[side], theirs = caps[side === 'w' ? 'b' : 'w'], diff = sum(mine) - sum(theirs);
    el.capBot.innerHTML = mine.map(pieceSVG).join('') + (diff > 0 ? `<em>+${diff}</em>` : '');
    el.capTop.innerHTML = theirs.map(pieceSVG).join('') + (diff < 0 ? `<em>+${-diff}</em>` : '');
  }
  const save = () => local.set(`${KEY}-game`, JSON.stringify({ pgn: game.pgn(), level: bot.level, side }));

  function start(color) {
    side = color === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : color;
    game = new Chess(); sel = null; lastMove = null; ended = false; busy = false;
    el.setup.hidden = true; el.over.hidden = true; el.play.hidden = false;
    el.botName.textContent = bot.name; el.botElo.textContent = `Elo ${bot.elo}`;
    el.you.textContent = `Tú · ${Math.round(stats.elo)}`;
    el.board.classList.toggle('is-black', side === 'b');
    draw(false); save();
    el.status.textContent = side === 'w' ? 'Juegas con blancas: tu turno' : 'Juegas con negras';
    if (game.turn() !== side) botMove();
    buzz(8);
  }
  function botMove() {
    busy = true; el.think.hidden = false; const id = ++reqId;
    const t0 = performance.now();
    const w = getWorker();
    w.onmessage = (e) => {
      if (e.data.id !== id || !game) return;
      const wait = Math.max(0, 450 - (performance.now() - t0)); // una pausa mínima para que se sienta natural
      setTimeout(() => {
        el.think.hidden = true; busy = false;
        if (!e.data.move) { checkEnd(); return; }
        lastMove = game.move(e.data.move); draw(true); save(); buzz(5);
        status(); checkEnd();
      }, wait);
    };
    w.onerror = () => { el.think.hidden = true; busy = false; toast('El motor no respondió. Toca "Nueva partida".'); };
    w.postMessage({ fen: game.fen(), level: bot.level, id });
  }
  const status = () => { el.status.textContent = game.inCheck() ? (game.turn() === side ? '¡Jaque! Protege a tu rey' : 'Jaque al rival') : game.turn() === side ? 'Tu turno' : `${bot.name} está pensando…`; };

  function finish(result, text) {
    ended = true;
    const exp = 1 / (1 + 10 ** ((bot.elo - stats.elo) / 400));
    const K = stats.games < 10 ? 40 : 24;
    const delta = Math.round(K * (result - exp));
    stats.elo = Math.max(100, stats.elo + delta); stats.games++;
    if (result === 1) stats.w++; else if (result === 0.5) stats.d++; else stats.l++;
    stats.hist.push(Math.round(stats.elo)); saveStats(stats); local.set(`${KEY}-game`, '');
    $('#chessOverTitle', root).textContent = result === 1 ? '¡Ganaste!' : result === 0.5 ? 'Tablas' : 'Perdiste';
    $('#chessOverText', root).textContent = text;
    $('#chessOverDelta', root).textContent = `${delta >= 0 ? '+' : ''}${delta} → Elo ${Math.round(stats.elo)}`;
    $('#chessOverDelta', root).className = `chess__delta ${delta >= 0 ? 'is-up' : 'is-down'}`;
    el.over.hidden = false; renderStats();
    buzz(result === 1 ? [20, 60, 20, 60, 40] : 30);
  }
  function checkEnd() {
    if (ended || !game.isGameOver()) return false;
    if (game.isCheckmate()) finish(game.turn() === side ? 0 : 1, game.turn() === side ? `Jaque mate de ${bot.name}.` : `Jaque mate a ${bot.name}.`);
    else finish(0.5, game.isStalemate() ? 'Ahogado: el rey no tiene jugadas.' : game.isThreefoldRepetition() ? 'Triple repetición.' : game.isInsufficientMaterial() ? 'Material insuficiente.' : 'Regla de los 50 movimientos.');
    return true;
  }
  function tryMove(to) {
    const opts = game.moves({ square: sel, verbose: true }).filter((m) => m.to === to);
    if (!opts.length) return false;
    const doMove = (promo) => {
      lastMove = game.move({ from: sel, to, promotion: promo }); sel = null; draw(true); save(); buzz(6);
      if (!checkEnd()) { status(); botMove(); }
    };
    if (opts.some((m) => m.promotion)) askPromotion(doMove); else doMove();
    return true;
  }
  function askPromotion(cb) {
    const box = $('#chessPromo', root);
    box.innerHTML = ['q', 'r', 'b', 'n'].map((t) => `<button type="button" data-p="${t}" aria-label="Coronar ${NAMES[t]}">${pieceSVG({ type: t, color: side })}</button>`).join('');
    box.hidden = false;
    box.onclick = (e) => { const b = e.target.closest('[data-p]'); if (!b) return; box.hidden = true; cb(b.dataset.p); };
  }

  el.board.addEventListener('click', (e) => {
    const b = e.target.closest('[data-sq]'); if (!b || busy || ended || !game || game.turn() !== side) return;
    const sq = b.dataset.sq, p = game.get(sq);
    if (sel && sel !== sq && tryMove(sq)) return;
    sel = p && p.color === side && sel !== sq ? sq : null;
    draw(false);
  });
  el.bots.addEventListener('click', (e) => {
    const b = e.target.closest('[data-level]'); if (!b) return;
    bot = BOTS[+b.dataset.level - 1]; renderStats(); buzz(5);
  });
  el.color.addEventListener('click', (e) => { const b = e.target.closest('[data-color]'); if (b) start(b.dataset.color); });
  root.addEventListener('click', (e) => {
    const a = e.target.closest('[data-chess]'); if (!a) return;
    const act = a.dataset.chess;
    if (act === 'new' || act === 'levels') { if (game && !ended && game.history().length > 1 && act === 'new' && !confirm('¿Abandonar esta partida? Cuenta como derrota.')) return; if (game && !ended && game.history().length > 1) finish(0, 'Abandonaste la partida.'); el.over.hidden = true; el.play.hidden = true; el.setup.hidden = false; game = null; reqId++; renderStats(); }
    if (act === 'again') start(side);
    if (act === 'resign' && game && !ended) { if (confirm('¿Rendirte? Cuenta como derrota.')) { reqId++; el.think.hidden = true; busy = false; finish(0, 'Te rendiste.'); } }
    if (act === 'undo' && game && !ended && !busy) { if (game.history().length >= 2) { game.undo(); if (game.turn() !== side) game.undo(); lastMove = null; sel = null; draw(false); save(); status(); toast('Jugada deshecha'); } }
  });

  renderStats();
  // Retomar una partida a medias
  try {
    const g = JSON.parse(local.get(`${KEY}-game`) || 'null');
    if (g && g.pgn !== undefined) {
      bot = BOTS[(g.level || 2) - 1]; side = g.side || 'w';
      game = new Chess(); if (g.pgn) game.loadPgn(g.pgn);
      if (!game.isGameOver()) {
        el.setup.hidden = true; el.play.hidden = false;
        el.botName.textContent = bot.name; el.botElo.textContent = `Elo ${bot.elo}`; el.you.textContent = `Tú · ${Math.round(stats.elo)}`;
        el.board.classList.toggle('is-black', side === 'b'); draw(false); status();
        if (game.turn() !== side) botMove();
      } else game = null;
    }
  } catch { game = null; }
  return () => { reqId++; if (worker) { worker.onmessage = null; } };
}
