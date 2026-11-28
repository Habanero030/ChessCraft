import '../styles/main.css';
import { Chess } from 'chess.js';
import { Chessboard } from '../lib/board.js';
import { readStore, writeStore } from '../lib/storage.js';
import {
  makeRoot, loadTree, storeTree, playUci, playSan, findNode, promoteNode,
  removeNode, countNodes, lastLineNode, nextSibling, prevSibling,
  exportPgn, exportPgnGames, importPgnGames,
} from '../lib/tree.js';
import { notationTreeHtml, focusCurrentMove } from '../lib/tree-view.js';
import {
  copyText, savePgnFile, readFileText, fileExtension, baseName, filesFromInput,
} from '../lib/pgn-file.js';

const DEFAULT_HEADERS = {
  Event: 'Analysis', Site: 'ChessCraft', Date: new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
  Round: '-', White: 'White', Black: 'Black', Result: '*',
};
const CBH_SET = new Set(['cbh', 'cbg', 'cba', 'cbp', 'cbt', 'cbc', 'cbs', 'cbj', '2cbh', '2cbg', '2cba', '2lid']);
const HEADER_KEYS = ['Event', 'Site', 'Date', 'Round', 'White', 'Black', 'Result', 'ECO', 'WhiteElo', 'BlackElo'];

const escapeHtml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function makeDocument(name = 'New game', headers = {}, root = makeRoot(), source = '') {
  return { name, headers: { ...DEFAULT_HEADERS, ...headers }, root, source };
}

function normalizeStored(raw) {
  const tree = loadTree(raw?.tree);
  if (!tree) return null;
  return makeDocument(raw.name || 'Imported game', raw.headers || {}, tree, raw.source || '');
}

function loadDocuments() {
  const stored = readStore('analysis.games', null);
  if (Array.isArray(stored) && stored.length) {
    const docs = stored.map(normalizeStored).filter(Boolean);
    if (docs.length) return docs;
  }
  const legacy = loadTree(readStore('analysis.tree', null));
  if (legacy) {
    return [makeDocument('Analysis board', readStore('analysis.headers', {}), legacy)];
  }
  return [makeDocument()];
}

let games = loadDocuments();
let activeGame = 0;
let root = games[activeGame].root;
let headers = games[activeGame].headers;
let cursor = root;
let collapsed = new Set();
let board = null;
let statusTimer = null;
let activeTab = 'notation';

