import { Chess } from 'chess.js';
import { pieceSVG } from './pieces.js';

const FILES = 'abcdefgh';
const DRAG_THRESHOLD = 5;

export class Chessboard {
  constructor(element, options = {}) {
    this.el = typeof element === 'string' ? document.querySelector(element) : element;
    if (!this.el) throw new Error('Chessboard needs an element');

    this.options = {
      fen: options.fen || new Chess().fen(),
      orientation: options.orientation === 'black' ? 'black' : 'white',
      interactive: options.interactive !== false,
      moveSide: options.moveSide || null,
      onMove: options.onMove || null,
      showCoords: options.showCoords !== false,
    };

    this.game = new Chess(this.options.fen);
    this.selected = null;
    this.legalTargets = new Set();
    this.lastMove = options.lastMove || null;
    this.interactive = this.options.interactive;
    this.moveSide = this.options.moveSide;
    this.drag = null;
    this.suppressClickUntil = 0;

    this.onDragMove = (event) => this.handleDragMove(event);
    this.onDragEnd = (event) => this.handleDragEnd(event, true);
    this.onDragCancel = (event) => this.handleDragEnd(event, false);

    this.el.classList.add('board');
    if (this.interactive) this.el.classList.add('board-interactive');
    this.el.addEventListener('click', (event) => this.handleClick(event));
    this.el.addEventListener('pointerdown', (event) => this.handlePointerDown(event));
    this.render();
  }

  get fen() {
    return this.game.fen();
  }

  setPosition(fen, lastMove = null) {
    this.game.load(fen);
    this.selected = null;
    this.legalTargets.clear();
    this.lastMove = lastMove;
    this.cancelDrag(false);
    this.render();
  }

  // Used for scripted replies without changing the caller's own game state.
  playMove(from, to, promotion = 'q') {
    const move = this.game.move({ from, to, promotion });
    if (!move) return null;
    this.clearSelection();
    this.lastMove = { from: move.from, to: move.to };
    this.render();
    return move;
  }

  setInteractive(enabled, side = null) {
    this.interactive = Boolean(enabled);
    this.moveSide = side;
    this.el.classList.toggle('board-interactive', this.interactive);
    if (!this.interactive) {
      this.cancelDrag(false);
      this.selected = null;
      this.legalTargets.clear();
    }
    this.render();
  }

  flip() {
    this.options.orientation = this.options.orientation === 'white' ? 'black' : 'white';
    this.render();
  }

  get orientation() {
    return this.options.orientation;
  }

  canSelect(piece) {
    return Boolean(piece && piece.color === this.game.turn() &&
      (!this.moveSide || piece.color === this.moveSide));
  }

  select(square) {
    this.selected = square;
    this.legalTargets = new Set(
      this.game.moves({ square, verbose: true }).map((move) => move.to),
    );
  }

  clearSelection() {
    this.selected = null;
    this.legalTargets.clear();
  }

  handleClick(event) {
    if (!this.interactive || Date.now() < this.suppressClickUntil) {
      this.suppressClickUntil = 0;
      return;
    }
    const square = this.squareFromEvent(event);
    if (!square) return;

    if (this.selected === square) {
      this.clearSelection();
      this.render();
      return;
    }

    if (this.selected && this.legalTargets.has(square)) {
      if (this.commitMove(this.selected, square)) return;
    }

    const piece = this.game.get(square);
    if (this.canSelect(piece)) {
      this.select(square);
    } else {
      this.clearSelection();
    }
    this.render();
  }

  commitMove(from, to) {
    const candidate = this.game
      .moves({ square: from, verbose: true })
      .find((move) => move.to === to);
    if (!candidate) return false;

    const previousFen = this.game.fen();
    const move = this.game.move({
      from,
      to,
      promotion: candidate.promotion || 'q',
    });
    this.clearSelection();
    this.lastMove = { from: move.from, to: move.to };

    const result = this.options.onMove ? this.options.onMove(move, this.game) : true;
    if (result === false) {
      this.game.load(previousFen);
      this.lastMove = null;
      this.el.classList.remove('board-wrong');
      void this.el.offsetWidth;
      this.el.classList.add('board-wrong');
    }
    this.render();
    return true;
  }

  // A piece may be picked up with a mouse, pen or finger. The move is only
  // committed when it is released over one of the same legal targets shown
  // by the grey dots; every other square simply snaps the piece back.
  handlePointerDown(event) {
    if (!this.interactive || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const square = this.squareFromEvent(event);
    if (!square) return;

    const wasSelected = this.selected === square;
    const piece = this.game.get(square);
    if (!wasSelected && !this.canSelect(piece)) return;

    if (!wasSelected) {
      this.select(square);
      this.render();
    }

    this.drag = {
      from: square,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
      ghost: null,
      hovered: null,
    };
    window.addEventListener('pointermove', this.onDragMove, { passive: false });
    window.addEventListener('pointerup', this.onDragEnd);
    window.addEventListener('pointercancel', this.onDragCancel);
  }

  handleDragMove(event) {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.pointerId) return;

    if (!drag.moved) {
      const distance = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);
      if (distance < DRAG_THRESHOLD) return;
      drag.moved = true;
      event.preventDefault();

      const piece = this.game.get(drag.from);
      const ghost = document.createElement('div');
      ghost.className = 'drag-ghost';
      ghost.innerHTML = piece ? pieceSVG(piece.color, piece.type) : '';
      this.el.appendChild(ghost);
      drag.ghost = ghost;
      const fromSquare = this.el.querySelector(`[data-square="${drag.from}"]`);
      if (fromSquare) fromSquare.classList.add('dragging');
    }

