import '../styles/main.css';
import { Chess } from 'chess.js';
import { Chessboard } from '../lib/board.js';
import { chooseComputerMove } from '../lib/ai.js';
import { readStore, writeStore } from '../lib/storage.js';

const GLYPH = { p: '♟', r: '♜', n: '♞', b: '♝', q: '♛', k: '♚' };
const START_TIME = 300;
const CHANNEL_NAME = 'chesscraft-anonymous-duel';

let mode = readStore('play.mode', 'friend');
let game = new Chess();
let board = null;
let myColor = 'w';
let peerId = null;
let myId = makeId();
let channel = null;
let seeking = false;
let seekTimer = null;
let aiTimer = null;
let finished = false;
let clocks = { w: START_TIME, b: START_TIME };
let lastTick = Date.now();

document.getElementById('play').innerHTML = `
  <div class="section-head">
    <div>
      <p class="eyebrow">No account needed</p>
      <h1>Play</h1>
      <p>A board, a clock and a few ways to find an opponent.</p>
    </div>
    <span class="pill pill-accent">5 + 0</span>
  </div>

  <div class="workspace workspace-two play-layout">
    <div class="board-column">
      <div class="player-strip top" id="top-player">
        <span class="player-name"><span class="player-dot"></span><span id="top-name">Opponent</span></span>
        <span class="clock" id="top-clock">5:00</span>
      </div>
      <div class="board-frame"><div id="play-board"></div></div>
      <div class="player-strip bottom" id="bottom-player">
        <span class="player-name"><span class="player-dot"></span><span id="bottom-name">You</span></span>
        <span class="clock" id="bottom-clock">5:00</span>
      </div>
      <div class="player-strip" style="border:1px solid var(--line); border-radius: var(--radius-md); margin-top: 10px">
        <span id="play-status">Choose a way to play.</span>
      </div>
      <div class="row wrap" style="margin-top: 10px">
        <button class="btn btn-small" type="button" id="new-game-btn">New game</button>
        <button class="btn btn-small" type="button" id="flip-btn">Flip board</button>
        <button class="btn btn-small" type="button" id="resign-btn">Resign</button>
      </div>
      <div class="captured-list" id="captured" aria-label="Captured pieces" style="margin-top: 10px"></div>
    </div>

    <aside class="stack">
      <section class="panel">
        <div class="panel-head"><h2>Choose a game</h2></div>
        <div class="panel-body tight">
          <div class="mode-grid" id="mode-grid">
            <label class="mode-option${mode === 'friend' ? ' active' : ''}">
              <input type="radio" name="mode" value="friend" ${mode === 'friend' ? 'checked' : ''} />
              <span><strong>Play a friend</strong><span>Take turns on this device, with a shared clock.</span></span>
            </label>
            <label class="mode-option${mode === 'duel' ? ' active' : ''}">
              <input type="radio" name="mode" value="duel" ${mode === 'duel' ? 'checked' : ''} />
              <span><strong>Anonymous duel</strong><span>Open this page in a second tab, then pair up. No account or server.</span></span>
            </label>
            <label class="mode-option${mode === 'computer' ? ' active' : ''}">
              <input type="radio" name="mode" value="computer" ${mode === 'computer' ? 'checked' : ''} />
              <span><strong>Play the computer</strong><span>A quick local opponent for a warm-up.</span></span>
            </label>
          </div>
          <button class="btn btn-primary" type="button" id="find-btn" style="margin-top: 10px; width: 100%" ${mode === 'duel' ? '' : 'hidden'}>Find another tab<span class="search-dots"></span></button>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head"><h2>Move list</h2><span class="pill" id="ply-count">0 moves</span></div>
        <div class="panel-body tight"><div class="moves" id="play-moves"></div></div>
      </section>

      <section class="panel">
        <div class="panel-head"><h3>How the duel works</h3></div>
        <div class="panel-body">
          <p class="small">Two tabs on this browser announce themselves privately. The first pair is connected, and moves are passed directly between them. Nothing is uploaded.</p>
          <p class="small muted">If nobody joins, the computer or a friend beside you is always available.</p>
        </div>
      </section>
    </aside>
  </div>
`;

function makeId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

function setStatus(text) {
  document.getElementById('play-status').textContent = text;
}

function formatClock(seconds) {
  const safe = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
}

function updateClocks() {
  const topColor = board && board.orientation === 'black' ? 'b' : 'w';
  const top = document.getElementById('top-clock');
  const bottom = document.getElementById('bottom-clock');
  top.textContent = formatClock(clocks[topColor]);
  bottom.textContent = formatClock(clocks[topColor === 'w' ? 'b' : 'w']);
  top.classList.toggle('low', clocks[topColor] < 30);
  bottom.classList.toggle('low', clocks[topColor === 'w' ? 'b' : 'w'] < 30);
}

