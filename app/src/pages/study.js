import '../styles/main.css';
import { Chess } from 'chess.js';
import { Chessboard } from '../lib/board.js';
import { seedStudies, flattenChapters } from '../data/studies.js';
import { readStore, writeStore } from '../lib/storage.js';
import { href } from '../lib/route.js';
import {
  makeRoot, loadTree, storeTree, treeFromUci, nodeAtPly, playUci, findNode,
  promoteNode, removeNode, countNodes, lastMainlineNode, exportPgn, importPgn,
} from '../lib/tree.js';
import { moveTreeHtml } from '../lib/tree-view.js';
import { copyText, downloadPgn } from '../lib/pgn-file.js';

const legacyCustom = readStore('study.customChapters', []);
let customChapters = readStore('study.customChapters2', legacyCustom);
let savedTrees = readStore('study.trees2', {});
const notes = readStore('study.notes2', {});
let allChapters = buildChapters();
let current = null;
let root = null;
let cursor = null;
let board = null;

document.getElementById('study').innerHTML = `
  <div class="section-head">
    <div>
      <p class="eyebrow">Learn a line</p>
      <h1>Studies</h1>
      <p>Step through a chapter, fork a variation from any move, and keep your notes beside the board.</p>
    </div>
    <div class="row wrap">
      <button class="btn btn-small" type="button" id="copy-fen-btn">Copy FEN</button>
      <button class="btn btn-small" type="button" id="copy-pgn-btn">Copy PGN</button>
      <button class="btn btn-small" type="button" id="download-pgn-btn">Download .pgn</button>
      <a class="btn btn-small btn-primary" href="${href('analysis/')}">Analysis board</a>
    </div>
  </div>

  <div class="workspace workspace-three study-layout">
    <section class="panel">
      <div class="panel-head"><h2>Chapters</h2><span class="small muted" id="chapter-count"></span></div>
      <div class="chapter-list" id="chapter-list"></div>
      <form class="new-chapter-form" id="new-chapter-form">
        <input class="input" id="new-chapter-title" placeholder="New chapter title" maxlength="60" aria-label="New chapter title" required />
        <button class="btn btn-small btn-primary" type="submit">Add</button>
      </form>
    </section>

    <div class="board-column">
      <div class="player-strip top">
        <span class="player-name"><span class="player-dot"></span><span id="study-opponent">Study line</span></span>
        <span class="small muted" id="turn-label">White to move</span>
      </div>
      <div class="board-frame"><div id="study-board"></div></div>
      <div class="player-strip bottom">
        <span class="player-name"><span class="player-dot"></span>You</span>
        <span class="small muted" id="study-move-no">Move 1</span>
      </div>
      <div class="study-controls">
        <button class="btn btn-small btn-icon" type="button" id="first-btn" title="First position" aria-label="First position">⏮</button>
        <button class="btn btn-small btn-icon" type="button" id="prev-btn" title="Previous move" aria-label="Previous move">◀</button>
        <button class="btn btn-small btn-icon" type="button" id="next-btn" title="Next move" aria-label="Next move">▶</button>
        <button class="btn btn-small btn-icon" type="button" id="last-btn" title="Last move" aria-label="Last move">⏭</button>
        <button class="btn btn-small btn-icon" type="button" id="flip-btn" title="Flip board" aria-label="Flip board">⇅</button>
      </div>
      <div class="board-status" id="study-status" role="status" aria-live="polite" style="margin-top: 10px">Choose a chapter to begin.</div>
      <div class="row wrap" style="margin-top: 10px">
        <button class="btn btn-small" type="button" id="promote-btn">Make main line</button>
        <button class="btn btn-small" type="button" id="delete-btn">Delete move</button>
        <button class="btn btn-small" type="button" id="chapter-here-btn">New chapter here</button>
      </div>
    </div>

    <aside class="stack">
      <section class="panel">
        <div class="panel-head"><h2 id="line-title">Moves</h2><span class="pill pill-accent" id="move-count"></span></div>
        <div class="panel-body tight"><div class="moves" id="moves-list"></div></div>
        <div class="panel-footer small muted">Click a move to jump there. Play another move from an earlier point to nest a variation.</div>
      </section>

      <section class="panel">
        <div class="panel-head"><h3>Comment on this move</h3></div>
        <div class="panel-body">
          <textarea class="input study-note" id="study-note" placeholder="Write what you want to remember here…"></textarea>
          <p class="small muted" style="margin: 8px 0 0">Saved with this position and included in the PGN in braces.</p>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head"><h3>PGN</h3><span class="small muted">export &amp; import</span></div>
        <div class="panel-body tight">
          <pre class="pgn-preview" id="study-pgn"></pre>
          <div class="panel-body">
            <textarea class="input pgn-input" id="study-pgn-input" placeholder="Paste PGN with variations here…"></textarea>
            <button class="btn btn-small" type="button" id="import-pgn-btn" style="margin-top: 8px">Import into this chapter</button>
          </div>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head"><h3>About this chapter</h3></div>
        <div class="panel-body">
          <p id="chapter-about"></p>
          <div class="stat-line"><span>Study</span><span id="chapter-study"></span></div>
          <div class="stat-line"><span>Moves</span><span id="chapter-moves"></span></div>
          <div class="stat-line"><span>Position</span><span class="mono" id="chapter-fen-short"></span></div>
        </div>
      </section>
    </aside>
  </div>
`;