document.getElementById('analysis').innerHTML = `
  <div class="cb-workspace" id="cb-workspace">
    <aside class="cb-left-rail" id="cb-left-rail">
      <div class="cb-pane-caption">
        <span>Games</span>
        <span class="cb-caption-count" id="game-count"></span>
      </div>
      <div class="cb-file-tools">
        <button type="button" id="new-game-btn" title="New game (Ctrl+N)">＋ New</button>
        <button type="button" id="open-btn" title="Open .pgn or CBH database (Ctrl+O)">Open…</button>
        <button type="button" id="save-btn" title="Save PGN (Ctrl+S)">Save</button>
        <input type="file" id="open-file" multiple accept=".pgn,.cbh,.cbg,.cba,.cbp,.cbt,.cbc,.cbs,.cbj,.2cbh,.2cbg,.2cba,.2lid,text/plain" hidden />
      </div>
      <div class="cb-doc-tabs" id="doc-tabs" aria-label="Open games"></div>
      <div class="cb-game-list" id="game-list" role="listbox" aria-label="Games"></div>
      <div class="cb-recent-block">
        <div class="cb-pane-caption small">Recent files</div>
        <div class="cb-recent-list" id="recent-list"></div>
      </div>
    </aside>

    <section class="cb-center">
      <div class="cb-board-header">
        <div class="cb-game-heading">
          <span class="cb-live-dot" aria-hidden="true"></span>
          <span id="game-title">New game</span>
          <span class="cb-game-result" id="game-result"></span>
        </div>
        <div class="cb-toolstrip">
          <button type="button" id="first-btn" title="First position (Home)">⏮</button>
          <button type="button" id="prev-btn" title="Previous move (←)">◀</button>
          <button type="button" id="next-btn" title="Next move (→)">▶</button>
          <button type="button" id="last-btn" title="Last position (End)">⏭</button>
          <span class="cb-tool-sep"></span>
          <button type="button" id="flip-btn" title="Flip board">⇅</button>
          <button type="button" id="copy-fen-btn" title="Copy FEN">FEN</button>
          <button type="button" id="promote-btn" title="Make this move the main line">Promote</button>
          <button type="button" id="delete-btn" title="Delete this move">Delete</button>
        </div>
      </div>

      <div class="cb-board-shell">
        <div class="cb-player-strip">
          <span class="cb-player-name"><span class="cb-player-piece">♞</span><span id="top-name">Black</span></span>
          <span class="cb-player-meta"><span id="board-turn-indicator"></span><span id="top-elo"></span></span>
        </div>
        <div class="cb-board-frame"><div id="analysis-board"></div></div>
        <div class="cb-player-strip">
          <span class="cb-player-name"><span class="cb-player-piece white">♘</span><span id="bottom-name">White</span></span>
          <span class="cb-player-meta" id="bottom-elo"></span>
        </div>
      </div>

      <div class="cb-move-entry">
        <label for="san-input">Move</label>
        <input class="cb-input" id="san-input" autocomplete="off" spellcheck="false" placeholder="Type SAN, e.g. Nf3" />
        <button type="button" id="play-san-btn" class="cb-button-primary">Enter</button>
        <span class="cb-move-status" id="analysis-status" role="status" aria-live="polite">Play a move, or type one in the move box.</span>
      </div>
    </section>

    <aside class="cb-right-rail" id="cb-right-rail">
      <div class="cb-tabbar" role="tablist">
        <button type="button" class="active" data-tab="notation" role="tab">Notation</button>
        <button type="button" data-tab="book" role="tab">Openings Book</button>
        <button type="button" data-tab="headers" role="tab">Game Data</button>
        <button type="button" data-tab="pgn" role="tab">PGN</button>
      </div>

      <div class="cb-tab-panel active" data-panel="notation">
        <div class="cb-panel-tools">
          <span class="cb-pill" id="analysis-count"></span>
          <button type="button" id="collapse-all-btn">Collapse</button>
          <button type="button" id="expand-all-btn">Expand</button>
        </div>
        <div class="cb-notation" id="analysis-moves"></div>
        <div class="cb-comment-editor">
          <label for="analysis-comment">Comment</label>
          <textarea class="cb-input" id="analysis-comment" rows="3" placeholder="Comment for this move…"></textarea>
        </div>
        <div class="cb-key-help">
          ← → moves · ↑ ↓ variations · 1–9 choose variation · Home/End ends · Ctrl+S save
        </div>
      </div>

      <div class="cb-tab-panel" data-panel="book">
        <div class="cb-book-head">
          <span>Current position</span>
          <span class="cb-pill" id="book-count"></span>
        </div>
        <div class="cb-book" id="book-moves"></div>
        <p class="cb-hint">Statistics are calculated from the games currently loaded in this database window.</p>
      </div>

      <div class="cb-tab-panel" data-panel="headers">
        <div class="cb-header-grid">
          ${HEADER_KEYS.map((key) => `<label>${key}<input class="cb-input" data-header="${key}" maxlength="120" /></label>`).join('')}
        </div>
        <p class="cb-hint">These values are written into the PGN tags when you save.</p>
      </div>

      <div class="cb-tab-panel" data-panel="pgn">
        <div class="cb-panel-tools">
          <button type="button" id="copy-pgn-btn">Copy PGN</button>
          <button type="button" id="save-all-btn">Save all games…</button>
        </div>
        <pre class="cb-pgn" id="pgn-preview"></pre>
        <div class="cb-import-block">
          <label for="paste-pgn">Import PGN text</label>
          <textarea class="cb-input" id="paste-pgn" rows="5" placeholder='[Event "Game"]&#10;&#10;1. e4 e5 2. Nf3 (2. Bc4) 2... Nc6'></textarea>
          <button type="button" id="import-text-btn" class="cb-button-primary">Import PGN</button>
        </div>
      </div>
    </aside>
  </div>

  <div class="cb-drop-overlay" id="drop-overlay" hidden>
    <div><span class="cb-drop-icon">📂</span><strong>Drop PGN or ChessBase files to open</strong><span>.pgn · .cbh + companions · .2cbh</span></div>
  </div>

  <div class="cb-dialog-backdrop" id="cb-dialog" hidden>
    <div class="cb-dialog" role="dialog" aria-modal="true" aria-labelledby="cb-dialog-title">
      <div class="cb-dialog-head"><strong id="cb-dialog-title"></strong><button type="button" id="cb-dialog-close">×</button></div>
      <div class="cb-dialog-body" id="cb-dialog-body"></div>
    </div>
  </div>
`;