function updatePlayers() {
  const topColor = board.orientation === 'black' ? 'b' : 'w';
  const bottomColor = topColor === 'w' ? 'b' : 'w';
  const label = (color) => {
    if (mode === 'duel') return peerId ? (color === myColor ? 'You' : 'Anonymous') : (color === myColor ? 'You' : 'Waiting…');
    if (mode === 'computer') return color === myColor ? 'You' : 'Computer';
    return color === 'w' ? 'White' : 'Black';
  };
  document.getElementById('top-name').textContent = label(topColor);
  document.getElementById('bottom-name').textContent = label(bottomColor);
  document.getElementById('top-player').classList.toggle('active', !finished && game.turn() === topColor);
  document.getElementById('bottom-player').classList.toggle('active', !finished && game.turn() === bottomColor);
}

function capturedPieces() {
  const history = game.history({ verbose: true });
  const byColor = { w: [], b: [] };
  for (const move of history) {
    if (move.captured) byColor[move.color].push(GLYPH[move.captured]);
  }
  const white = byColor.w.join('');
  const black = byColor.b.join('');
  document.getElementById('captured').innerHTML =
    `<span class="pill" title="Pieces taken by White">${white || '—'}</span>
     <span class="pill" title="Pieces taken by Black">${black || '—'}</span>`;
}

function renderMoves() {
  const history = game.history();
  document.getElementById('ply-count').textContent = `${history.length} move${history.length === 1 ? '' : 's'}`;
  const rows = [];
  for (let i = 0; i < history.length; i += 2) {
    rows.push(`<div class="move-row"><span class="move-num">${Math.floor(i / 2) + 1}.</span>
      <span class="move">${history[i] || ''}</span><span class="move">${history[i + 1] || ''}</span></div>`);
  }
  document.getElementById('play-moves').innerHTML = rows.length
    ? rows.join('')
    : '<div class="empty-state">The game starts with White.</div>';
}

function checkEnd() {
  if (game.isCheckmate()) {
    finished = true;
    board.setInteractive(false);
    const winner = game.turn() === 'w' ? 'Black' : 'White';
    setStatus(`Checkmate — ${winner} wins.`);
    return true;
  }
  if (game.isDraw()) {
    finished = true;
    board.setInteractive(false);
    setStatus(game.isStalemate() ? 'Stalemate — drawn.' : 'Draw.');
    return true;
  }
  return false;
}

function localMoveAllowed() {
  if (finished) return false;
  if (mode === 'friend') return true;
  return game.turn() === myColor;
}

function refreshBoardControls() {
  board.setInteractive(localMoveAllowed(), mode === 'friend' ? null : myColor);
  updatePlayers();
}

function scheduleComputer() {
  if (mode !== 'computer' || finished || game.turn() === myColor) return;
  board.setInteractive(false);
  clearTimeout(aiTimer);
  aiTimer = setTimeout(() => {
    const pick = chooseComputerMove(game.fen());
    if (!pick) {
      checkEnd();
      return;
    }
    const move = game.move(pick);
    board.setPosition(game.fen(), { from: move.from, to: move.to });
    renderMoves();
    capturedPieces();
    updatePlayers();
    updateClocks();
    if (!checkEnd()) {
      board.setInteractive(true, myColor);
      setStatus('Computer moved. Your turn.');
    }
  }, 420);
}

function handleMove(move) {
  if (!checkEnd()) {
    if (mode === 'duel' && peerId) {
      channel.postMessage({
        type: 'move',
        id: myId,
        to: peerId,
        move: { from: move.from, to: move.to, promotion: move.promotion || 'q' },
        before: game.history({ verbose: true }).slice(-1)[0]
          ? game.history({ verbose: true }).slice(-1)[0].before
          : new Chess().fen(),
      });
      setStatus('Move sent. Waiting for the other player…');
      board.setInteractive(false);
    } else if (mode === 'computer') {
      setStatus('Computer is thinking…');
      scheduleComputer();
    } else {
      setStatus(`${move.san} played.`);
    }
  }
  renderMoves();
  capturedPieces();
  updatePlayers();
  updateClocks();
  return true;
}

function resetGame(announce = false) {
  clearTimeout(aiTimer);
  game = new Chess();
  finished = false;
  clocks = { w: START_TIME, b: START_TIME };
  lastTick = Date.now();
  if (mode === 'duel' && peerId) {
    myColor = myId < peerId ? 'w' : 'b';
  }
  board.setPosition(game.fen());
  if (board.orientation !== (myColor === 'b' ? 'black' : 'white')) board.flip();
  refreshBoardControls();
  renderMoves();
  capturedPieces();
  updateClocks();

  if (mode === 'friend') setStatus('Play a friend — White begins.');
  if (mode === 'computer') setStatus(myColor === 'w' ? 'You are White. Make the first move.' : 'Computer opens. Watch the board.');
  if (mode === 'duel') {
    setStatus(peerId ? `Paired as ${myColor === 'w' ? 'White' : 'Black'}.` : 'Open a second tab and choose Find another tab.');
    if (peerId && announce && myColor === 'w') {
      channel.postMessage({ type: 'new', id: myId, to: peerId });
    }
  }
  if (mode === 'computer' && myColor === 'b') scheduleComputer();
}

