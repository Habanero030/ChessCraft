// Synthetic classic CBH database generator for the browser-side reader tests.
// It writes byte-level fixtures only; no real ChessBase data is used.

import { MODE_0, MODE_4, MODE_5 } from '../../src/lib/cbh/tables.js';

const FILES = 'abcdefgh';
const encoder = new TextEncoder();

function concat(...parts) {
  const size = parts.reduce((total, part) => total + part.length, 0);
  const out = new Uint8Array(size);
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

function writeBe16(bytes, at, value) {
  bytes[at] = (value >> 8) & 0xff;
  bytes[at + 1] = value & 0xff;
}
function writeBe24(bytes, at, value) {
  bytes[at] = (value >> 16) & 0xff;
  bytes[at + 1] = (value >> 8) & 0xff;
  bytes[at + 2] = value & 0xff;
}
function writeBe32(bytes, at, value) {
  bytes[at] = (value >>> 24) & 0xff;
  bytes[at + 1] = (value >>> 16) & 0xff;
  bytes[at + 2] = (value >>> 8) & 0xff;
  bytes[at + 3] = value & 0xff;
}
function writeLe32(bytes, at, value) {
  bytes[at] = value & 0xff;
  bytes[at + 1] = (value >>> 8) & 0xff;
  bytes[at + 2] = (value >>> 16) & 0xff;
  bytes[at + 3] = (value >>> 24) & 0xff;
}
function writeBe64(bytes, at, value) {
  let remaining = BigInt(value);
  for (let i = 7; i >= 0; i -= 1) {
    bytes[at + i] = Number(remaining & 0xffn);
    remaining >>= 8n;
  }
}

function cbSquare(name) {
  const file = FILES.indexOf(name[0]);
  const rank = Number(name[1]) - 1;
  return file * 8 + rank;
}

function uciWord(uci) {
  const promotion = { q: 0, r: 1, b: 2, n: 3 }[uci[4]] ?? 0;
  return cbSquare(uci.slice(0, 2)) | (cbSquare(uci.slice(2, 4)) << 6) | (promotion << 12);
}

function inverse(table) {
  const result = new Uint8Array(256);
  for (let i = 0; i < 256; i += 1) result[table[i]] = i;
  return result;
}

function encodeByte(inverseTable, desired, total, mode) {
  if (mode === 0) return (inverseTable[desired] + total) & 0xff;
  return inverseTable[(desired + total) & 0xff];
}

// Mode 0/4: escape every move as the two-byte square form so one encoder can
// exercise promotions, castling and variations without hand-computing codes.
function compactStream(tokens, mode) {
  const table = mode === 0 ? MODE_0 : MODE_4;
  const inverseTable = inverse(table);
  let total = 0;
  const out = [];
  const push = (value) => out.push(encodeByte(inverseTable, value, total, mode));
  for (const token of tokens) {
    if (token === 'variation') push(254);
    else if (token === 'end') push(255);
    else if (token === 'null') {
      push(0);
      total += 1;
    } else {
      const word = uciWord(token);
      push(235);
      push((word >> 8) & 0xff);
      push(word & 0xff);
      total += 1;
    }
  }
  push(255);
  return Uint8Array.from(out);
}

function simpleStream(tokens) {
  const inverseTable = inverse(MODE_5);
  let total = 0;
  const out = [];
  const push = (value) => out.push(encodeByte(inverseTable, value, total, MODE_5));
  for (const token of tokens) {
    let word = uciWord(token.uci || token);
    if (token.branch) word |= 0x8000;
    if (token.end) word |= 0x4000;
    push((word >> 8) & 0xff);
    push(word & 0xff);
    total += 1;
  }
  return Uint8Array.from(out);
}

function moveRecord(flags, body) {
  const size = 4 + body.length;
  const head = new Uint8Array([flags, (size >> 16) & 0xff, (size >> 8) & 0xff, size & 0xff]);
  return concat(head, body);
}

const PIECE_BITS = { k: 1, q: 2, n: 3, b: 4, r: 5, p: 6 };

function startSection(fen, moveNumber, epFile = -1) {
  const [placement, turn, castling] = fen.split(' ');
  const board = new Array(64).fill(null);
  placement.split('/').forEach((row, rowIndex) => {
    const rank = 7 - rowIndex;
    let file = 0;
    for (const char of row) {
      if (/\d/.test(char)) file += Number(char);
      else {
        board[file * 8 + rank] = {
          color: char === char.toUpperCase() ? 'w' : 'b',
          type: char.toLowerCase(),
        };
        file += 1;
      }
    }
  });
  const bytes = new Uint8Array(28);
  bytes[1] = (turn === 'b' ? 0x10 : 0) | (epFile >= 0 ? epFile + 1 : 0);
  for (const [flag, bit] of [['K', 2], ['Q', 1], ['k', 8], ['q', 4]]) {
    if (castling.includes(flag)) bytes[2] |= bit;
  }
  bytes[3] = moveNumber;
  let bit = 0;
  const writeBit = (value) => {
    if (value) bytes[4 + (bit >> 3)] |= 1 << (7 - (bit & 7));
    bit += 1;
  };
  for (let cb = 0; cb < 64; cb += 1) {
    const piece = board[cb];
    if (!piece) {
      writeBit(0);
      continue;
    }
    writeBit(1);
    writeBit(piece.color === 'b' ? 1 : 0);
    const code = PIECE_BITS[piece.type];
    writeBit((code >> 2) & 1);
    writeBit((code >> 1) & 1);
    writeBit(code & 1);
  }
  return bytes;
}

function annotationItem(position, kind, payload) {
  const head = new Uint8Array(6);
  writeBe24(head, 0, position);
  head[3] = kind;
  writeBe16(head, 4, 6 + payload.length);
  return concat(head, payload);
}

function annotationRecord(gameId, items) {
  const body = concat(...items);
  const head = new Uint8Array(14);
  writeBe24(head, 0, gameId);
  head[3] = 1;
  head[5] = 0x0e;
  head[6] = 0x0e;
  writeBe24(head, 7, items.length + 1);
  writeBe32(head, 10, 14 + body.length);
  return concat(head, body);
}

function textPayload(text) {
  return concat(Uint8Array.of(0, 7), encoder.encode(text));
}

function entityFile(dataSize, records) {
  const header = new Uint8Array(28);
  writeLe32(header, 8, 1234567890);
  writeLe32(header, 12, dataSize);
  const chunks = records.map((data) => {
    const record = new Uint8Array(9 + dataSize);
    record.set(data, 9);
    return record;
  });
  return concat(header, ...chunks);
}

function field(size, text) {
  const bytes = new Uint8Array(size);
  bytes.set(encoder.encode(text).subarray(0, size));
  return bytes;
}

function headerRecord(options) {
  const bytes = new Uint8Array(46);
  bytes[0] = options.flags ?? 1;
  writeBe32(bytes, 1, options.movesOffset);
  writeBe32(bytes, 5, options.annotationsOffset || 0);
  writeBe24(bytes, 9, options.whiteId ?? 0);
  writeBe24(bytes, 12, options.blackId ?? 0);
  writeBe24(bytes, 15, options.tournamentId ?? 0);
  writeBe24(bytes, 18, options.annotatorId ?? 0);
  writeBe24(bytes, 21, options.sourceId ?? 0);
  const [year, month, day] = options.date || [2024, 1, 15];
  writeBe24(bytes, 24, (year << 9) | (month << 5) | day);
  bytes[27] = options.result ?? 2;
  bytes[29] = options.round ?? 1;
  bytes[30] = options.subround ?? 0;
  writeBe16(bytes, 31, options.whiteElo ?? 2700);
  writeBe16(bytes, 33, options.blackElo ?? 2650);
  writeBe16(bytes, 35, options.eco ?? 256);
  return bytes;
}

function fakeFile(name, bytes) {
  return Object.assign(new Blob([bytes]), { name });
}

export function buildFixture() {
  const start = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const moveChunks = [];
  const annotationChunks = [];
  let moveOffset = 10;
  let annotationOffset = 10;
  const headers = [];
  const offsets = [];

  const addMove = (flags, body) => {
    const record = moveRecord(flags, body);
    const offset = moveOffset;
    moveChunks.push(record);
    moveOffset += record.length;
    return offset;
  };
  const addAnnotations = (gameId, items) => {
    const record = annotationRecord(gameId, items);
    const offset = annotationOffset;
    annotationChunks.push(record);
    annotationOffset += record.length;
    return offset;
  };

  // 1: mode 0. The marked block is the main-line continuation; the moves
  // stored after the end marker become the alternative branch.
  const moves1 = compactStream([
    'e2e4', 'e7e5', 'g1f3', 'b8c6',
    'variation', 'f1c4', 'f8c5', 'end',
    'f1b5', 'a7a6', 'b5a4', 'g8f6',
  ], 0);
  const off1 = addMove(0, moves1);
  const ann1 = addAnnotations(1, [
    annotationItem(0, 0x02, textPayload('Main line')),
    annotationItem(0, 0x03, Uint8Array.of(1, 0, 0)),
    annotationItem(8, 0x82, textPayload('Before alternative')),
    annotationItem(8, 0x02, textPayload('Alternative')),
    annotationItem(8, 0x07, Uint8Array.of(0, 0, 30, 0)),
    annotationItem(8, 0x21, Uint8Array.of(50, 0, 0, 0, 8, 0)),
  ]);

  // 2: mode 0 with castling.
  const off2 = addMove(0, compactStream([
    'e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f8c5', 'e1g1',
  ], 0));

  // 3: mode 0 with an explicit custom start (standard chess).
  const off3 = addMove(0x40, concat(startSection(start, 0), compactStream(['e2e4', 'e7e5'], 0)));

  // 4: mode 4, post-translated.
  const off4 = addMove(4, compactStream(['d2d4', 'd7d5', 'c1f4', 'c8f5'], 4));

  // 5: mode 5, two-byte words with variation/end flags.
  const off5 = addMove(5, simpleStream([
    { uci: 'e2e4', branch: true },
    { uci: 'e7e5', end: true },
    'd2d4',
    { uci: 'e7e5', end: true },
  ]));

  // 6: unsupported mode 11, header only.
  const off6 = addMove(11, Uint8Array.of(0, 0));

  // 7: deleted game, still readable.
  const off7 = addMove(0, compactStream(['e2e4', 'e7e5'], 0));

  // 8: promotion in the two-byte escape.
  const off8 = addMove(0x40, concat(
    startSection('7k/P7/8/8/8/8/8/7K w - - 0 1', 1),
    compactStream(['a7a8q'], 0),
  ));

  // 9: en passant from an explicit start with a stored ep file.
  const off9 = addMove(0x40, concat(
    startSection('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', 1, 3),
    compactStream(['e5d6'], 0),
  ));

  const gameOptions = [
    { movesOffset: off1, annotationsOffset: ann1, whiteId: 0, blackId: 1, date: [2024, 1, 15] },
    { movesOffset: off2, whiteId: 2, blackId: 0, date: [2023, 11, 2] },
    { movesOffset: off3, whiteId: 1, blackId: 2, eco: 384, date: [2022, 0, 0] },
    { movesOffset: off4, whiteId: 0, blackId: 1 },
    { movesOffset: off5, whiteId: 1, blackId: 0 },
    { movesOffset: off6, whiteId: 0, blackId: 1 },
    { movesOffset: off7, flags: 0x81, whiteId: 2, blackId: 1 },
    { movesOffset: off8, whiteId: 0, blackId: 1 },
    { movesOffset: off9, whiteId: 1, blackId: 0 },
  ];
  for (const options of gameOptions) {
    headers.push(headerRecord({ ...options, tournamentId: 0, annotatorId: 0, sourceId: 0 }));
    offsets.push({ movesOffset: options.movesOffset, annotationsOffset: options.annotationsOffset || 0 });
  }
  // A guiding-text header record (bit 1) is not a game.
  headers.push(headerRecord({ flags: 3, movesOffset: moveOffset, annotationsOffset: 0 }));

  const cbhRecord0 = new Uint8Array(46);
  writeBe16(cbhRecord0, 3, 46);

  const cbg = concat(new Uint8Array(10), ...moveChunks);
  const cba = concat(new Uint8Array(10), ...annotationChunks);

  const cbjHeader = new Uint8Array(32);
  writeLe32(cbjHeader, 4, 0x26);
  writeLe32(cbjHeader, 8, offsets.length);
  const cbjRecords = offsets.map((offset, index) => {
    const record = new Uint8Array(0x26);
    writeBe64(record, 0x0c, offset.annotationsOffset);
    writeBe64(record, 0x1e, offset.movesOffset);
    return record;
  });

  return [
    fakeFile('sample.cbh', concat(cbhRecord0, ...headers)),
    fakeFile('sample.cbg', cbg),
    fakeFile('sample.cba', cba),
    fakeFile('sample.cbj', concat(cbjHeader, ...cbjRecords)),
    fakeFile('sample.cbp', entityFile(50, [
      concat(field(30, 'Carlsen'), field(20, 'Magnus')),
      concat(field(30, 'Kasparov'), field(20, 'Garry')),
      concat(field(30, 'Anand'), field(20, 'V')),
    ])),
    fakeFile('sample.cbt', entityFile(70, [concat(field(40, 'Fixture Open'), field(30, 'Test City'))])),
    fakeFile('sample.cbc', entityFile(45, [field(45, 'Fixture Annotator')])),
    fakeFile('sample.cbs', entityFile(25, [field(25, 'Fixture Source')])),
  ];
}
