import '../styles/main.css';
import { Chess } from 'chess.js';
import { Chessboard } from '../lib/board.js';
import { readStore, writeStore } from '../lib/storage.js';
import {
  makeRoot, loadTree, storeTree, playUci, findNode, promoteNode, removeNode,
  countNodes, lastMainlineNode, exportPgn, importPgn,
} from '../lib/tree.js';
import { moveTreeHtml } from '../lib/tree-view.js';
import { copyText, downloadPgn, readFileText } from '../lib/pgn-file.js';

const DEFAULT_HEADERS = { Event: 'Analysis', White: 'White', Black: 'Black' };
let root = loadTree(readStore('analysis.tree', null)) || makeRoot();
let headers = { ...DEFAULT_HEADERS, ...readStore('analysis.headers', {}) };
let cursor = root;
let board = null;
let statusTimer = null;

document.getElementById('analysis').innerHTML = `
  <div class="section-head">
    <div>
      <p class="eyebrow">Free board</p>
      <h1>Analysis board</h1>
      <p>Build a line, branch from any earlier move, and take the whole tree with you as a PGN file.</p>
    </div>
    <div class="row wrap">
      <button class="btn btn-small" type="button" id="new-board-btn">New board</button>
      <button class="btn btn-small" type="button" id="copy-fen-btn">Copy FEN</button>
    </div>
  </div>

  <div class="workspace workspace-two analysis-layout">
    <div class="board-column">
      <div class="player-strip top">
        <span class="player-name"><span class="player-dot"></span><span id="analysis-top-name">Position</span></span>
        <span class="small muted" id="analysis-turn">White to move</span>
      </div>
      <div class="board-frame"><div id="analysis-board"></div></div>
      <div class="player-strip bottom">
        <span class="player-name"><span class="player-dot"></span>You</span>
        <span class="small muted" id="analysis-move-no">Move 1</span>
      </div>
      <div class="board-status" id="analysis-status" role="status" aria-live="polite">Play a move. Playing from an earlier move starts a variation.</div>
      <div class="study-controls">
        <button class="btn btn-small btn-icon" type="button" id="first-btn" title="Starting position" aria-label="Starting position">⏮</button>
        <button class="btn btn-small btn-icon" type="button" id="prev-btn" title="Previous move" aria-label="Previous move">◀</button>
        <button class="btn btn-small btn-icon" type="button" id="next-btn" title="Next main move" aria-label="Next main move">▶</button>
        <button class="btn btn-small btn-icon" type="button" id="last-btn" title="End of main line" aria-label="End of main line">⏭</button>
        <button class="btn btn-small btn-icon" type="button" id="flip-btn" title="Flip board" aria-label="Flip board">⇅</button>
      </div>
      <div class="row wrap" style="margin-top: 10px">
        <button class="btn btn-small" type="button" id="promote-btn">Make main line</button>
        <button class="btn btn-small" type="button" id="delete-btn">Delete move</button>
        <button class="btn btn-small" type="button" id="copy-pgn-btn">Copy PGN</button>
        <button class="btn btn-small btn-primary" type="button" id="download-pgn-btn">Download .pgn</button>
      </div>

      <section class="panel" style="margin-top: 16px">
        <div class="panel-head"><h3>Set up a position</h3></div>
        <div class="panel-body">
          <div class="row wrap">
            <input class="input" id="analysis-fen" aria-label="FEN" placeholder="Paste a FEN (or leave empty for the start position)" style="flex:1 1 260px" />
            <button class="btn btn-small" type="button" id="load-fen-btn">Load FEN</button>
          </div>
          <p class="small muted" style="margin: 8px 0 0">A new analysis starts from the normal opening position.</p>
        </div>
      </section>
    </div>

    <aside class="stack">
      <section class="panel">
        <div class="panel-head"><h2>Move tree</h2><span class="pill pill-accent" id="analysis-count"></span></div>
        <div class="panel-body tight"><div class="moves" id="analysis-moves"></div></div>
        <div class="panel-footer small muted">Click a move to jump there. Play another move from that point to nest a new variation.</div>
      </section>

      <section class="panel">
        <div class="panel-head"><h3>Comment on this move</h3></div>
        <div class="panel-body">
          <textarea class="input study-note" id="analysis-comment" placeholder="Write a note for this position…"></textarea>
          <p class="small muted" style="margin: 8px 0 0">Saved with the move and included in the PGN in braces.</p>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head"><h3>PGN export</h3><span class="small muted">.pgn</span></div>
        <div class="panel-body tight">
          <pre class="pgn-preview" id="pgn-preview"></pre>
          <div class="row wrap" style="margin: 8px">
            <label class="small muted" for="pgn-event">Event</label>
            <input class="input" id="pgn-event" maxlength="80" />
          </div>
          <div class="row wrap" style="margin: 8px">
            <label class="small muted" for="pgn-white">White</label>
            <input class="input" id="pgn-white" maxlength="60" />
            <label class="small muted" for="pgn-black">Black</label>
            <input class="input" id="pgn-black" maxlength="60" />
          </div>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head"><h3>Import PGN</h3></div>
        <div class="panel-body">
          <textarea class="input pgn-input" id="pgn-input" placeholder='[Event "Game"]&#10;&#10;1. e4 e5 2. Nf3 (2. Bc4 Nc6) 2... Nc6'></textarea>
          <div class="row wrap" style="margin-top: 8px">
            <input type="file" id="pgn-file" accept=".pgn,text/plain" class="file-input" aria-label="Choose a PGN file" />
            <button class="btn btn-small btn-primary" type="button" id="import-pgn-btn">Import</button>
          </div>
          <p class="small muted" style="margin: 8px 0 0">Headers, comments and nested variations are read back into the board.</p>
        </div>
      </section>
    </aside>
  </div>
`;

