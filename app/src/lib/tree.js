// A small move-tree engine. The main line is the first child of every node;
// every other child is a variation, and variations can nest to any depth.
// This is the model behind both the analysis board and the study chapters.
import { Chess } from 'chess.js';

let sequence = 0;
const uid = () => `n${Date.now().toString(36)}${(sequence += 1).toString(36)}`;
const START_FEN = new Chess().fen();

function addMove(parent, move, fen, color) {
  const node = {
    id: uid(),
    uci: `${move.from}${move.to}${move.promotion || ''}`,
    san: move.san,
    fen,
    ply: parent.ply + 1,
    color,
    comment: '',
    nags: [],
    children: [],
    parent,
  };
  parent.children.push(node);
  return node;
}

export function makeRoot(fen = START_FEN) {
  const game = new Chess(fen);
  return {
    id: uid(),
    uci: '',
    san: '',
    fen: game.fen(),
    ply: 0,
    color: '',
    comment: '',
    nags: [],
    children: [],
    parent: null,
  };
}

export function isStartFen(fen) {
  return fen === START_FEN;
}

export function playUci(parent, uci) {
  if (!uci || uci.length < 4) return null;
  const game = new Chess(parent.fen);
  const color = game.turn();
  try {
    const move = game.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: uci[4] || 'q',
    });
    return addMove(parent, move, game.fen(), color);
  } catch {
    return null;
  }
}

export function playSan(parent, san) {
  const game = new Chess(parent.fen);
  const color = game.turn();
  try {
    const move = game.move(san, { sloppy: true });
    return addMove(parent, move, game.fen(), color);
  } catch {
    return null;
  }
}

export function treeFromUci(fen, moves = []) {
  const root = makeRoot(fen);
  let node = root;
  for (const uci of moves) {
    const next = playUci(node, uci);
    if (next) node = next;
  }
  return root;
}

export function findNode(root, id) {
  if (!root) return null;
  if (root.id === id) return root;
  for (const child of root.children) {
    const found = findNode(child, id);
    if (found) return found;
  }
  return null;
}

export function nodeAtPly(root, target) {
  if (!root || target <= 0) return root;
  let node = root;
  while (node.children.length && node.ply < target) node = node.children[0];
  return node.ply === target ? node : null;
}

export function pathTo(node) {
  const path = [];
  for (let cursor = node; cursor && cursor.parent; cursor = cursor.parent) path.unshift(cursor);
  return path;
}

export function lastMainlineNode(root) {
  let node = root;
  while (node.children.length) node = node.children[0];
  return node;
}

export function countNodes(root) {
  if (!root) return 0;
  return root.children.reduce((total, child) => total + 1 + countNodes(child), 0);
}

export function promoteNode(node) {
  const parent = node.parent;
  if (!parent) return;
  parent.children = [node, ...parent.children.filter((child) => child !== node)];
}

export function removeNode(node) {
  const parent = node.parent;
  if (!parent) return parent;
  parent.children = parent.children.filter((child) => child !== node);
  return parent;
}

export function uciPath(root, node) {
  return pathTo(node).map((item) => item.uci).filter(Boolean);
}

// Storage format: a plain nested object, with no parent links so it can be
// written to localStorage as JSON.
export function storeTree(root) {
  const walk = (node) => ({
    id: node.id,
    uci: node.uci,
    san: node.san,
    fen: node.fen,
    ply: node.ply,
    color: node.color,
    comment: node.comment || '',
    nags: Array.isArray(node.nags) ? [...node.nags] : [],
    children: node.children.map(walk),
  });
  return walk(root);
}

export function loadTree(data) {
  if (!data || typeof data !== 'object' || !data.fen) return null;
  const walk = (raw, parent) => {
    const node = {
      id: raw.id || uid(),
      uci: raw.uci || '',
      san: raw.san || '',
      fen: raw.fen,
      ply: Number(raw.ply) || 0,
      color: raw.color || '',
      comment: raw.comment || '',
      nags: Array.isArray(raw.nags) ? [...raw.nags] : [],
      children: [],
      parent,
    };
    for (const child of Array.isArray(raw.children) ? raw.children : []) {
      node.children.push(walk(child, node));
    }
    return node;
  };
  try {
    new Chess(data.fen);
    return walk(data, null);
  } catch {
    return null;
  }
}

// ---- PGN ------------------------------------------------------------------

const NAG_SYMBOLS = { 1: '!', 2: '?', 3: '!!', 4: '??', 5: '!?', 6: '?!' };
const SYMBOL_NAGS = Object.fromEntries(Object.entries(NAG_SYMBOLS).map(([n, s]) => [s, Number(n)]));

function moveNumber(node) {
  return Math.ceil(node.ply / 2);
}

