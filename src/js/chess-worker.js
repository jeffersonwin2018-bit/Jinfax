// Motor de ajedrez de JinfaX (Web Worker): negamax con poda alfa-beta, quiescencia y orden de jugadas.
// Cinco niveles con Elo aproximado. Usa chess.js (licencia BSD-2) para las reglas.
import { Chess } from 'chess.js';

const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
// Tablas de posición (perspectiva de las blancas, fila 8 primero) — valores clásicos simplificados
const PST = {
  p: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
  n: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
  b: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
  r: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
  q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
  k: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
  ke: [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50],
};
const MATE = 100000;

function evaluate(game) {
  // Puntaje desde la perspectiva del bando que mueve
  const b = game.board();
  let score = 0, majors = 0;
  for (const row of b) for (const sq of row) if (sq && sq.type !== 'p' && sq.type !== 'k') majors += VAL[sq.type];
  const endgame = majors <= 1600;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = b[r][c]; if (!sq) continue;
      const t = sq.type === 'k' && endgame ? 'ke' : sq.type;
      const idx = sq.color === 'w' ? r * 8 + c : (7 - r) * 8 + c;
      const v = VAL[sq.type] + PST[t][idx];
      score += sq.color === 'w' ? v : -v;
    }
  }
  return game.turn() === 'w' ? score : -score;
}

const order = (moves) => moves.sort((a, b) => ((b.captured ? VAL[b.captured] * 10 - VAL[b.piece] : 0) + (b.promotion ? 800 : 0)) - ((a.captured ? VAL[a.captured] * 10 - VAL[a.piece] : 0) + (a.promotion ? 800 : 0)));

let nodes = 0, deadline = Infinity, aborted = false, ticks = 0;
const timeUp = () => { if ((++ticks & 127) === 0 && performance.now() > deadline) aborted = true; return aborted; };
function quiesce(game, alpha, beta, depth) {
  nodes++;
  if (timeUp()) return 0;
  const stand = evaluate(game);
  if (stand >= beta) return beta;
  if (alpha < stand) alpha = stand;
  if (depth <= 0) return alpha;
  const caps = order(game.moves({ verbose: true }).filter((m) => m.captured || m.promotion));
  for (const m of caps) {
    game.move(m);
    const s = -quiesce(game, -beta, -alpha, depth - 1);
    game.undo();
    if (aborted) return 0;
    if (s >= beta) return beta;
    if (s > alpha) alpha = s;
  }
  return alpha;
}
function negamax(game, depth, alpha, beta, ply, qdepth) {
  if (timeUp()) return 0;
  nodes++;
  if (game.isCheckmate()) return -MATE + ply;
  if (game.isDraw() || game.isStalemate()) return 0;
  if (depth === 0) return qdepth ? quiesce(game, alpha, beta, qdepth) : evaluate(game);
  let best = -Infinity;
  for (const m of order(game.moves({ verbose: true }))) {
    game.move(m);
    const s = -negamax(game, depth - 1, -beta, -alpha, ply + 1, qdepth);
    game.undo();
    if (aborted) return 0;
    if (s > best) best = s;
    if (s > alpha) alpha = s;
    if (alpha >= beta) break;
  }
  return best;
}
function searchRoot(game, depth, qdepth, noise) {
  const moves = order(game.moves({ verbose: true }));
  let best = null, bestScore = -Infinity, alpha = -Infinity;
  for (const m of moves) {
    game.move(m);
    let s = -negamax(game, depth - 1, -Infinity, noise ? Infinity : -alpha, 1, qdepth);
    game.undo();
    if (aborted) return null;
    if (noise && Math.abs(s) < MATE - 1000) s += (Math.random() * 2 - 1) * noise; // el ruido nunca toca los mates
    if (s > bestScore) { bestScore = s; best = m; }
    if (s > alpha) alpha = s;
  }
  return best && { move: best, score: bestScore };
}

// Niveles: profundidad, quiescencia, ruido (centipeones) y tiempo máximo
const LEVELS = {
  1: { rand: true },
  2: { depth: 1, q: 0, noise: 90, time: 800 },
  3: { depth: 2, q: 2, noise: 35, time: 1500 },
  4: { depth: 3, q: 3, noise: 12, time: 2200 },
  5: { depth: 5, q: 4, noise: 0, time: 3200 },
};

self.onmessage = (e) => {
  const { fen, level, id } = e.data;
  const game = new Chess(fen);
  const L = LEVELS[level] || LEVELS[3];
  const moves = game.moves({ verbose: true });
  if (!moves.length) { self.postMessage({ id, move: null }); return; }
  let pick;
  if (L.rand) {
    const caps = moves.filter((m) => m.captured);
    pick = caps.length && Math.random() < 0.6 ? caps[Math.floor(Math.random() * caps.length)] : moves[Math.floor(Math.random() * moves.length)];
  } else {
    const start = performance.now(); deadline = start + L.time; nodes = 0;
    let found = null;
    for (let d = 1; d <= L.depth; d++) { // profundización iterativa: siempre hay una jugada lista
      aborted = false;
      const r = searchRoot(game, d, L.q, L.noise);
      if (aborted || !r) break;
      found = r;
      if (Math.abs(r.score) > MATE - 100) break;
    }
    pick = (found && found.move) || moves[0];
  }
  self.postMessage({ id, move: { from: pick.from, to: pick.to, promotion: pick.promotion } });
};