const $ = (id) => document.getElementById(id);
$('pgn-event').value = headers.Event || DEFAULT_HEADERS.Event;
$('pgn-white').value = headers.White || DEFAULT_HEADERS.White;
$('pgn-black').value = headers.Black || DEFAULT_HEADERS.Black;
const statusEl = $('analysis-status');

function setStatus(text, kind = '') {
  if (statusTimer) clearTimeout(statusTimer);
  statusEl.textContent = text;
  statusEl.className = `board-status ${kind}`.trim();
}

function simpleStatus(text, kind = '') {
  setStatus(text, kind);
  statusTimer = setTimeout(() => {
    setStatus('Play a move. Playing from an earlier move starts a variation.');
  }, 3200);
}

function lastMoveOf(node) {
  if (!node || !node.uci) return null;
  return { from: node.uci.slice(0, 2), to: node.uci.slice(2, 4) };
}

function save() {
  writeStore('analysis.tree', storeTree(root));
  writeStore('analysis.headers', headers);
}

function readHeaders() {
  headers.Event = $('pgn-event').value.trim() || 'Analysis';
  headers.White = $('pgn-white').value.trim() || 'White';
  headers.Black = $('pgn-black').value.trim() || 'Black';
  save();
  return headers;
}

function currentPgn() {
  return exportPgn(root, readHeaders());
}

function renderMoves() {
  $('analysis-moves').innerHTML = moveTreeHtml(root, cursor);
  $('analysis-count').textContent = `${countNodes(root)} move${countNodes(root) === 1 ? '' : 's'}`;
}

function renderPgn() {
  $('pgn-preview').textContent = currentPgn();
}

function renderAll() {
  board.setPosition(cursor.fen, lastMoveOf(cursor));
  renderMoves();
  renderPgn();
  const game = new Chess(cursor.fen);
  $('analysis-turn').textContent = `${game.turn() === 'w' ? 'White' : 'Black'} to move`;
  $('analysis-move-no').textContent = `Move ${Math.ceil(cursor.ply / 2) || 1}`;
  $('analysis-comment').value = cursor.comment || '';
  $('promote-btn').disabled = !cursor.parent;
  $('delete-btn').disabled = !cursor.parent;
  save();
}

function goTo(node) {
  cursor = node || root;
  renderAll();
}

function handleMove(move) {
  const uci = `${move.from}${move.to}${move.promotion || ''}`;
  const existing = cursor.children.find((child) => child.uci === uci);
  if (existing) {
    cursor = existing;
    simpleStatus('That move is already in the tree.');
  } else {
    const wasBranch = cursor.parent || cursor.children.length > 0;
    const node = playUci(cursor, uci);
    if (!node) return false;
    cursor = node;
    simpleStatus(wasBranch ? 'Saved as a nested variation.' : `Added ${move.san} to the main line.`, 'good');
  }
  renderAll();
  return true;
}

