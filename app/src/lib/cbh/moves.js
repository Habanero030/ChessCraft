// Decode a classic .cbg move stream into tree.js nodes.
//
// The stream is a depth-first walk: a variation marker saves the current
// branch point, an end marker restores it. Every node is kept in stored order
// (including equal moves) because .cba annotation positions index that order.
// Moves are validated and named by chess.js; only the CBH-specific translation
// tables, compact move codes and piece numbering live here.

import { Chess } from 'chess.js';
import { playUci } from '../tree.js';
import { MODE_0, MODE_4, MODE_5 } from './tables.js';

const FILES = 'abcdefgh';
const KING = [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]];
const KNIGHT = [[2, 1], [1, 2], [-1, 2], [-2, 1], [-2, -1], [-1, -2], [1, -2], [2, -1]];
const QUEEN = [[0, 1], [1, 0], [1, 1], [1, -1]];
const ROOK = [[0, 1], [1, 0]];
const BISHOP = [[1, 1], [1, -1]];
const PROMOTIONS = ['q', 'r', 'b', 'n'];
const KIND_INDEX = { q: 0, r: 1, b: 2, n: 3 };

let nullSequence = 0;
const nullId = () => `cbh-null-${Date.now().toString(36)}-${(nullSequence += 1).toString(36)}`;

function squareIndex(file, rank) {
  return rank * 8 + file;
}
function fileOf(index) {
  return index & 7;
}
function rankOf(index) {
  return index >> 3;
}
function squareName(index) {
  return FILES[fileOf(index)] + (rankOf(index) + 1);
}
function storedSquare(code) {
  // CBH numbers squares file-major (a1=0, a2=1, ...); chess.js is rank-major.
  return squareIndex(Math.floor(code / 8), code % 8);
}
function wrap8(value) {
  return ((value % 8) + 8) % 8;
}
function step(from, fileDelta, rankDelta) {
  return squareIndex(wrap8(fileOf(from) + fileDelta), wrap8(rankOf(from) + rankDelta));
}
function pieceAt(board, square) {
  return board[7 - rankOf(square)][fileOf(square)];
}
function kingSquare(board, color) {
  for (let rank = 0; rank < 8; rank += 1) {
    for (let file = 0; file < 8; file += 1) {
      const piece = board[7 - rank][file];
      if (piece && piece.color === color && piece.type === 'k') return squareIndex(file, rank);
    }
  }
  return null;
}
function line(k, dirs) {
  const [df, dr] = dirs[Math.floor(k / 7)];
  const steps = (k % 7) + 1;
  return [df * steps, dr * steps];
}

// Compact codes refer to the Nth queen/rook/bishop/knight and the Nth pawn.
// Numbering follows a file-major scan of the initial position and stays
// stable across captures and promotions, so it cannot be recovered by merely
// rescanning the current board.
class PieceLists {
  constructor() {
    this.kinds = [[[], [], [], []], [[], [], [], []]];
    this.pawns = [[], []];
    for (const side of this.pawns) for (let i = 0; i < 8; i += 1) side.push(null);
  }

  static scan(chess) {
    const lists = new PieceLists();
    const board = chess.board();
    for (let cb = 0; cb < 64; cb += 1) {
      const square = storedSquare(cb);
      const piece = pieceAt(board, square);
      if (!piece) continue;
      const side = piece.color === 'w' ? 0 : 1;
      if (piece.type === 'p') {
        const slot = lists.pawns[side].indexOf(null);
        if (slot < 0) throw new Error('more than eight pawns in the start position');
        lists.pawns[side][slot] = square;
      } else if (KIND_INDEX[piece.type] !== undefined) {
        const kind = KIND_INDEX[piece.type];
        if (lists.kinds[side][kind].length >= 10) {
          throw new Error('more than ten pieces of one kind in the start position');
        }
        lists.kinds[side][kind].push(square);
      }
    }
    return lists;
  }

  clone() {
    const copy = new PieceLists();
    copy.kinds = this.kinds.map((side) => side.map((list) => [...list]));
    copy.pawns = this.pawns.map((side) => [...side]);
    return copy;
  }

  kind(color, kind, index) {
    return this.kinds[color === 'w' ? 0 : 1][kind][index] ?? null;
  }

  pawn(color, index) {
    return this.pawns[color === 'w' ? 0 : 1][index] ?? null;
  }