const $ = (id) => document.getElementById(id);
const statusEl = $('analysis-status');

function setStatus(text, kind = '') {
  if (statusTimer) clearTimeout(statusTimer);
  statusEl.textContent = text;
  statusEl.className = `cb-move-status ${kind}`.trim();
}

function simpleStatus(text, kind = '') {
  setStatus(text, kind);
  statusTimer = setTimeout(() => {
    setStatus('Play a move, or type one in the move box.');
  }, 3600);
}

function syncActive() {
  games[activeGame] = { ...games[activeGame], root, headers };
}

function persist() {
  syncActive();
  writeStore('analysis.games', games.map((game) => ({
    name: game.name,
    source: game.source,
    headers: game.headers,
    tree: storeTree(game.root),
  })));
  writeStore('analysis.tree', storeTree(root));
  writeStore('analysis.headers', headers);
}

function rememberFile(name) {
  if (!name) return;
  const recent = readStore('analysis.recent', []).filter((item) => item !== name);
  writeStore('analysis.recent', [name, ...recent].slice(0, 8));
  renderRecent();
}

function gameLabel(game, index) {
  const white = game.headers.White || 'White';
  const black = game.headers.Black || 'Black';
  if (white !== 'White' || black !== 'Black') return `${white} – ${black}`;
  return game.name || `Game ${index + 1}`;
}

function safeFileName(name) {
  return String(name || 'game').replace(/[^A-Za-z0-9._ -]+/g, '_').replace(/^_+|_+$/g, '') || 'game';
}

function fileNameFor(game = games[activeGame]) {
  const base = game.source || game.name || game.headers.Event || 'game';
  return `${safeFileName(base)}.pgn`;
}

function lastMove(node) {
  if (!node || !node.uci) return null;
  return { from: node.uci.slice(0, 2), to: node.uci.slice(2, 4) };
}

function renderRecent() {
  const recent = readStore('analysis.recent', []);
  $('recent-list').innerHTML = recent.length
    ? recent.map((name) => `<button type="button" data-recent="${escapeHtml(name)}" title="${escapeHtml(name)}">${escapeHtml(name)}</button>`).join('')
    : '<span class="cb-hint">Opened files appear here.</span>';
}

function renderGameList() {
  $('game-count').textContent = `${games.length}`;
  $('game-list').innerHTML = games.map((game, index) => {
    const moves = countNodes(game.root);
    const result = game.headers.Result && game.headers.Result !== '*'
      ? `<span class="cb-result">${escapeHtml(game.headers.Result)}</span>` : '';
    return `<button type="button" class="cb-game-row${index === activeGame ? ' active' : ''}" data-game="${index}" role="option" aria-selected="${index === activeGame}">
      <span class="cb-game-row-top"><strong>${escapeHtml(gameLabel(game, index))}</strong>${result}</span>
      <span class="cb-game-row-meta">${escapeHtml(game.headers.Event || '')} ${escapeHtml(game.headers.Date || '')}</span>
      <span class="cb-game-row-foot">${moves} move${moves === 1 ? '' : 's'} · ${escapeHtml(game.headers.ECO || '—')}</span>
      <span class="cb-game-delete" data-delete-game="${index}" title="Remove game">×</span>
    </button>`;
  }).join('');
  $('doc-tabs').innerHTML = games.map((game, index) => `
    <button type="button" class="cb-doc-tab${index === activeGame ? ' active' : ''}" data-game="${index}" title="${escapeHtml(gameLabel(game, index))}">${escapeHtml(safeFileName(game.source || game.name || `Game ${index + 1}`))}</button>
  `).join('');
}

