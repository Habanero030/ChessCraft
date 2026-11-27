import { Chess } from 'chess.js';

const VALUE = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const CENTER_BONUS = [0, 4, 8, 12, 12, 8, 4, 0];

function evaluate(game) {
  if (game.isCheckmate()) return -100000;
  if (game.isDraw()) return 0;

  let score = 0;
  let mobility = 0;
  for (const row of game.board()) {
    for (const piece of row) {
      if (!piece) continue;
      const sign = piece.color === 'w' ? 1 : -1;
      const file = piece.square.charCodeAt(0) - 97;
      const rank = Number(piece.square[1]) - 1;
      const centre = CENTER_BONUS[file] * CENTER_BONUS[rank] / 12;
      score += sign * (VALUE[piece.type] + centre);
    }
  }
  mobility = game.moves().length;
  score += (game.turn() === 'w' ? 1 : -1) * mobility * 2;
  return game.turn() === 'w' ? score : -score;
}

function orderedMoves(game) {
  return game.moves({ verbose: true }).sort((a, b) => {
    const captureA = a.captured ? VALUE[a.captured] : 0;
    const captureB = b.captured ? VALUE[b.captured] : 0;
    return captureB + (b.promotion ? 800 : 0) - captureA - (a.promotion ? 800 : 0);
  });
}

function search(game, depth, alpha, beta) {
  if (depth === 0 || game.isGameOver()) return evaluate(game);
  let best = -Infinity;
  for (const move of orderedMoves(game)) {
    game.move(move);
    const score = -search(game, depth - 1, -beta, -alpha);
    game.undo();
    if (score > best) best = score;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
  }
  return best;
}

export function chooseComputerMove(fen) {
  const game = new Chess(fen);
  const moves = orderedMoves(game);
  if (!moves.length) return null;

  let bestMove = null;
  let bestScore = -Infinity;
  for (const move of moves) {
    game.move(move);
    const score = -search(game, 1, -Infinity, Infinity) + Math.random() * 8;
    game.undo();
    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }
  return bestMove ? { from: bestMove.from, to: bestMove.to, promotion: bestMove.promotion || 'q' } : null;
}