const $ = (id) => document.getElementById(id);

function buildChapters() {
  return [
    ...flattenChapters(seedStudies).map((chapter) => ({
      ...chapter,
      tree: savedTrees[chapter.id] || null,
    })),
    ...customChapters,
  ];
}

function chapterTree(chapter) {
  if (!chapter) return makeRoot();
  if (savedTrees[chapter.id]) return loadTree(savedTrees[chapter.id]) || makeRoot(chapter.fen);
  if (chapter.tree) return loadTree(chapter.tree) || makeRoot(chapter.fen);
  if (chapter.moves) {
    const tree = treeFromUci(chapter.fen || new Chess().fen(), chapter.moves);
    for (const [ply, text] of Object.entries(chapter.annotations || {})) {
      const node = nodeAtPly(tree, Number(ply));
      if (node && text) node.comment = text;
    }
    return tree;
  }
  return makeRoot(chapter.fen || new Chess().fen());
}

function chapterCount(chapter) {
  if (savedTrees[chapter.id]) return countNodes(loadTree(savedTrees[chapter.id]));
  if (chapter.tree) return countNodes(loadTree(chapter.tree));
  return (chapter.moves || []).length;
}

function persistCurrent() {
  if (!current) return;
  if (current.studyId) {
    savedTrees[current.id] = storeTree(root);
    writeStore('study.trees2', savedTrees);
  } else {
    const stored = storeTree(root);
    customChapters = customChapters.map((chapter) =>
      chapter.id === current.id ? { ...chapter, tree: stored } : chapter,
    );
    writeStore('study.customChapters2', customChapters);
  }
  allChapters = buildChapters();
}

function setStatus(text) {
  $('study-status').textContent = text;
}

function lastMoveOf(node) {
  if (!node || !node.uci) return null;
  return { from: node.uci.slice(0, 2), to: node.uci.slice(2, 4) };
}

function pgnHeaders() {
  const game = new Chess(cursor.fen);
  return {
    Event: current.title,
    Site: current.studyTitle || 'Your chapters',
    Date: new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
    Round: '-',
    White: game.turn() === 'w' ? 'White' : 'Black',
    Black: game.turn() === 'w' ? 'Black' : 'White',
    Result: '*',
  };
}

function currentPgn() {
  return exportPgn(root, pgnHeaders());
}

function renderChapters() {
  const groups = new Map();
  for (const chapter of allChapters) {
    const group = chapter.studyTitle || 'Your chapters';
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(chapter);
  }
  $('chapter-count').textContent = `${allChapters.length} total`;
  $('chapter-list').innerHTML = [...groups.entries()].map(([group, chapters]) => `
    <div class="small muted" style="padding: 10px 12px 4px; text-transform: uppercase; letter-spacing: .08em">${group}</div>
    ${chapters.map((chapter) => `
      <button type="button" class="list-item${current && chapter.id === current.id ? ' active' : ''}" data-id="${chapter.id}">
        <span class="chapter-title">${chapter.title}</span>
        <small>${chapterCount(chapter)}</small>
      </button>`).join('')}
  `).join('');

  document.querySelectorAll('#chapter-list .list-item').forEach((button) => {
    button.addEventListener('click', () => loadChapter(button.dataset.id));
  });
}

function renderMoves() {
  $('line-title').textContent = current.title;
  const total = countNodes(root);
  $('move-count').textContent = `${total} move${total === 1 ? '' : 's'}`;
  $('moves-list').innerHTML = moveTreeHtml(root, cursor);
  document.querySelectorAll('#moves-list [data-node]').forEach((button) => {
    button.addEventListener('click', () => {
      const node = findNode(root, button.dataset.node);
      if (node) goTo(node);
    });
  });
}

function renderInfo() {
  $('chapter-about').textContent =
    'Follow the main line, play an earlier move to fork a variation, or promote any move back to the main line.';
  $('chapter-study').textContent = current.studyTitle || 'Your chapters';
  $('chapter-moves').textContent = String(countNodes(root));
  $('chapter-fen-short').textContent = cursor.fen.split(' ').slice(0, 4).join(' ');
  $('study-opponent').textContent = current.title;
  $('study-move-no').textContent = `Move ${Math.ceil(cursor.ply / 2) || 1}`;
  const game = new Chess(cursor.fen);
  $('turn-label').textContent = `${game.turn() === 'w' ? 'White' : 'Black'} to move`;
  $('promote-btn').disabled = !cursor.parent;
  $('delete-btn').disabled = !cursor.parent;

  const key = `${current.id}:${cursor.id}`;
  const noteKey = notes[key] || '';
  const noteEl = $('study-note');
  noteEl.value = cursor.comment || '';
  noteEl.oninput = () => {
    cursor.comment = noteEl.value;
    notes[key] = noteEl.value;
    writeStore('study.notes2', notes);
    persistCurrent();
    renderMoves();
    $('study-pgn').textContent = currentPgn();
  };
  $('study-pgn').textContent = currentPgn();
}

