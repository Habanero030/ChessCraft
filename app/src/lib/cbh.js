/*
 * Native, read-only classic ChessBase CBH support for the browser.
 *
 * A database is the usual companion set: .cbh (46-byte game headers) plus
 * .cbg (move records), with optional .cba (annotations), .cbp/.cbt/.cbc/.cbs
 * (names) and .cbj (64-bit offsets). Pass the whole FileList or an array of
 * File objects dragged into the page or chosen with a multiple file input.
 *
 * Supported: mode 0, 4 and 5 move records; promotions, en passant, standard
 * castling, null moves, recursive variations, explicit/custom start positions
 * for standard chess, deleted/guiding-header flags, and .cba text comments,
 * NAGs and common [%...] tokens. Moves are decoded into tree.js nodes by way
 * of makeRoot/playUci, so SAN, FEN and UCI come from chess.js.
 *
 * Limits: Chess960 modes 10/11 and mode 11 guiding streams are header-only
 * (chess.js cannot represent their castling FENs); unknown annotation kinds
 * are skipped; corrupt records produce a per-game `error` or a warning rather
 * than aborting the database. No writes, Node APIs or network calls occur.
 *
 * API:
 *   isCbhFileList(files) -> boolean
 *   readCbhDatabase(files, options?) -> Promise<{ name, games, warnings }>
 *     options: { maxGames?: number } — index only the first N games.
 *   loadCbhGame(files, index) -> Promise<game>
 *     Reads just the header index plus one move/annotation record; useful
 *     when only a single game is needed. Returns the same shape as a game
 *     entry from readCbhDatabase.
 */

import { makeRoot } from './tree.js';
import { fileSet, openWide, readRecord, wideOffsets } from './cbh/files.js';
import { gameHeaders, loadEntities, parseHeaderRecords } from './cbh/headers.js';
import { decodeMoves } from './cbh/moves.js';
import { applyAnnotations } from './cbh/annotations.js';

export { isCbhFileList } from './cbh/files.js';

const FILES = 'abcdefgh';
const PIECE_CODES = { 1: 'k', 2: 'q', 3: 'n', 4: 'b', 5: 'r', 6: 'p' };

// Start-board bits are stored file-major (a1, a2, ...), unlike chess.js.
function boardIndex(file, rank) {
  return file * 8 + rank;
}

// The optional 28-byte start section is a file-major 192-bit board bitmap
// followed by side-to-move, castling, en-passant file and move number bits.
function decodeStart(flags, body) {
  const mode = flags & 0x3f;
  const explicit = !!(flags & 0x40);
  const chess960 = mode === 10 || mode === 11;
  if (!explicit) return { fen: makeRoot().fen, consumed: 0, custom: false, chess960 };
  if (body.length < 28) throw new Error('explicit start position is truncated');

  const board = new Array(64).fill(null);
  const bits = body.subarray(4, 28);
  let bit = 0;
  const readBit = () => {
    const value = (bits[bit >> 3] >> (7 - (bit & 7))) & 1;
    bit += 1;
    return value;
  };
  for (let cb = 0; cb < 64; cb += 1) {
    if (!readBit()) continue;
    const color = readBit() ? 'b' : 'w';
    const code = (readBit() << 2) | (readBit() << 1) | readBit();
    const piece = PIECE_CODES[code];
    if (!piece) throw new Error(`start board has an unknown piece code ${code}`);
    board[cb] = color === 'w' ? piece.toUpperCase() : piece;
  }
  const at = (file, rank) => board[boardIndex(file, rank)];
  const turn = body[1] & 0x10 ? 'b' : 'w';

  const rights = body[2] & 0x0f;
  let castling = '';
  if (rights & 2) castling += 'K';
  if (rights & 1) castling += 'Q';
  if (rights & 8) castling += 'k';
  if (rights & 4) castling += 'q';
  if (!castling) castling = '-';

  let ep = '-';
  const epFile = (body[1] & 0x0f) - 1;
  if (epFile >= 0 && epFile < 8) {
    const pawnRank = turn === 'w' ? 4 : 3;
    const epRank = turn === 'w' ? 5 : 2;
    const otherPawn = turn === 'w' ? 'p' : 'P';
    const ownPawn = turn === 'w' ? 'P' : 'p';
    if (at(epFile, pawnRank) === otherPawn
      && (at(epFile - 1, pawnRank) === ownPawn || at(epFile + 1, pawnRank) === ownPawn)) {
      ep = `${FILES[epFile]}${epRank + 1}`;
    }
  }

  const rows = [];
  for (let rank = 7; rank >= 0; rank -= 1) {
    let row = '';
    let empty = 0;
    for (let file = 0; file < 8; file += 1) {
      const piece = at(file, rank);
      if (!piece) empty += 1;
      else {
        if (empty) row += empty;
        empty = 0;
        row += piece;
      }
    }
    if (empty) row += empty;
    rows.push(row);
  }
  const fullmove = Math.max(body[3], 1);
  const fen = `${rows.join('/')} ${turn} ${castling} ${ep} 0 ${fullmove}`;
  makeRoot(fen); // Validate the position before it reaches the tree.
  return { fen, consumed: chess960 ? 36 : 28, custom: true, chess960 };
}