function moveTextFrom(node, startOfLine) {
  let text = '';
  let cursor = node;
  let first = true;
  let afterVariation = false;
  while (cursor) {
    const number = moveNumber(cursor);
    const prefix = cursor.color === 'w'
      ? `${number}.`
      : ((first && startOfLine) || afterVariation ? `${number}...` : '');
    const nags = (cursor.nags || []).map((nag) => NAG_SYMBOLS[nag] || '').filter(Boolean).join('');
    const comment = cursor.comment ? ` {${String(cursor.comment).replace(/[{}]/g, '')}}` : '';
    text += `${text ? ' ' : ''}${prefix}${cursor.san}${nags}${comment}`;

    // Alternatives to this move belong after it. Only the move actually
    // written in this line emits them, so a variation never repeats them.
    if (cursor.parent && cursor.parent.children[0] === cursor) {
      for (const variation of cursor.parent.children.slice(1)) {
        text += ` (${moveTextFrom(variation, true)})`;
      }
      afterVariation = cursor.parent.children.length > 1;
    }
    cursor = cursor.children[0] || null;
    first = false;
  }
  return text;
}

export function exportPgn(root, headers = {}) {
  const today = new Date();
  const date = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`;
  const fields = {
    Event: headers.Event || 'Analysis',
    Site: headers.Site || 'ChessCraft',
    Date: headers.Date || date,
    Round: headers.Round || '-',
    White: headers.White || 'White',
    Black: headers.Black || 'Black',
    Result: headers.Result || '*',
  };
  if (!isStartFen(root.fen)) {
    fields.SetUp = '1';
    fields.FEN = root.fen;
  }
  for (const [key, value] of Object.entries(headers)) {
    if (/^[A-Za-z][A-Za-z0-9_]*$/.test(key) && value !== '' && value != null) fields[key] = value;
  }

  const headerLines = Object.entries(fields).map(([key, value]) => `[${key} "${String(value).replace(/"/g, '')}"]`);
  const moves = moveTextFrom(root.children[0] || null, true);
  return `${headerLines.join('\n')}\n\n${moves}${fields.Result !== '*' ? ` ${fields.Result}` : ''}\n`.trim() + '\n';
}

function tokenizePgn(text) {
  const tokens = [];
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (/\s/.test(ch)) { i += 1; continue; }
    if (ch === '{') {
      const end = text.indexOf('}', i + 1);
      const stop = end === -1 ? text.length : end;
      tokens.push({ type: 'comment', value: text.slice(i + 1, stop).trim() });
      i = stop + 1;
      continue;
    }
    if (ch === ';') {
      const end = text.indexOf('\n', i + 1);
      i = end === -1 ? text.length : end + 1;
      continue;
    }
    if (ch === '(' || ch === ')') {
      tokens.push({ type: ch });
      i += 1;
      continue;
    }
    if (ch === '$') {
      let end = i + 1;
      while (end < text.length && /\d/.test(text[end])) end += 1;
      tokens.push({ type: 'nag', value: Number(text.slice(i + 1, end)) });
      i = end;
      continue;
    }
    let end = i;
    while (end < text.length && !/[\s(){};]/.test(text[end])) end += 1;
    const word = text.slice(i, end);
    i = end;
    if (['1-0', '0-1', '1/2-1/2', '*'].includes(word)) continue;
    if (/^\d+[.]*$/.test(word)) continue;
    // Some exports write "1.e4" or "2...Nc6" without a space.
    const numbered = word.match(/^\d+(?:\.{1,3})(.+)$/);
    const san = numbered ? numbered[1] : word;
    if (san) tokens.push({ type: 'san', value: san });
  }
  return tokens;
}

export function importPgn(text) {
  if (!text || !text.trim()) throw new Error('Paste a PGN first.');
  const headers = {};
  const headerRe = /^\[\s*([A-Za-z][A-Za-z0-9_]*)\s+"([^"]*)"\s*\]/gm;
  let match = headerRe.exec(text);
  while (match) {
    headers[match[1]] = match[2];
    match = headerRe.exec(text);
  }
  const body = text.replace(/^\[[^\n]*\]\s*$/gm, ' ');
  const fen = headers.FEN || new Chess().fen();
  let root;
  try {
    root = makeRoot(fen);
  } catch {
    throw new Error('The FEN in that PGN is not valid.');
  }

  let current = root;
  // A PGN variation written after a move is an alternative to that move, so it
  // branches from the move's parent. Remember where to return when it closes.
  const stack = [];
  let made = 0;
  for (const token of tokenizePgn(body)) {
    if (token.type === '(') {
      stack.push({ branch: current.parent || root, after: current });
      current = current.parent || root;
      continue;
    }
    if (token.type === ')') {
      const frame = stack.pop();
      current = frame ? frame.after : root;
      continue;
    }
    if (token.type === 'comment') {
      if (token.value) {
        const target = current === root ? root : current;
        target.comment = target.comment ? `${target.comment} ${token.value}` : token.value;
      }
      continue;
    }
    if (token.type === 'nag') {
      const symbol = NAG_SYMBOLS[token.value];
      if (symbol && current !== root && !current.nags.includes(token.value)) current.nags.push(token.value);
      continue;
    }
    const node = playSan(current, token.value);
    if (node) { current = node; made += 1; }
  }
  if (!made) throw new Error('No moves were found in that PGN.');
  return { root, headers, moves: made };
}