function renderAll() {
  board.setPosition(cursor.fen, lastMoveOf(cursor));
  renderChapters();
  renderMoves();
  renderInfo();
  saveLastPosition();
}

function saveLastPosition() {
  writeStore('study.lastChapter', current.id);
  history.replaceState(null, '', `?chapter=${encodeURIComponent(current.id)}`);
}

function goTo(node) {
  cursor = node || root;
  const annotation = cursor.comment;
  setStatus(annotation || (cursor === root ? 'Starting position.' : `Move ${cursor.ply} of ${countNodes(root)}.`));
  renderAll();
}

function loadChapter(id) {
  current = allChapters.find((chapter) => chapter.id === id) || allChapters[0];
  root = chapterTree(current);
  cursor = root;
  if (!board) {
    board = new Chessboard($('study-board'), { fen: cursor.fen, onMove: handleMove });
  } else {
    board.setPosition(cursor.fen, null);
  }
  setStatus('Choose a move or play one on the board.');
  renderAll();
}

function handleMove(move) {
  const uci = `${move.from}${move.to}${move.promotion || ''}`;
  const existing = cursor.children.find((child) => child.uci === uci);
  if (existing) {
    cursor = existing;
    setStatus('That move is already in this chapter.');
  } else {
    const wasBranch = Boolean(cursor.parent || cursor.children.length);
    const node = playUci(cursor, uci);
    if (!node) return false;
    cursor = node;
    persistCurrent();
    setStatus(wasBranch ? `Saved ${move.san} as a nested variation.` : `Added ${move.san} to the main line.`);
  }
  renderAll();
  return true;
}

$('first-btn').addEventListener('click', () => goTo(root));
$('prev-btn').addEventListener('click', () => goTo(cursor.parent || root));
$('next-btn').addEventListener('click', () => goTo(cursor.children[0] || cursor));
$('last-btn').addEventListener('click', () => goTo(lastMainlineNode(root)));
$('flip-btn').addEventListener('click', () => board.flip());

$('promote-btn').addEventListener('click', () => {
  if (!cursor.parent) return;
  promoteNode(cursor);
  persistCurrent();
  renderAll();
  setStatus('This move is now the main line at this point.');
});
$('delete-btn').addEventListener('click', () => {
  if (!cursor.parent) return;
  const parent = removeNode(cursor);
  persistCurrent();
  goTo(parent);
  setStatus('Move and its variations removed.');
});

$('chapter-here-btn').addEventListener('click', () => {
  const chapter = {
    id: `chapter-${Date.now()}`,
    title: `Line from move ${cursor.ply || 0}`,
    studyTitle: 'Your chapters',
    fen: cursor.fen,
    tree: storeTree(makeRoot(cursor.fen)),
  };
  customChapters.push(chapter);
  writeStore('study.customChapters2', customChapters);
  allChapters = buildChapters();
  loadChapter(chapter.id);
  setStatus('New chapter created from this position.');
});

$('new-chapter-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const title = $('new-chapter-title').value.trim();
  if (!title) return;
  const chapter = {
    id: `chapter-${Date.now()}`,
    title,
    studyTitle: 'Your chapters',
    fen: new Chess().fen(),
    tree: storeTree(makeRoot()),
  };
  customChapters.push(chapter);
  writeStore('study.customChapters2', customChapters);
  allChapters = buildChapters();
  $('new-chapter-title').value = '';
  loadChapter(chapter.id);
  setStatus(`Chapter “${title}” created.`);
});

$('copy-fen-btn').addEventListener('click', async () => {
  const ok = await copyText(cursor.fen);
  setStatus(ok ? 'Position copied to the clipboard.' : `FEN: ${cursor.fen}`);
});
$('copy-pgn-btn').addEventListener('click', async () => {
  const ok = await copyText(currentPgn());
  setStatus(ok ? 'PGN copied to the clipboard.' : 'Copy unavailable; use Download .pgn.');
});
$('download-pgn-btn').addEventListener('click', () => {
  downloadPgn(currentPgn(), `${current.title.replace(/[^\w-]+/g, '-').toLowerCase() || 'study'}.pgn`);
  setStatus('PGN file downloaded.');
});
$('import-pgn-btn').addEventListener('click', () => {
  try {
    const result = importPgn($('study-pgn-input').value);
    root = result.root;
    cursor = root;
    persistCurrent();
    renderAll();
    setStatus(`Imported ${result.moves} moves with their variations.`);
  } catch (error) {
    setStatus(error.message || 'That PGN could not be read.');
  }
});

document.addEventListener('keydown', (event) => {
  if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
  if (event.key === 'ArrowLeft') goTo(cursor.parent || root);
  if (event.key === 'ArrowRight') goTo(cursor.children[0] || cursor);
});

const params = new URLSearchParams(location.search);
if (params.get('view') === 'analysis') {
  location.replace(href('analysis/'));
} else {
  loadChapter(params.get('chapter') || readStore('study.lastChapter', allChapters[0].id));
}