  relocate(list, from, to) {
    const at = list.indexOf(from);
    if (at < 0) throw new Error('a piece is missing from the CBH piece list');
    list[at] = to;
  }

  update(board, turn, descriptor) {
    const me = turn === 'w' ? 0 : 1;
    const them = 1 - me;
    const from = descriptor.fromIndex;
    const to = descriptor.toIndex;
    if (descriptor.castle) {
      const rookFrom = descriptor.castle.rookFrom;
      if (rookFrom !== null && rookFrom !== undefined) {
        const rookTo = squareIndex(fileOf(rookFrom) > fileOf(from) ? 5 : 3, rankOf(rookFrom));
        this.relocate(this.kinds[me][1], rookFrom, rookTo);
      }
      return;
    }
    const moving = pieceAt(board, from);
    if (!moving) throw new Error('the moving piece is missing from the board');
    const target = pieceAt(board, to);
    let captured = null;
    if (target && target.color !== turn) captured = { type: target.type, square: to };
    else if (moving.type === 'p' && fileOf(from) !== fileOf(to)) {
      captured = { type: 'p', square: squareIndex(fileOf(to), rankOf(from)) };
    }
    if (captured) {
      if (captured.type === 'p') {
        const slot = this.pawns[them].indexOf(captured.square);
        if (slot >= 0) this.pawns[them][slot] = null;
      } else if (KIND_INDEX[captured.type] !== undefined) {
        const list = this.kinds[them][KIND_INDEX[captured.type]];
        const at = list.indexOf(captured.square);
        if (at >= 0) list.splice(at, 1);
      }
    }
    if (moving.type === 'p') {
      const slot = this.pawns[me].indexOf(from);
      if (slot < 0) throw new Error('a pawn is missing from the CBH piece list');
      if (descriptor.promotion) {
        this.pawns[me][slot] = null;
        this.kinds[me][KIND_INDEX[descriptor.promotion]].push(to);
      } else {
        this.pawns[me][slot] = to;
      }
    } else if (moving.type !== 'k') {
      const kind = KIND_INDEX[moving.type];
      if (kind === undefined) throw new Error('unexpected piece in a classic CBH game');
      this.relocate(this.kinds[me][kind], from, to);
    }
  }
}

function castlingRook(board, color, kingside, rights) {
  if (!rights[kingside ? 'k' : 'q']) return null;
  const rank = color === 'w' ? 0 : 7;
  const king = kingSquare(board, color);
  if (king === null) return null;
  const home = squareIndex(kingside ? 7 : 0, rank);
  const piece = pieceAt(board, home);
  if (piece && piece.color === color && piece.type === 'r') return home;
  for (let file = 0; file < 8; file += 1) {
    if ((file > fileOf(king)) !== kingside) continue;
    const square = squareIndex(file, rank);
    const candidate = pieceAt(board, square);
    if (candidate && candidate.color === color && candidate.type === 'r') return square;
  }
  return null;
}

class Walker {
  constructor(root, mode) {
    this.root = root;
    this.table = mode === 0 ? MODE_0 : mode === 4 ? MODE_4 : MODE_5;
    this.pre = mode === 0;
    this.simple = mode === 5;
    this.pieces = PieceLists.scan(new Chess(root.fen));
    this.current = root;
    this.nodes = [root];
    this.stack = [];
    this.total = 0;
    this.branchNext = false;
    this.ended = false;
  }

  position() {
    return new Chess(this.current.fen);
  }

  translate(byte) {
    const n = this.total & 0xff;
    return this.pre ? this.table[(byte - n) & 0xff] : (this.table[byte] - n) & 0xff;
  }

  startVariation() {
    if (this.branchNext) throw new Error('two variation starts in a row');
    if (this.stack.length >= 1024) throw new Error('variations nested deeper than 1024');
    this.branchNext = true;
  }

  endLine() {
    if (this.branchNext) throw new Error('a variation start before the end of a line');
    const frame = this.stack.pop();
    if (frame) {
      this.current = frame.current;
      this.pieces = frame.pieces;
    } else {
      this.ended = true;
    }
  }

  walk(stream) {
    if (this.simple) this.simpleStream(stream);
    else this.compactStream(stream);
    if (!this.ended && stream.length) throw new Error('move stream is not terminated');
  }

