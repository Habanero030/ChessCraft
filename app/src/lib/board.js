import { Chess } from 'chess.js';
import { pieceSVG } from './pieces.js';

const FILES = 'abcdefgh';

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

    this.el.classList.add('board');
    if (this.interactive) this.el.classList.add('board-interactive');
    this.el.addEventListener('click', (event) => this.handleClick(event));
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
    this.render();
  }

  setInteractive(enabled, side = null) {
    this.interactive = Boolean(enabled);
    this.moveSide = side;
    this.el.classList.toggle('board-interactive', this.interactive);
    if (!this.interactive) {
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

  handleClick(event) {
    if (!this.interactive) return;
    const squareEl = event.target.closest('.square');
    if (!squareEl) return;
    const square = squareEl.dataset.square;
    if (!square) return;

    if (this.selected === square) {
      this.selected = null;
      this.legalTargets.clear();
      this.render();
      return;
    }

    if (this.selected && this.legalTargets.has(square)) {
      const candidate = this.game
        .moves({ square: this.selected, verbose: true })
        .find((move) => move.to === square);
      if (candidate) {
        const previousFen = this.game.fen();
        const move = this.game.move({
          from: this.selected,
          to: square,
          promotion: candidate.promotion || 'q',
        });
        this.selected = null;
        this.legalTargets.clear();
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
        return;
      }
    }

    const piece = this.game.get(square);
    const canMove = piece && piece.color === this.game.turn() &&
      (!this.moveSide || piece.color === this.moveSide);
    if (canMove) {
      this.selected = square;
      this.legalTargets = new Set(
        this.game.moves({ square, verbose: true }).map((move) => move.to),
      );
    } else {
      this.selected = null;
      this.legalTargets.clear();
    }
    this.render();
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