function positionKey(fen) {
  return String(fen || '').split(' ').slice(0, 4).join(' ');
}

function renderBook() {
  const key = positionKey(cursor.fen);
  const moves = new Map();
  const walk = (node) => {
    if (positionKey(node.fen) === key) {
      for (const child of node.children) {
        const entry = moves.get(child.san) || { san: child.san, count: 0, white: 0, draw: 0, black: 0 };
        entry.count += 1;
        if (child.color === 'w') entry.white += 1;
        else entry.black += 1;
        moves.set(child.san, entry);
      }
    }
    node.children.forEach(walk);
  };
  games.forEach((game) => walk(game.root));
  const rows = [...moves.values()].sort((a, b) => b.count - a.count);
  $('book-count').textContent = `${rows.length} move${rows.length === 1 ? '' : 's'}`;
  $('book-moves').innerHTML = rows.length
    ? `<div class="cb-book-row head"><span>Move</span><span>Games</span><span>%</span></div>` + rows.map((row) => `
      <button type="button" class="cb-book-row" data-book-san="${escapeHtml(row.san)}">
        <span>${escapeHtml(row.san)}</span><span>${row.count}</span><span>${Math.round((row.count / games.length) * 100)}%</span>
      </button>`).join('')
    : '<div class="cb-empty">No games in this window continue from the current position.</div>';
}

function renderHeaders() {
  document.querySelectorAll('[data-header]').forEach((input) => {
    input.value = headers[input.dataset.header] || '';
  });
}

function renderNotation(focus = false) {
  $('analysis-moves').innerHTML = notationTreeHtml(root, cursor, collapsed);
  const count = countNodes(root);
  $('analysis-count').textContent = `${count} move${count === 1 ? '' : 's'}`;
  if (focus) focusCurrentMove($('analysis-moves'), cursor.id);
}

function renderPgn() {
  $('pgn-preview').textContent = exportPgn(root, headers);
}

function renderAll(options = {}) {
  syncActive();
  board.setPosition(cursor.fen, lastMove(cursor));
  renderGameList();
  renderNotation(Boolean(options.focus));
  renderBook();
  renderHeaders();
  renderPgn();
  $('analysis-comment').value = cursor.comment || '';
  $('game-title').textContent = gameLabel(games[activeGame], activeGame);
  $('game-result').textContent = headers.Result && headers.Result !== '*' ? headers.Result : '';
  const turn = new Chess(cursor.fen).turn() === 'w';
  $('top-name').textContent = headers.Black || 'Black';
  $('bottom-name').textContent = headers.White || 'White';
  $('top-elo').textContent = headers.BlackElo ? `${headers.BlackElo}` : '';
  $('bottom-elo').textContent = headers.WhiteElo ? `${headers.WhiteElo}` : '';
  $('board-turn-indicator').textContent = turn ? 'White to move' : 'Black to move';
  $('promote-btn').disabled = !cursor.parent;
  $('delete-btn').disabled = !cursor.parent;
  persist();
}

function goTo(node, focus = false) {
  cursor = node || root;
  renderAll({ focus });
}

function activateTab(name) {
  activeTab = name;
  document.querySelectorAll('.cb-tabbar [data-tab]').forEach((button) => {
    button.classList.toggle('active', button.dataset.tab === name);
  });
  document.querySelectorAll('.cb-tab-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.dataset.panel === name);
  });
}