function doImport(text) {
  try {
    const result = importPgn(text);
    root = result.root;
    cursor = root;
    for (const key of ['Event', 'Site', 'Date', 'Round', 'White', 'Black', 'Result']) {
      if (result.headers[key]) headers[key] = result.headers[key];
    }
    $('pgn-event').value = headers.Event || 'Analysis';
    $('pgn-white').value = headers.White || 'White';
    $('pgn-black').value = headers.Black || 'Black';
    renderAll();
    setStatus(`Imported ${result.moves} moves with their variations.`, 'good');
    return true;
  } catch (error) {
    setStatus(error.message || 'That PGN could not be read.', 'bad');
    return false;
  }
}

board = new Chessboard($('analysis-board'), { fen: cursor.fen, onMove: handleMove });

$('analysis-moves').addEventListener('click', (event) => {
  const button = event.target.closest('[data-node]');
  if (!button) return;
  const node = findNode(root, button.dataset.node);
  if (node) goTo(node);
});

$('analysis-comment').addEventListener('input', (event) => {
  cursor.comment = event.target.value;
  renderMoves();
  renderPgn();
  save();
});
for (const id of ['pgn-event', 'pgn-white', 'pgn-black']) {
  $(id).addEventListener('input', renderPgn);
}

$('first-btn').addEventListener('click', () => goTo(root));
$('prev-btn').addEventListener('click', () => goTo(cursor.parent || root));
$('next-btn').addEventListener('click', () => goTo(cursor.children[0] || cursor));
$('last-btn').addEventListener('click', () => goTo(lastMainlineNode(root)));
$('flip-btn').addEventListener('click', () => board.flip());

$('promote-btn').addEventListener('click', () => {
  if (!cursor.parent) return;
  promoteNode(cursor);
  renderAll();
  simpleStatus('This move is now the main line here.', 'good');
});
$('delete-btn').addEventListener('click', () => {
  if (!cursor.parent) return;
  const parent = removeNode(cursor);
  goTo(parent);
  simpleStatus('Move and its variations removed.');
});

$('copy-fen-btn').addEventListener('click', async () => {
  const ok = await copyText(cursor.fen);
  setStatus(ok ? 'FEN copied to the clipboard.' : `FEN: ${cursor.fen}`, ok ? 'good' : '');
});
$('copy-pgn-btn').addEventListener('click', async () => {
  const ok = await copyText(currentPgn());
  simpleStatus(ok ? 'PGN copied to the clipboard.' : 'Copy is unavailable; use Download .pgn.', ok ? 'good' : 'bad');
});
$('download-pgn-btn').addEventListener('click', () => {
  downloadPgn(currentPgn(), 'analysis.pgn');
  simpleStatus('PGN file downloaded.', 'good');
});

$('new-board-btn').addEventListener('click', () => {
  root = makeRoot();
  cursor = root;
  headers = { ...DEFAULT_HEADERS };
  $('pgn-event').value = headers.Event;
  $('pgn-white').value = headers.White;
  $('pgn-black').value = headers.Black;
  $('pgn-input').value = '';
  renderAll();
  setStatus('A fresh board. Play a move to begin.', 'good');
});

$('load-fen-btn').addEventListener('click', () => {
  const fen = $('analysis-fen').value.trim();
  try {
    const game = new Chess(fen || undefined);
    root = makeRoot(game.fen());
    cursor = root;
    renderAll();
    setStatus(fen ? 'Position loaded.' : 'Back to the starting position.', 'good');
  } catch {
    setStatus('That FEN is not valid.', 'bad');
  }
});

$('import-pgn-btn').addEventListener('click', () => doImport($('pgn-input').value));
$('pgn-file').addEventListener('change', async (event) => {
  try {
    const text = await readFileText(event.target.files[0]);
    $('pgn-input').value = text;
    doImport(text);
  } catch (error) {
    setStatus(error.message || 'Could not read the file.', 'bad');
  }
});

document.addEventListener('keydown', (event) => {
  if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
  if (event.key === 'ArrowLeft') goTo(cursor.parent || root);
  if (event.key === 'ArrowRight') goTo(cursor.children[0] || cursor);
});

const autoImport = readStore('analysis.autoImport', null);
if (autoImport) {
  writeStore('analysis.autoImport', null);
  doImport(autoImport);
} else {
  renderAll();
}