  compactStream(stream) {
    let at = 0;
    while (at < stream.length) {
      const value = this.translate(stream[at]);
      at += 1;
      if (value === 236) continue;
      if (this.ended) break;
      if (value === 254) {
        this.startVariation();
        continue;
      }
      if (value === 255) {
        this.endLine();
        continue;
      }
      if (value === 235) {
        if (at + 2 > stream.length) throw new Error('a two-byte move runs past the record');
        const word = (this.translate(stream[at]) << 8) | this.translate(stream[at + 1]);
        at += 2;
        const chess = this.position();
        const board = chess.board();
        const descriptor = this.bySquares(word, chess, board);
        if (descriptor.type === 'null') this.appendNull();
        else this.append(descriptor, chess, board);
        continue;
      }
      if (value === 0) {
        this.appendNull();
        continue;
      }
      if (value >= 237 && value <= 253) throw new Error(`CBH code ${value} is not used`);
      const chess = this.position();
      const board = chess.board();
      this.append(this.byCode(value, chess, board), chess, board);
    }
  }

  simpleStream(stream) {
    const pairs = Math.floor(stream.length / 2);
    for (let i = 0; i < pairs; i += 1) {
      if (this.ended) break;
      const word = (this.translate(stream[i * 2]) << 8) | this.translate(stream[i * 2 + 1]);
      const chess = this.position();
      const board = chess.board();
      if (word & 0x8000) this.startVariation();
      const descriptor = this.bySquares(word & 0x3fff, chess, board);
      if (descriptor.type === 'null') this.appendNull();
      else this.append(descriptor, chess, board);
      if (word & 0x4000) this.endLine();
    }
    if (stream.length % 2 && !this.ended) {
      throw new Error('two-byte move stream has an odd length');
    }
  }

  castleDescriptor(chess, board, kingside) {
    const color = chess.turn();
    const king = kingSquare(board, color);
    if (king === null) throw new Error('castling without a king');
    const rookFrom = castlingRook(board, color, kingside, chess.getCastlingRights(color));
    if (rookFrom === null) throw new Error('castling without the corresponding rook');
    const rank = color === 'w' ? 0 : 7;
    const to = squareIndex(kingside ? 6 : 2, rank);
    return {
      type: 'move',
      fromIndex: king,
      toIndex: to,
      promotion: null,
      castle: { kingside, rookFrom },
    };
  }

  ordinary(board, color, from, to, promotion = null) {
    const piece = pieceAt(board, from);
    if (!piece || piece.color !== color) throw new Error('a move starts from a piece of the other side');
    return { type: 'move', fromIndex: from, toIndex: to, promotion };
  }

  byCode(code, chess, board) {
    const color = chess.turn();
    const linePiece = (kind, index, k, dirs, base) => {
      const from = this.pieces.kind(color, kind, index);
      if (from === null) throw new Error(`no piece ${index + 1} of that kind`);
      const [df, dr] = line(k, dirs);
      return this.ordinary(board, color, from, step(from, df, dr));
    };
    if (code >= 1 && code <= 8) {
      const king = kingSquare(board, color);
      if (king === null) throw new Error('a king move without a king');
      const [df, dr] = KING[code - 1];
      return this.ordinary(board, color, king, step(king, df, dr));
    }
    if (code === 9) return this.castleDescriptor(chess, board, true);
    if (code === 10) return this.castleDescriptor(chess, board, false);
    if (code >= 11 && code <= 38) return linePiece(0, 0, code - 11, QUEEN);
    if (code >= 39 && code <= 52) return linePiece(1, 0, code - 39, ROOK);
    if (code >= 53 && code <= 66) return linePiece(1, 1, code - 53, ROOK);
    if (code >= 67 && code <= 80) return linePiece(2, 0, code - 67, BISHOP);
    if (code >= 81 && code <= 94) return linePiece(2, 1, code - 81, BISHOP);
    if (code >= 95 && code <= 102) {
      const from = this.pieces.kind(color, 3, 0);
      if (from === null) throw new Error('no knight 1');
      const [df, dr] = KNIGHT[code - 95];
      return this.ordinary(board, color, from, step(from, df, dr));
    }
    if (code >= 103 && code <= 110) {
      const from = this.pieces.kind(color, 3, 1);
      if (from === null) throw new Error('no knight 2');
      const [df, dr] = KNIGHT[code - 103];
      return this.ordinary(board, color, from, step(from, df, dr));
    }
    if (code >= 111 && code <= 142) {
      const pawn = Math.floor((code - 111) / 4);
      const how = (code - 111) % 4;
      const from = this.pieces.pawn(color, pawn);
      if (from === null) throw new Error(`no pawn number ${pawn + 1}`);
      const forward = color === 'w' ? 1 : -1;
      const [df, dr] = [[0, forward], [0, 2 * forward], [forward, forward], [-forward, forward]][how];
      const to = step(from, df, dr);
      if (rankOf(to) === 0 || rankOf(to) === 7) throw new Error('a promotion in a one-byte move');
      return this.ordinary(board, color, from, to);
    }
    if (code >= 143 && code <= 170) return linePiece(0, 1, code - 143, QUEEN);
    if (code >= 171 && code <= 198) return linePiece(0, 2, code - 171, QUEEN);
    if (code >= 199 && code <= 212) return linePiece(1, 2, code - 199, ROOK);
    if (code >= 213 && code <= 226) return linePiece(2, 2, code - 213, BISHOP);
    if (code >= 227 && code <= 234) {
      const from = this.pieces.kind(color, 3, 2);
      if (from === null) throw new Error('no knight 3');
      const [df, dr] = KNIGHT[code - 227];
      return this.ordinary(board, color, from, step(from, df, dr));
    }
    throw new Error(`CBH code ${code} is not a move`);
  }