function handleMove(move) {
  const uci = `${move.from}${move.to}${move.promotion || ''}`;
  const existing = cursor.children.find((child) => child.uci === uci);
  if (existing) {
    goTo(existing, true);
    simpleStatus('Jumped to that move in the tree.');
  } else {
    const branch = Boolean(cursor.parent || cursor.children.length);
    const node = playUci(cursor, uci);
    if (!node) return false;
    cursor = node;
    simpleStatus(branch ? `Saved ${move.san} as a variation.` : `Added ${move.san} to the main line.`, 'good');
    renderAll({ focus: true });
  }
  return true;
}

function playSanText(value) {
  const clean = String(value || '').trim().replace(/^\d+\s*\.\.\.?\s*/, '').replace(/^\d+\.\s*/, '');
  if (!clean) return false;
  const existing = cursor.children.find((child) => child.san === clean);
  if (existing) {
    goTo(existing, true);
    simpleStatus(`Jumped to ${existing.san}.`);
    return true;
  }
  const node = playSan(cursor, clean);
  if (!node) {
    simpleStatus(`"${clean}" is not legal from this position.`, 'bad');
    return false;
  }
  simpleStatus(`Added ${node.san}.`, 'good');
  cursor = node;
  renderAll({ focus: true });
  return true;
}

function setActiveGame(index) {
  if (!games[index]) return;
  syncActive();
  activeGame = index;
  root = games[index].root;
  headers = games[index].headers;
  cursor = root;
  collapsed = new Set();
  renderAll();
}

function appendGames(newGames, sourceName = '') {
  if (!newGames.length) return;
  syncActive();
  const prepared = newGames.map((game, index) => makeDocument(
    newGames.length > 1 ? `${sourceName || 'Game'} ${index + 1}` : (sourceName || 'Imported game'),
    game.headers,
    game.root,
    sourceName,
  ));
  games.push(...prepared);
  activeGame = games.length - prepared.length;
  root = games[activeGame].root;
  headers = games[activeGame].headers;
  cursor = root;
  collapsed = new Set();
  renderAll();
}

async function openPgnFile(file) {
  const text = await readFileText(file);
  const result = importPgnGames(text);
  appendGames(result.games, file.name);
  rememberFile(file.name);
  return result;
}

async function openFiles(fileList) {
  const files = filesFromInput(fileList);
  if (!files.length) return;
  const pgnFiles = files.filter((file) => fileExtension(file) === 'pgn' || file.type === 'text/plain');
  const cbhFiles = files.filter((file) => CBH_SET.has(fileExtension(file)));
  let opened = 0;

  for (const file of pgnFiles) {
    try {
      const result = await openPgnFile(file);
      opened += result.count;
    } catch (error) {
      simpleStatus(error.message || `Could not open ${file.name}.`, 'bad');
    }
  }

  if (cbhFiles.length) {
    try {
      const { readCbhDatabase } = await import('../lib/cbh.js');
      const database = await readCbhDatabase(files);
      appendGames(database.games || [], database.name || baseName(cbhFiles[0]));
      opened += database.games?.length || 0;
      rememberFile(database.name || baseName(cbhFiles[0]));
      if (database.warnings?.length) console.warn('CBH warnings:', database.warnings);
    } catch (error) {
      simpleStatus(error.message || 'Could not read that ChessBase database.', 'bad');
    }
  }

  if (opened) setStatus(`Opened ${opened} game${opened === 1 ? '' : 's'}.`, 'good');
  else if (!pgnFiles.length && !cbhFiles.length) setStatus('Choose a .pgn file or a complete CBH file set.', 'bad');
}

async function saveCurrent() {
  const text = exportPgn(root, headers);
  const result = await savePgnFile(text, fileNameFor());
  if (result.cancelled) return;
  if (result.name) games[activeGame].name = result.name;
  rememberFile(result.name || fileNameFor());
  renderAll();
  simpleStatus(result.downloaded ? `Downloaded ${result.name}.` : `Saved ${result.name}.`, 'good');
}