function ensureChannel() {
  if (channel || typeof BroadcastChannel === 'undefined') return channel;
  channel = new BroadcastChannel(CHANNEL_NAME);
  channel.onmessage = (event) => handleSignal(event.data);
  return channel;
}

function pairWith(peer) {
  if (peerId) return;
  peerId = peer;
  seeking = false;
  clearTimeout(seekTimer);
  document.getElementById('find-btn').disabled = false;
  document.getElementById('find-btn').textContent = 'Find another tab';
  myColor = myId < peerId ? 'w' : 'b';
  resetGame(false);
  if (myColor === 'w') {
    channel.postMessage({ type: 'start', id: myId, to: peerId, fen: game.fen() });
  }
  setStatus(`Anonymous opponent found — you are ${myColor === 'w' ? 'White' : 'Black'}.`);
}

function handleSignal(message) {
  if (!message || message.id === myId) return;
  if (message.type === 'seek' && seeking && !peerId) {
    ensureChannel().postMessage({ type: 'accept', id: myId, to: message.id });
    pairWith(message.id);
    return;
  }
  if (message.type === 'accept' && message.to === myId && seeking && !peerId) {
    pairWith(message.id);
    return;
  }
  if (message.to !== myId) return;

  if (message.type === 'start' || message.type === 'new') {
    peerId = message.id;
    myColor = myId < peerId ? 'w' : 'b';
    game = new Chess(message.fen || undefined);
    finished = false;
    clocks = { w: START_TIME, b: START_TIME };
    board.setPosition(game.fen());
    refreshBoardControls();
    renderMoves();
    capturedPieces();
    updateClocks();
    setStatus(message.type === 'new' ? 'A new game was started.' : `Anonymous opponent found — you are ${myColor === 'w' ? 'White' : 'Black'}.`);
    return;
  }
  if (message.type === 'move' && message.move) {
    try {
      if (message.before && game.fen() !== message.before) game.load(message.before);
      const move = game.move(message.move);
      board.setPosition(game.fen(), { from: move.from, to: move.to });
      renderMoves();
      capturedPieces();
      updatePlayers();
      updateClocks();
      if (!checkEnd()) {
        refreshBoardControls();
        setStatus(`${move.san} received. Your turn.`);
      }
    } catch {
      setStatus('The incoming move did not fit this position.');
    }
    return;
  }
  if (message.type === 'resign') {
    finished = true;
    board.setInteractive(false);
    setStatus('Your opponent resigned. You win.');
  }
}

function findGame() {
  if (mode !== 'duel') return;
  if (!ensureChannel()) {
    setStatus('This browser does not support private tab-to-tab play.');
    return;
  }
  seeking = true;
  peerId = null;
  myId = makeId();
  setStatus('Looking for another open tab');
  channel.postMessage({ type: 'seek', id: myId });
  seekTimer = setTimeout(() => {
    if (!peerId) {
      seeking = false;
      setStatus('No second tab answered. Open this page again in another tab, or choose the computer.');
      document.getElementById('find-btn').disabled = false;
    }
  }, 15000);
}

function setMode(next) {
  mode = next;
  writeStore('play.mode', mode);
  document.querySelectorAll('.mode-option').forEach((label) => {
    label.classList.toggle('active', label.querySelector('input').value === mode);
  });
  document.getElementById('find-btn').hidden = mode !== 'duel';
  if (mode !== 'duel') {
    seeking = false;
    peerId = null;
    myColor = 'w';
  }
  resetGame(mode === 'duel');
}

board = new Chessboard(document.getElementById('play-board'), {
  fen: game.fen(),
  onMove: handleMove,
});

document.querySelectorAll('input[name="mode"]').forEach((input) => {
  input.addEventListener('change', () => setMode(input.value));
});
document.getElementById('find-btn').addEventListener('click', () => {
  const button = document.getElementById('find-btn');
  button.disabled = true;
  button.firstChild.textContent = 'Searching';
  findGame();
  setTimeout(() => {
    if (button.firstChild) button.firstChild.textContent = 'Find another tab';
  }, 15000);
});
document.getElementById('new-game-btn').addEventListener('click', () => resetGame(true));
document.getElementById('flip-btn').addEventListener('click', () => {
  board.flip();
  updatePlayers();
  updateClocks();
});
document.getElementById('resign-btn').addEventListener('click', () => {
  finished = true;
  board.setInteractive(false);
  setStatus(mode === 'duel' ? 'You resigned.' : 'Game over — you resigned.');
  if (mode === 'duel' && peerId) channel.postMessage({ type: 'resign', id: myId, to: peerId });
});

setInterval(() => {
  const now = Date.now();
  const delta = (now - lastTick) / 1000;
  lastTick = now;
  if (finished || (mode === 'duel' && !peerId)) return;
  clocks[game.turn()] -= delta;
  if (clocks[game.turn()] <= 0) {
    clocks[game.turn()] = 0;
    finished = true;
    board.setInteractive(false);
    setStatus(`${game.turn() === 'w' ? 'White' : 'Black'} ran out of time.`);
  }
  updateClocks();
}, 250);

resetGame(false);