    event.preventDefault();
    const rect = this.el.getBoundingClientRect();
    const size = rect.width / 8;
    drag.ghost.style.width = `${size}px`;
    drag.ghost.style.height = `${size}px`;
    drag.ghost.style.transform =
      `translate(${event.clientX - rect.left - size / 2}px, ${event.clientY - rect.top - size / 2}px)`;

    const target = this.squareFromClient(event.clientX, event.clientY);
    if (drag.hovered !== target) {
      if (drag.hovered) {
        this.el.querySelector(`[data-square="${drag.hovered}"]`)?.classList.remove('legal-hover');
      }
      drag.hovered = target;
      if (target && this.legalTargets.has(target)) {
        this.el.querySelector(`[data-square="${target}"]`)?.classList.add('legal-hover');
      }
    }
  }

  handleDragEnd(event, commit) {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.pointerId) return;
    const target = this.squareFromClient(event.clientX, event.clientY);
    const shouldCommit = commit && drag.moved && target && this.legalTargets.has(target);
    const from = drag.from;

    this.cancelDrag(true);
    // The browser also fires click after pointerup. Ignore that one click so a
    // tap that selected the piece is not immediately treated as a de-selection.
    this.suppressClickUntil = Date.now() + 350;

    if (shouldCommit) {
      this.commitMove(from, target);
    } else {
      this.render();
    }
  }

  cancelDrag(keepListeners = false) {
    if (!this.drag) return;
    if (!keepListeners) {
      window.removeEventListener('pointermove', this.onDragMove);
      window.removeEventListener('pointerup', this.onDragEnd);
      window.removeEventListener('pointercancel', this.onDragCancel);
    }
    this.drag.ghost?.remove();
    if (this.drag.hovered) {
      this.el.querySelector(`[data-square="${this.drag.hovered}"]`)?.classList.remove('legal-hover');
    }
    this.el.querySelector('.square.dragging')?.classList.remove('dragging');
    this.drag = null;
    if (keepListeners) {
      window.removeEventListener('pointermove', this.onDragMove);
      window.removeEventListener('pointerup', this.onDragEnd);
      window.removeEventListener('pointercancel', this.onDragCancel);
    }
  }

  squareFromEvent(event) {
    const squareEl = event.target.closest?.('.square');
    return squareEl?.dataset.square || null;
  }

  squareFromClient(clientX, clientY) {
    const rect = this.el.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    if (x < 0 || y < 0 || x >= rect.width || y >= rect.height) return null;
    const white = this.options.orientation === 'white';
    const col = Math.min(7, Math.floor((x / rect.width) * 8));
    const row = Math.min(7, Math.floor((y / rect.height) * 8));
    const fileIndex = white ? col : 7 - col;
    const rankIndex = white ? 7 - row : row;
    return FILES[fileIndex] + (rankIndex + 1);
  }

  render() {
    const white = this.options.orientation === 'white';
    const checkSquare = this.game.inCheck()
      ? this.game.findPiece({ type: 'k', color: this.game.turn() })[0]
      : null;
    let html = '';

    for (let row = 0; row < 8; row += 1) {
      for (let col = 0; col < 8; col += 1) {
        const fileIndex = white ? col : 7 - col;
        const rankIndex = white ? 7 - row : row;
        const square = FILES[fileIndex] + (rankIndex + 1);
        const piece = this.game.get(square);
        const isDark = (fileIndex + rankIndex) % 2 === 1;
        const classes = ['square', isDark ? 'dark' : 'light'];
        if (this.lastMove && (this.lastMove.from === square || this.lastMove.to === square)) {
          classes.push('last');
        }
        if (this.selected === square) classes.push('selected');
        if (this.legalTargets.has(square)) classes.push('legal-mark');
        if (checkSquare === square) classes.push('check');

        const label = `${square}${piece ? ` ${piece.color === 'w' ? 'white' : 'black'} ${piece.type}` : ''}`;
        const pieceHtml = piece ? pieceSVG(piece.color, piece.type) : '';
        const fileLabel = this.options.showCoords && row === 7
          ? `<span class="coord coord-file" aria-hidden="true">${FILES[fileIndex]}</span>`
          : '';
        const rankLabel = this.options.showCoords && col === 0
          ? `<span class="coord coord-rank" aria-hidden="true">${rankIndex + 1}</span>`
          : '';

        html += `<button type="button" class="${classes.join(' ')}" data-square="${square}" aria-label="${label}">
          ${fileLabel}${rankLabel}${pieceHtml}
        </button>`;
      }
    }

    this.el.innerHTML = html;
  }
}
