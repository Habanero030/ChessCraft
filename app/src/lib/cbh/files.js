// Locate the classic ChessBase companion files inside a browser FileList and
// read individual variable-length records from them. Nothing here writes to
// the supplied File objects.

import { be24, be32, le32, signedBe64 } from './binary.js';

const CLASSIC_EXTENSIONS = new Set(['cbh', 'cbg', 'cba', 'cbp', 'cbt', 'cbc', 'cbs', 'cbj']);
const MAX_RECORD = 16 << 20;
const MIN_RECORD_OFFSET = 10;

function extension(name) {
  const dot = name.lastIndexOf('.');
  return dot < 0 ? '' : name.slice(dot + 1).toLowerCase();
}

function stem(name) {
  const dot = name.lastIndexOf('.');
  return (dot < 0 ? name : name.slice(0, dot)).toLowerCase();
}

function usableFile(file) {
  return !!file && typeof file.name === 'string' && typeof file.arrayBuffer === 'function'
    && typeof file.slice === 'function' && Number.isFinite(file.size);
}

export function fileSet(files) {
  const list = Array.from(files || []).filter(usableFile);
  const groups = new Map();
  for (const file of list) {
    const ext = extension(file.name);
    if (!CLASSIC_EXTENSIONS.has(ext)) continue;
    const key = stem(file.name);
    if (!groups.has(key)) groups.set(key, {});
    const group = groups.get(key);
    if (!group[ext]) group[ext] = file;
  }
  const candidates = [...groups.entries()].filter(([, group]) => group.cbh && group.cbg);
  if (!candidates.length) return null;
  candidates.sort((a, b) => {
    const richA = Object.keys(a[1]).length;
    const richB = Object.keys(b[1]).length;
    return richB - richA || a[0].localeCompare(b[0]);
  });
  const [key, group] = candidates[0];
  const headerName = group.cbh.name;
  const dot = headerName.lastIndexOf('.');
  return {
    name: dot > 0 ? headerName.slice(0, dot) : headerName,
    key,
    ...group,
  };
}

export function isCbhFileList(files) {
  return fileSet(files) !== null;
}

// A .cbg/.cba record: a 4- or 14-byte big-endian head followed by its body.
// `size` includes the head, offsets start at byte 10 in both files.
export async function readRecord(file, offset, kind = 'move') {
  const headLen = kind === 'annotation' ? 14 : 4;
  if (!Number.isSafeInteger(offset) || offset < MIN_RECORD_OFFSET || offset >= file.size) {
    throw new Error(`ChessBase ${kind} offset ${offset} is outside the file`);
  }
  const headBytes = new Uint8Array(await file.slice(offset, offset + headLen).arrayBuffer());
  if (headBytes.length < headLen) throw new Error(`ChessBase ${kind} head at ${offset} is truncated`);
  const size = kind === 'annotation' ? be32(headBytes, 10) : be24(headBytes, 1);
  if (size < headLen || size > MAX_RECORD) {
    throw new Error(`ChessBase ${kind} record at ${offset} has an invalid size ${size}`);
  }
  if (offset + size > file.size) {
    throw new Error(`ChessBase ${kind} record at ${offset} runs past the end of the file`);
  }
  const bytes = new Uint8Array(await file.slice(offset + headLen, offset + size).arrayBuffer());
  if (bytes.length < size - headLen) {
    throw new Error(`ChessBase ${kind} record at ${offset} is truncated`);
  }
  return { head: headBytes, bytes };
}

// The optional .cbj companion supplies 64-bit offsets when .cbg/.cba grows
// beyond 4 GiB. Its short offsets must agree with the ones in .cbh.
export async function openWide(file) {
  if (!file) return null;
  const header = new Uint8Array(await file.slice(0, 32).arrayBuffer());
  if (header.length < 32) throw new Error('ChessBase .cbj file is shorter than its header');
  const recordSize = le32(header, 4);
  const count = le32(header, 8);
  if (recordSize < 0x26 || recordSize > 4096) {
    throw new Error(`ChessBase .cbj file states an invalid record size ${recordSize}`);
  }
  return { file, recordSize, count: count > 0x7fffffff ? 0 : count };
}

export async function wideOffsets(wide, id, movesShort, annotationsShort) {
  if (!wide || id === 0 || id > wide.count) {
    return { moves: movesShort, annotations: annotationsShort };
  }
  const at = 32 + wide.recordSize * (id - 1);
  const record = new Uint8Array(await wide.file.slice(at, at + 0x26).arrayBuffer());
  if (record.length < 0x26) throw new Error(`ChessBase .cbj record for game ${id} is truncated`);
  const moves = signedBe64(record, 0x1e);
  const annotations = signedBe64(record, 0x0c);
  const agrees = (value, short) => value >= 0n && (value & 0xffffffffn) === BigInt(short);
  if (!agrees(moves, movesShort) || !agrees(annotations, annotationsShort)) {
    throw new Error(`ChessBase .cbj and .cbh offsets disagree for game ${id}`);
  }
  if (moves > BigInt(Number.MAX_SAFE_INTEGER) || annotations > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new Error(`ChessBase game ${id} has offsets too large for a browser file`);
  }
  return { moves: Number(moves), annotations: Number(annotations) };
}