async function openIndex(files) {
  const set = fileSet(files);
  if (!set) throw new Error('select a classic ChessBase .cbh together with its .cbg companion');
  const parsed = parseHeaderRecords(await set.cbh.arrayBuffer());
  const { entities, warnings } = await loadEntities(set);
  let wide = null;
  try {
    wide = await openWide(set.cbj);
  } catch (error) {
    warnings.push(`.cbj offsets could not be used: ${error.message}`);
  }
  if (parsed.guidingIds.length) {
    warnings.push(`${parsed.guidingIds.length} guiding-text record(s) were skipped.`);
  }
  return { set, entries: parsed.entries, entities, wide, warnings };
}

async function decodeGame(open, index) {
  const entry = open.entries[index];
  if (!entry) throw new RangeError(`ChessBase game index ${index} is out of range`);
  const headers = gameHeaders(entry, open.entities);
  const warnings = [];
  let offsets = { moves: entry.movesOffset, annotations: entry.annotationsOffset };
  let record = null;
  let start = null;
  try {
    offsets = await wideOffsets(open.wide, entry.id, entry.movesOffset, entry.annotationsOffset);
    record = await readRecord(open.set.cbg, offsets.moves, 'move');
    start = decodeStart(record.head[0], record.bytes);
  } catch (error) {
    return {
      game: {
        index,
        headers,
        root: makeRoot(),
        error: `CBH game ${entry.id} move record: ${error.message}`,
      },
      warnings,
    };
  }

  const game = { index, headers, root: makeRoot(start.fen) };
  if (start.custom) {
    headers.SetUp = '1';
    headers.FEN = start.fen;
  }
  if (start.chess960) {
    warnings.push(`Game ${index + 1}: Chess960 start positions are not supported by the host chess engine; headers only.`);
  }
  if (entry.deleted) {
    warnings.push(`Game ${index + 1} is marked deleted in the ChessBase database.`);
  }

  const mode = record.head[0] & 0x3f;
  let nodes = [game.root];
  let plyCount = 0;
  if (![0, 4, 5].includes(mode)) {
    game.error = `CBH game ${entry.id}: move encoding mode ${mode} is not supported; only the header is shown.`;
  } else {
    try {
      const decoded = decodeMoves(game.root, mode, record.bytes.subarray(start.consumed));
      nodes = decoded.nodes;
      plyCount = decoded.plyCount;
    } catch (error) {
      game.error = `CBH game ${entry.id} move stream: ${error.message}`;
    }
  }
  headers.PlyCount = String(nodes.length - 1);

  if (offsets.annotations) {
    if (!open.set.cba) {
      warnings.push(`Game ${index + 1} points at annotations but no .cba file was supplied.`);
    } else {
      try {
        const annotation = await readRecord(open.set.cba, offsets.annotations, 'annotation');
        warnings.push(...applyAnnotations(annotation, entry.id, nodes).map(
          (warning) => `Game ${index + 1} annotations: ${warning}`,
        ));
      } catch (error) {
        warnings.push(`Game ${index + 1} annotations could not be read: ${error.message}`);
      }
    }
  }
  return { game, warnings };
}

export async function readCbhDatabase(files, options = {}) {
  const open = await openIndex(files);
  const limit = Number.isFinite(options.maxGames) && options.maxGames >= 0
    ? Math.min(options.maxGames, open.entries.length)
    : open.entries.length;
  const games = [];
  for (let index = 0; index < limit; index += 1) {
    try {
      const { game, warnings } = await decodeGame(open, index);
      games.push(game);
      open.warnings.push(...warnings);
    } catch (error) {
      games.push({
        index,
        headers: gameHeaders(open.entries[index], open.entities),
        root: makeRoot(),
        error: `CBH game ${open.entries[index].id}: ${error.message}`,
      });
    }
  }
  return { name: open.set.name, games, warnings: open.warnings };
}

export async function loadCbhGame(files, index) {
  const open = await openIndex(files);
  if (!Number.isInteger(index) || index < 0 || index >= open.entries.length) {
    throw new RangeError(`ChessBase game index ${index} is out of range`);
  }
  const { game } = await decodeGame(open, index);
  return game;
}
