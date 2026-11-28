// Decode the .cba annotation record of one classic game. Annotation
// positions refer to the stored depth-first node order produced by moves.js
// (root = -1, first move = 0), not to PGN move numbers.

import { be16, be24, be32, decodeText, le16, signedBe24 } from './binary.js';

const HEAD_LEN = 14;
const ITEM_HEAD_LEN = 6;
const MARK = [1, 0, 0x0e, 0x0e];
const FILES = 'abcdefgh';
const COLORS = { 2: 'G', 3: 'Y', 4: 'R', 7: 'B' };

function clean(text, ownLanguage) {
  let out = text.split('\0')[0];
  if (ownLanguage && [...out].length > 1) out = out.replaceAll('\u0004', '[#]');
  return out.replace(/ +$/, '');
}

function drawingSquare(value) {
  if (!Number.isInteger(value) || value < 1 || value > 64) return null;
  const square = value - 1;
  return `${FILES[Math.floor(square / 8)]}${(square % 8) + 1}`;
}

function squaresToken(pairs) {
  const parts = [];
  for (let i = 1; i < pairs.length; i += 2) {
    const color = COLORS[pairs[i - 1]];
    const square = drawingSquare(pairs[i]);
    if (color && square) parts.push(`${color}${square}`);
  }
  return parts.length ? `[%csl ${parts.join(' ')}]` : null;
}

function arrowsToken(triples) {
  const parts = [];
  for (let i = 2; i < triples.length; i += 3) {
    const color = COLORS[triples[i - 2]];
    const from = drawingSquare(triples[i - 1]);
    const to = drawingSquare(triples[i]);
    if (color && from && to) parts.push(`${color}${from}${to}`);
  }
  return parts.length ? `[%cal ${parts.join(' ')}]` : null;
}

function timeToken(data) {
  if (data.length < 4) return null;
  const [hours, minutes, seconds, hundredths] = data;
  if (minutes >= 60 || seconds >= 60) return null;
  let out = `[%emt ${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  if (hundredths) out += `.${String(hundredths).padStart(2, '0')}`;
  return `${out}]`;
}

function evaluationToken(data) {
  if (data.length < 6) return null;
  const short = (at) => {
    const value = le16(data, at);
    return value > 0x7fff ? value - 0x10000 : value;
  };
  const [value, kind, depth] = [short(0), short(2), short(4)];
  const score = kind === 1
    ? (value > 0 ? 32767 - value : -32767 - value)
    : value;
  return `[%eval ${score},${depth}]`;
}

function medalToken(data) {
  if (data.length < 4) return null;
  return `[%mdl ${be32(data, 0)}]`;
}

function mainlineLast(nodes) {
  let node = nodes[0];
  let found = false;
  while (node?.children.length) {
    node = node.children[0];
    found = true;
  }
  return found ? node : null;
}

export function applyAnnotations(record, id, nodes) {
  const warnings = [];
  const head = record.head;
  if (head.length < HEAD_LEN) throw new Error('annotation head is shorter than 14 bytes');
  if (be24(head, 0) !== id) throw new Error(`annotation record belongs to game ${be24(head, 0)}, not ${id}`);
  for (let i = 0; i < 4; i += 1) {
    if (head[3 + i] !== MARK[i]) throw new Error('annotation record has an unexpected marker');
  }
  const statedSize = be32(head, 10);
  if (statedSize !== HEAD_LEN + record.bytes.length) {
    throw new Error(`annotation record states ${statedSize} bytes`);
  }

  const items = [];
  let at = 0;
  while (at < record.bytes.length) {
    const data = record.bytes.subarray(at);
    if (data.length < ITEM_HEAD_LEN) throw new Error(`annotation item at +${at} is truncated`);
    const position = signedBe24(data, 0);
    const kind = data[3];
    const size = be16(data, 4);
    if (size < ITEM_HEAD_LEN || size > data.length) {
      throw new Error(`annotation item at +${at} has an invalid size ${size}`);
    }
    const payload = data.subarray(ITEM_HEAD_LEN, size);
    items.push({ position, kind, payload });
    at += size;
  }
  const statedCount = be24(head, 7);
  if (statedCount === 0 || statedCount - 1 !== items.length) {
    warnings.push(`annotation item count ${statedCount} does not match ${items.length} items`);
  }

  const notes = nodes.map(() => ({ before: [], texts: [], evaluations: [], times: [], squares: [], arrows: [], medals: [] }));
  const totalMoves = nodes.length - 1;
  const fallback = mainlineLast(nodes);
  for (const item of items) {
    let index = null;
    if (item.position === -1) index = 0;
    else if (item.position >= 0 && item.position < totalMoves) index = item.position + 1;
    else if (totalMoves > 0) index = nodes.indexOf(fallback);
    if (index === null) continue;
    const node = nodes[index];
    const note = notes[index];
    if (item.kind === 0x02 || item.kind === 0x82) {
      if (item.payload.length < 2) {
        warnings.push(`a text annotation at position ${item.position} has no language byte`);
        continue;
      }
      const text = clean(decodeText(item.payload, 2), item.payload[1] !== 7);
      if (item.kind === 0x82) note.before.push(text);
      else if (text) note.texts.push(text);
    } else if (item.kind === 0x03) {
      if (item.payload.length > 3) {
        warnings.push(`a NAG annotation at position ${item.position} has ${item.payload.length} bytes`);
        continue;
      }
      const onMove = item.payload[0] || 0;
      const onPosition = item.payload[1] || 0;
      const prefix = item.payload[2] || 0;
      for (const nag of [prefix, onMove, onPosition]) {
        if (nag && !node.nags.includes(nag)) node.nags.push(nag);
      }
    } else if (item.kind === 0x04) {
      const square = squaresToken([...item.payload]);
      if (square) note.squares.push(square);
    } else if (item.kind === 0x05) {
      const arrow = arrowsToken([...item.payload]);
      if (arrow) note.arrows.push(arrow);
    } else if (item.kind === 0x07) {
      const time = timeToken(item.payload);
      if (time) note.times.push(time);
    } else if (item.kind === 0x21) {
      const evaluation = evaluationToken(item.payload);
      if (evaluation) note.evaluations.push(evaluation);
    } else if (item.kind === 0x22) {
      const medal = medalToken(item.payload);
      if (medal) note.medals.push(medal);
    }
  }

  for (let i = 0; i < nodes.length; i += 1) {
    const note = notes[i];
    const parts = [
      ...note.before,
      ...note.evaluations,
      ...note.times,
      ...note.squares,
      ...note.arrows,
      ...note.medals,
      ...note.texts,
    ].filter(Boolean);
    if (!parts.length) continue;
    const comment = parts.join(' ');
    nodes[i].comment = nodes[i].comment ? `${nodes[i].comment} ${comment}` : comment;
  }
  return warnings;
}
