// Classic .cbh header records and the small .cbp/.cbt/.cbc/.cbs name files.
// Header fields are big-endian; entity file headers and record flags are
// little-endian. Entity ids in a game header are zero-based.

import { be16, be24, be32, decodeText, signedLe32 } from './binary.js';

export const HEADER_SIZE = 46;
const ENTITY_MAGIC = 1234567890;
const ENTITY_DELETED = -999;
const MAX_ENTITY_DATA = 64 << 10;

async function loadEntity(file, minData) {
  if (!file) return null;
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes.length < 28) throw new Error('entity file is shorter than its 28-byte header');
  if (signedLe32(bytes, 8) !== ENTITY_MAGIC) throw new Error('entity file has the wrong magic');
  const data = signedLe32(bytes, 12);
  if (data < minData || data > MAX_ENTITY_DATA) {
    throw new Error(`entity file states an invalid record size ${data}`);
  }
  const extra = signedLe32(bytes, 24);
  if (extra !== 0 && extra !== 4) throw new Error(`entity file has ${extra} extra header bytes`);
  const header = 28 + extra;
  const record = 9 + data;
  const count = Math.floor((bytes.length - header) / record);
  return {
    bytes,
    header,
    record,
    count,
    field(id, start, end) {
      if (!Number.isInteger(id) || id < 0 || id >= count) return null;
      const at = header + id * record;
      if (signedLe32(bytes, at) === ENTITY_DELETED) return null;
      const text = decodeText(bytes, at + 9 + start, at + 9 + end);
      return text || null;
    },
  };
}

export async function loadEntities(set) {
  const warnings = [];
  const entities = {};
  for (const [key, minData] of [['cbp', 50], ['cbt', 70], ['cbc', 45], ['cbs', 25]]) {
    try {
      entities[key] = await loadEntity(set[key], minData);
    } catch (error) {
      entities[key] = null;
      warnings.push(`.${key} names could not be read: ${error.message}`);
    }
  }
  return { entities, warnings };
}

function playerName(players, id) {
  const last = players?.field(id, 0, 30) || '';
  const first = players?.field(id, 30, 50) || '';
  if (!last && !first) return '?';
  let name = last;
  if (first) {
    if (name) name += ', ';
    name += first;
    if (first.length <= 2 && /^[A-Z0-9]+$/.test(first)) name += '.';
  }
  return name;
}

function dateString(packed) {
  const year = (packed >> 9) & 0xfff;
  const month = (packed >> 5) & 0x0f;
  const day = packed & 0x1f;
  const pad = (value, width) => String(value).padStart(width, '0');
  return `${year ? pad(year, 4) : '????'}.${month ? pad(month, 2) : '??'}.${day ? pad(day, 2) : '??'}`;
}

function roundString(round, subround) {
  if (!round && !subround) return '?';
  if (!round) return `?.${subround}`;
  if (!subround) return String(round);
  return `${round}.${subround}`;
}

function resultString(code) {
  if (code === 0 || code === 4) return '0-1';
  if (code === 1 || code === 5) return '1/2-1/2';
  if (code === 2 || code === 6) return '1-0';
  return '*';
}

function ecoString(field) {
  if (field < 128 || field > 64127) return null;
  const code = Math.floor(field / 128) - 1;
  if (code > 499) return null;
  const letter = String.fromCharCode(65 + Math.floor(code / 100));
  return `${letter}${String(code % 100).padStart(2, '0')}`;
}

export function parseHeaderRecords(buffer) {
  const bytes = new Uint8Array(buffer);
  if (bytes.length < HEADER_SIZE || bytes.length % HEADER_SIZE !== 0) {
    throw new Error('.cbh is not a whole number of 46-byte records');
  }
  if (be16(bytes, 3) !== HEADER_SIZE) {
    throw new Error('.cbh states a record size other than 46 bytes');
  }
  const entries = [];
  const guidingIds = [];
  for (let at = HEADER_SIZE; at < bytes.length; at += HEADER_SIZE) {
    const flags = bytes[at];
    const id = at / HEADER_SIZE;
    if (!(flags & 1)) continue;
    if (flags & 2) {
      guidingIds.push(id);
      continue;
    }
    entries.push({
      id,
      movesOffset: be32(bytes, at + 1),
      annotationsOffset: be32(bytes, at + 5),
      deleted: !!(flags & 0x80),
      whiteId: be24(bytes, at + 9),
      blackId: be24(bytes, at + 12),
      tournamentId: be24(bytes, at + 15),
      annotatorId: be24(bytes, at + 18),
      sourceId: be24(bytes, at + 21),
      date: be24(bytes, at + 24),
      result: bytes[at + 27],
      round: bytes[at + 29],
      subround: bytes[at + 30],
      whiteElo: be16(bytes, at + 31),
      blackElo: be16(bytes, at + 33),
      eco: be16(bytes, at + 35),
      medals: be16(bytes, at + 37),
      annotated: be32(bytes, at + 5) !== 0,
    });
  }
  return { entries, guidingIds };
}

export function gameHeaders(entry, entities) {
  const headers = {
    Event: entities.cbt?.field(entry.tournamentId, 0, 40) || '?',
    Site: entities.cbt?.field(entry.tournamentId, 40, 70) || '?',
    Date: dateString(entry.date),
    Round: roundString(entry.round, entry.subround),
    White: playerName(entities.cbp, entry.whiteId),
    Black: playerName(entities.cbp, entry.blackId),
    Result: resultString(entry.result),
  };
  const eco = ecoString(entry.eco);
  if (eco) headers.ECO = eco;
  if (entry.whiteElo) headers.WhiteElo = String(entry.whiteElo);
  if (entry.blackElo) headers.BlackElo = String(entry.blackElo);
  const annotator = entities.cbc?.field(entry.annotatorId, 0, 45);
  if (annotator) headers.Annotator = annotator;
  const source = entities.cbs?.field(entry.sourceId, 0, 25);
  if (source) headers.Source = source;
  return headers;
}
