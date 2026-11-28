// ChessBase-style notation view. Every alternative move is indented under the
// move it replaces, coloured by depth, and keeps its own move numbers. The
// first child of a node remains the main line.
import { pathTo } from './tree.js';

const NAGS = { 1: '!', 2: '?', 3: '!!', 4: '??', 5: '!?', 6: '?!' };

const escapeHtml = (value) => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

function moveRow(node, currentId, pathIds, collapsed, isFirst) {
  const number = Math.ceil(node.ply / 2);
  const prefix = node.color === 'w' ? `${number}.` : `${number}...`;
  const classes = ['cb-move'];
  if (node.id === currentId) classes.push('current');
  if (pathIds.has(node.id)) classes.push('on-path');
  const nags = (node.nags || []).map((nag) => NAGS[nag] || '').join('');
  const comment = node.comment
    ? `<span class="cb-comment">${escapeHtml(node.comment)}</span>`
    : '';
  const extra = node.parent ? node.parent.children.length - 1 : node.children.length - 1;
  const toggle = extra > 0
    ? `<button type="button" class="cb-branch-toggle" data-toggle="${node.id}" title="Show or hide ${extra} variation${extra === 1 ? '' : 's'}" aria-label="Toggle ${extra} variations">${collapsed.has(node.id) ? `+${extra}` : '−'}</button>`
    : '';
  return `<div class="cb-note-row${isFirst ? ' first' : ''}" data-node-row="${node.id}">
    <span class="cb-move-no">${prefix}</span>
    <button type="button" class="${classes.join(' ')}" data-node="${node.id}" aria-current="${node.id === currentId ? 'true' : 'false'}">${escapeHtml(node.san)}${nags ? `<span class="cb-nag">${nags}</span>` : ''}</button>
    ${toggle}${comment}
  </div>`;
}

function renderLine(firstNode, currentId, pathIds, collapsed, depth) {
  if (!firstNode) return '';
  let html = '';
  let cursor = firstNode;
  let first = true;
  while (cursor) {
    html += moveRow(cursor, currentId, pathIds, collapsed, first);
    if (!collapsed.has(cursor.id)) {
      for (const variation of cursor.children.slice(1)) {
        html += `<div class="cb-variation" style="--branch-depth:${depth + 1}">
          ${renderLine(variation, currentId, pathIds, collapsed, depth + 1)}
        </div>`;
      }
    }
    cursor = cursor.children[0] || null;
    first = false;
  }
  return html;
}

export function notationTreeHtml(root, currentNode, collapsed = new Set()) {
  if (!root || !root.children.length) {
    return '<div class="cb-empty">No moves yet. Play one on the board to begin.</div>';
  }
  const pathIds = new Set(pathTo(currentNode).map((node) => node.id));
  let html = '';
  if (root.children.length > 1 && !collapsed.has(root.id)) {
    for (const variation of root.children.slice(1)) {
      html += `<div class="cb-variation root-variation" style="--branch-depth:1">
        ${renderLine(variation, currentNode?.id, pathIds, collapsed, 1)}
      </div>`;
    }
  }
  html += renderLine(root.children[0], currentNode?.id, pathIds, collapsed, 0);
  return `<div class="cb-notation-tree" role="tree">${html}</div>`;
}

// Used after keyboard navigation so the selected move stays visible and
// focusable, matching the way ChessBase follows the current move.
export function focusCurrentMove(container, nodeId) {
  if (!container) return;
  const buttons = container.querySelectorAll('.cb-move');
  buttons.forEach((button) => {
    button.tabIndex = button.dataset.node === nodeId ? 0 : -1;
  });
  const current = container.querySelector(`.cb-move[data-node="${CSS.escape(nodeId || '')}"]`);
  if (current) current.scrollIntoView({ block: 'nearest' });
  return current;
}

// Backwards compatibility for the studies/chapters page.
export const moveTreeHtml = notationTreeHtml;
