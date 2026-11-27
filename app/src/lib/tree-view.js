// Renders a move tree as nested notation: the first child of a node continues
// the line, and every other child becomes an indented parenthesised variation.
import { pathTo } from './tree.js';

const escapeHtml = (value) => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

function moveHtml(node, currentId, pathIds, startOfLine) {
  const number = Math.ceil(node.ply / 2);
  const prefix = node.color === 'w' ? `${number}.` : (startOfLine ? `${number}...` : '');
  const classes = ['tree-move'];
  if (node.id === currentId) classes.push('current');
  if (pathIds.has(node.id)) classes.push('on-path');
  const nags = (node.nags || []).map((nag) => ({ 1: '!', 2: '?', 3: '!!', 4: '??', 5: '!?', 6: '?!' }[nag] || '')).join('');
  const comment = node.comment
    ? `<span class="tree-comment" title="${escapeHtml(node.comment)}">${escapeHtml(node.comment)}</span>`
    : '';

  let html = `<span class="tree-item">${prefix ? `<span class="tree-num">${prefix}</span>` : ''}<button type="button" class="${classes.join(' ')}" data-node="${node.id}">${escapeHtml(node.san)}${nags}</button>${comment}</span>`;

  for (const variation of node.children.slice(1)) {
    html += `<span class="tree-variation"><span class="tree-paren" aria-hidden="true">(</span>${lineHtml(variation, currentId, pathIds)}<span class="tree-paren" aria-hidden="true">)</span></span>`;
  }
  return html;
}

function lineHtml(firstNode, currentId, pathIds) {
  if (!firstNode) return '';
  let html = '';
  let cursor = firstNode;
  let first = true;
  while (cursor) {
    html += `${html ? ' ' : ''}${moveHtml(cursor, currentId, pathIds, first)}`;
    cursor = cursor.children[0] || null;
    first = false;
  }
  return html;
}

export function moveTreeHtml(root, currentNode) {
  if (!root || !root.children.length) {
    return '<div class="empty-state">No moves yet. Play one on the board to begin.</div>';
  }
  const pathIds = new Set(pathTo(currentNode).map((node) => node.id));
  const currentId = currentNode ? currentNode.id : null;
  const main = lineHtml(root.children[0], currentId, pathIds);
  const extras = root.children.slice(1)
    .map((node) => `<span class="tree-variation"><span class="tree-paren" aria-hidden="true">(</span>${lineHtml(node, currentId, pathIds)}<span class="tree-paren" aria-hidden="true">)</span></span>`)
    .join(' ');
  return `<div class="tree-list">${main}${extras ? ` ${extras}` : ''}</div>`;
}