async function saveAllGames() {
  const result = await savePgnFile(exportPgnGames(games), `${safeFileName(headers.Event || 'games')}-database.pgn`);
  if (result.cancelled) return;
  rememberFile(result.name);
  simpleStatus(`Exported ${games.length} games to ${result.name}.`, 'good');
}

async function copyCurrentPgn() {
  const ok = await copyText(exportPgn(root, headers));
  simpleStatus(ok ? 'PGN copied to the clipboard.' : 'Clipboard is unavailable here.', ok ? 'good' : 'bad');
}

function showDialog(title, html, setup) {
  $('cb-dialog-title').textContent = title;
  $('cb-dialog-body').innerHTML = html;
  $('cb-dialog').hidden = false;
  setup?.();
}

function closeDialog() {
  $('cb-dialog').hidden = true;
  $('cb-dialog-body').innerHTML = '';
}

function openFenDialog() {
  showDialog('Load position', `
    <label>FEN<input class="cb-input" id="dialog-fen" value="${escapeHtml(cursor.fen)}" /></label>
    <div class="cb-dialog-actions"><button type="button" id="dialog-fen-cancel">Cancel</button><button type="button" id="dialog-fen-apply" class="cb-button-primary">Load FEN</button></div>
  `, () => {
    $('dialog-fen-cancel').addEventListener('click', closeDialog);
    $('dialog-fen-apply').addEventListener('click', () => {
      try {
        const fen = new Chess($('dialog-fen').value.trim() || undefined).fen();
        root = makeRoot(fen);
        cursor = root;
        collapsed = new Set();
        closeDialog();
        renderAll();
        simpleStatus('Position loaded.', 'good');
      } catch {
        simpleStatus('That FEN is not valid.', 'bad');
      }
    });
  });
}

function showHelp(title, body) {
  showDialog(title, `<div class="cb-dialog-copy">${body}</div><div class="cb-dialog-actions"><button type="button" id="dialog-ok" class="cb-button-primary">Close</button></div>`, () => {
    $('dialog-ok').addEventListener('click', closeDialog);
  });
}

function showRecentDialog() {
  const recent = readStore('analysis.recent', []);
  const body = recent.length
    ? recent.map((name) => `<div>• ${escapeHtml(name)}</div>`).join('')
    : '<div>No files have been opened yet.</div>';
  showDialog('Recent files', `<div class="cb-dialog-copy">${body}</div><div class="cb-dialog-actions"><button type="button" id="dialog-ok" class="cb-button-primary">Close</button></div>`, () => {
    $('dialog-ok').addEventListener('click', closeDialog);
  });
}

function handleCommand(command) {
  switch (command) {
    case 'new': {
      syncActive();
      games.push(makeDocument(`New game ${games.length + 1}`));
      activeGame = games.length - 1;
      root = games[activeGame].root;
      headers = games[activeGame].headers;
      cursor = root;
      collapsed = new Set();
      renderAll();
      simpleStatus('New game created.', 'good');
      break;
    }
    case 'open': $('open-file').click(); break;
    case 'save': void saveCurrent(); break;
    case 'save-all': void saveAllGames(); break;
    case 'copy-pgn': case 'copy-game': void copyCurrentPgn(); break;
    case 'copy-fen': void copyText(cursor.fen).then((ok) => simpleStatus(ok ? 'FEN copied.' : 'Clipboard unavailable.', ok ? 'good' : 'bad')); break;
    case 'flip': board.flip(); break;
    case 'promote':
      if (cursor.parent) { promoteNode(cursor); renderAll({ focus: true }); simpleStatus('Move promoted to the main line.', 'good'); }
      break;
    case 'delete-move':
      if (cursor.parent) { const parent = removeNode(cursor); goTo(parent, true); simpleStatus('Move deleted.'); }
      break;
    case 'first': goTo(root, true); break;
    case 'previous': goTo(cursor.parent || root, true); break;
    case 'next': goTo(cursor.children[0] || cursor, true); break;
    case 'last': goTo(lastLineNode(root), true); break;
    case 'enter-move': activateTab('notation'); $('san-input').focus(); break;
    case 'load-fen': openFenDialog(); break;
    case 'recent': showRecentDialog(); break;
    case 'toggle-games': $('cb-workspace').classList.toggle('hide-games'); break;
    case 'toggle-book': activateTab('book'); break;
    case 'toggle-notation': $('cb-workspace').classList.toggle('wide-notation'); activateTab('notation'); break;
    case 'shortcuts':
      showHelp('Keyboard shortcuts', `
        <div><strong>← / →</strong> previous / next move</div>
        <div><strong>↑ / ↓</strong> previous / next variation</div>
        <div><strong>1–9</strong> choose a variation at this fork</div>
        <div><strong>Home / End</strong> first / last position</div>
        <div><strong>Ctrl+N / Ctrl+O / Ctrl+S</strong> new / open / save PGN</div>
        <div><strong>Delete</strong> remove the current move</div>
      `);
      break;
    case 'about':
      showHelp('About ChessCraft', '<div>ChessCraft is a ChessBase-inspired database and notation workspace. It reads multi-game PGN files and classic ChessBase CBH databases directly in the browser.</div>');
      break;
    default: break;
  }
}