  bySquares(word, chess, board) {
    const from = storedSquare(word & 63);
    const to = storedSquare((word >> 6) & 63);
    if (from === to) {
      if ((word & 0x0fff) === 0) return { type: 'null' };
      throw new Error('a CBH move starts and ends on the same square');
    }
    const color = chess.turn();
    const piece = pieceAt(board, from);
    if (!piece || piece.color !== color) throw new Error('a move starts from a piece of the other side');
    const back = color === 'w' ? 0 : 7;
    if (from === squareIndex(4, back) && rankOf(to) === back && piece.type === 'k') {
      if (fileOf(to) === 6) return this.castleDescriptor(chess, board, true);
      if (fileOf(to) === 2) return this.castleDescriptor(chess, board, false);
    }
    let promotion = null;
    if (piece.type === 'p' && (rankOf(to) === 0 || rankOf(to) === 7)) {
      promotion = PROMOTIONS[(word >> 12) & 3];
    }
    return this.ordinary(board, color, from, to, promotion);
  }

  appendNull() {
    if (this.total >= 100000) throw new Error('move stream is implausibly long');
    const saved = this.branchNext
      ? { current: this.current, pieces: this.pieces.clone() }
      : null;
    this.branchNext = false;
    const fen = this.current.fen.split(' ');
    fen[1] = fen[1] === 'w' ? 'b' : 'w';
    fen[4] = String(Number(fen[4]) + 1);
    const nextFen = fen.join(' ');
    new Chess(nextFen);
    const node = {
      id: nullId(),
      uci: '0000',
      san: '--',
      fen: nextFen,
      ply: this.current.ply + 1,
      color: fen[1] === 'b' ? 'w' : 'b',
      comment: '',
      nags: [],
      children: [],
      parent: this.current,
    };
    this.current.children.push(node);
    this.current = node;
    this.nodes.push(node);
    this.total += 1;
    if (saved) this.stack.push(saved);
  }

  append(descriptor, chess, board) {
    if (this.total >= 100000) throw new Error('move stream is implausibly long');
    const saved = this.branchNext
      ? { current: this.current, pieces: this.pieces.clone() }
      : null;
    this.branchNext = false;
    const turn = chess.turn();
    const move = chess.move({
      from: squareName(descriptor.fromIndex),
      to: squareName(descriptor.toIndex),
      ...(descriptor.promotion ? { promotion: descriptor.promotion } : {}),
    });
    const uci = `${move.from}${move.to}${move.promotion || ''}`;
    let node = null;
    try {
      node = playUci(this.current, uci);
    } catch {
      node = null;
    }
    if (!node) throw new Error(`illegal CBH move ${uci}`);
    this.pieces.update(board, turn, descriptor);
    this.current = node;
    this.nodes.push(node);
    this.total += 1;
    if (saved) this.stack.push(saved);
  }
}

export function decodeMoves(root, mode, stream) {
  if (mode !== 0 && mode !== 4 && mode !== 5) {
    throw new Error(`ChessBase move encoding mode ${mode} is not supported`);
  }
  const walker = new Walker(root, mode);
  walker.walk(stream);
  return { nodes: walker.nodes, plyCount: walker.total };
}