board = new Chessboard($('analysis-board'), { fen: cursor.fen, onMove: handleMove });
renderRecent();
renderAll();

$('new-game-btn').addEventListener('click', () => handleCommand('new'));
$('open-btn').addEventListener('click', () => handleCommand('open'));
$('save-btn').addEventListener('click', () => handleCommand('save'));
$('open-file').addEventListener('change', (event) => {
  void openFiles(event.target.files);
  event.target.value = '';
});

$('game-list').addEventListener('click', (event) => {
  const del = event.target.closest('[data-delete-game]');
  if (del) {
    event.stopPropagation();
    const index = Number(del.dataset.deleteGame);
    if (games.length === 1 || !window.confirm('Remove this game from the database window?')) return;
    games.splice(index, 1);
    activeGame = Math.min(activeGame, games.length - 1);
    root = games[activeGame].root;
    headers = games[activeGame].headers;
    cursor = root;
    renderAll();
    return;
  }
  const row = event.target.closest('[data-game]');
  if (row) setActiveGame(Number(row.dataset.game));
});
$('doc-tabs').addEventListener('click', (event) => {
  const tab = event.target.closest('[data-game]');
  if (tab) setActiveGame(Number(tab.dataset.game));
});
$('recent-list').addEventListener('click', (event) => {
  const item = event.target.closest('[data-recent]');
  if (item) setStatus(`Recent file: ${item.dataset.recent}. Use Open to load it again.`);
});

$('analysis-moves').addEventListener('click', (event) => {
  const toggle = event.target.closest('[data-toggle]');
  if (toggle) {
    const id = toggle.dataset.toggle;
    if (collapsed.has(id)) collapsed.delete(id); else collapsed.add(id);
    renderNotation(true);
    return;
  }
  const button = event.target.closest('[data-node]');
  if (button) {
    const node = findNode(root, button.dataset.node);
    if (node) goTo(node, true);
  }
});

$('book-moves').addEventListener('click', (event) => {
  const row = event.target.closest('[data-book-san]');
  if (row) playSanText(row.dataset.bookSan);
});

document.querySelectorAll('[data-tab]').forEach((button) => {
  button.addEventListener('click', () => activateTab(button.dataset.tab));
});

document.querySelectorAll('[data-header]').forEach((input) => {
  input.addEventListener('input', () => {
    headers[input.dataset.header] = input.value;
    document.querySelectorAll('[data-header]').forEach((other) => {
      if (other !== input && other.dataset.header === input.dataset.header) other.value = input.value;
    });
    renderGameList();
    renderPgn();
    persist();
  });
});

$('analysis-comment').addEventListener('input', (event) => {
  cursor.comment = event.target.value;
  renderNotation();
  renderPgn();
  persist();
});

$('first-btn').addEventListener('click', () => goTo(root, true));
$('prev-btn').addEventListener('click', () => goTo(cursor.parent || root, true));
$('next-btn').addEventListener('click', () => goTo(cursor.children[0] || cursor, true));
$('last-btn').addEventListener('click', () => goTo(lastLineNode(root), true));
$('flip-btn').addEventListener('click', () => board.flip());
$('copy-fen-btn').addEventListener('click', () => handleCommand('copy-fen'));
$('promote-btn').addEventListener('click', () => handleCommand('promote'));
$('delete-btn').addEventListener('click', () => handleCommand('delete-move'));
$('collapse-all-btn').addEventListener('click', () => {
  const collect = (node) => { if (node.children.length > 1) collapsed.add(node.id); node.children.forEach(collect); };
  collect(root); renderNotation(true);
});
$('expand-all-btn').addEventListener('click', () => { collapsed.clear(); renderNotation(true); });
$('copy-pgn-btn').addEventListener('click', () => handleCommand('copy-pgn'));
$('save-all-btn').addEventListener('click', () => handleCommand('save-all'));
$('play-san-btn').addEventListener('click', () => {
  if (playSanText($('san-input').value)) $('san-input').value = '';
});
$('san-input').addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    if (playSanText(event.target.value)) event.target.value = '';
  }
});
$('import-text-btn').addEventListener('click', () => {
  try {
    const result = importPgnGames($('paste-pgn').value);
    appendGames(result.games, 'Pasted PGN');
    rememberFile('Pasted PGN');
    setStatus(`Imported ${result.count} game${result.count === 1 ? '' : 's'}.`, 'good');
  } catch (error) {
    setStatus(error.message || 'Could not import that PGN.', 'bad');
  }
});

$('cb-dialog-close').addEventListener('click', closeDialog);
$('cb-dialog').addEventListener('click', (event) => {
  if (event.target === $('cb-dialog')) closeDialog();
});

const workspace = $('cb-workspace');
workspace.addEventListener('dragover', (event) => {
  event.preventDefault();
  $('drop-overlay').hidden = false;
});
workspace.addEventListener('dragleave', (event) => {
  if (!workspace.contains(event.relatedTarget)) $('drop-overlay').hidden = true;
});
workspace.addEventListener('drop', (event) => {
  event.preventDefault();
  $('drop-overlay').hidden = true;
  void openFiles(event.dataTransfer.files);
});

window.addEventListener('chesscraft:command', (event) => handleCommand(event.detail));

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !$('cb-dialog').hidden) { closeDialog(); return; }
  if (event.ctrlKey || event.metaKey) {
    const key = event.key.toLowerCase();
    if (key === 'n') { event.preventDefault(); handleCommand('new'); return; }
    if (key === 'o') { event.preventDefault(); handleCommand('open'); return; }
    if (key === 's') { event.preventDefault(); void saveCurrent(); return; }
    return;
  }
  const tag = document.activeElement?.tagName;
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || document.activeElement?.isContentEditable) return;
  let next = null;
  switch (event.key) {
    case 'ArrowLeft': next = cursor.parent || root; break;
    case 'ArrowRight': next = cursor.children[0] || cursor; break;
    case 'ArrowUp': next = prevSibling(cursor) || prevSibling(cursor.parent) || cursor; break;
    case 'ArrowDown': next = nextSibling(cursor) || nextSibling(cursor.parent) || cursor; break;
    case 'Home': next = root; break;
    case 'End': next = lastLineNode(root); break;
    case 'Delete':
      if (cursor.parent) { event.preventDefault(); handleCommand('delete-move'); }
      return;
    default:
      if (/^[1-9]$/.test(event.key)) {
        const index = Number(event.key) - 1;
        const parent = cursor.parent || (root.children.length > 1 ? root : null);
        if (parent && parent.children[index]) { next = parent.children[index]; }
      }
      break;
  }
  if (next) {
    event.preventDefault();
    goTo(next, true);
  }
});
