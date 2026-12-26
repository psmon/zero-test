import { getRandomPiece } from './pieces.js';
import { Board } from './board.js';
import { WebMCP } from './webmcp.js';

export class Game {
  constructor(onGameOver, onScoreUpdate) {
    this.board = new Board();
    this.onGameOver = onGameOver;
    this.onScoreUpdate = onScoreUpdate;
    
    this.score = 0;
    this.currentPiece = null;
    this.currentX = 0;
    this.currentY = 0;
    this.isGameOver = false;

    this.spawnPiece();
  }

  registerWebMCP() {
    this.webmcp = new WebMCP(this);
    this.webmcp.register();
  }

  spawnPiece() {
    const piece = getRandomPiece();
    this.currentPiece = piece;
    // Center the piece horizontally
    this.currentX = Math.floor(this.board.width / 2) - Math.floor(piece.shape[0].length / 2);
    this.currentY = 0;

    if (this.board.isCollision(this.currentX, this.currentY, piece.shape)) {
      this.gameOver();
    }
  }

  moveLeft() {
    if (this.isGameOver) return;
    if (!this.board.isCollision(this.currentX - 1, this.currentY, this.currentPiece.shape)) {
      this.currentX--;
    }
  }

  moveRight() {
    if (this.isGameOver) return;
    if (!this.board.isCollision(this.currentX + 1, this.currentY, this.currentPiece.shape)) {
      this.currentX++;
    }
  }

  rotate() {
    if (this.isGameOver) return;
    const rotatedShape = this.rotateMatrix(this.currentPiece.shape);
    if (!this.board.isCollision(this.currentX, this.currentY, rotatedShape)) {
      this.currentPiece.shape = rotatedShape;
    }
  }

  rotateMatrix(matrix) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    const newMatrix = Array.from({ length: cols }, () => Array(rows).fill(0));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        newMatrix[c][rows - 1 - r] = matrix[r][c];
      }
    }
    return newMatrix;
  }

  moveDown() {
    if (this.isGameOver) return;
    if (!this.board.isCollision(this.currentX, this.currentY + 1, this.currentPiece.shape)) {
      this.currentY++;
    } else {
      this.lockPiece();
    }
  }

  softDrop() {
    this.moveDown();
  }

  hardDrop() {
    if (this.isGameOver) return;
    while (!this.board.isCollision(this.currentX, this.currentY + 1, this.currentPiece.shape)) {
      this.currentY++;
    }
    this.lockPiece();
  }

  getState() {
    return {
      score: this.score,
      lines: this.board.lines,
      gameOver: this.isGameOver,
      next: null, 
      hold: null, 
      board: this.board.grid,
      currentPiece: {
        shape: this.currentPiece.shape,
        x: this.currentX,
        y: this.currentY,
        color: this.currentPiece.color
      }
    };
  }

  isPieceSettled() {
    return this.lastActionWasLock;
  }

  lockPiece() {
    // Place the piece on the board
    for (let r = 0; r < this.currentPiece.shape.length; r++) {
      for (let c = 0; c < this.currentPiece.shape[r].length; c++) {
        if (this.currentPiece.shape[r][c] !== 0) {
          const nx = this.currentX + c;
          const ny = this.currentY + r;
          if (this.board.isWithinBounds(nx, ny)) {
            this.board.grid[ny][nx] = this.currentPiece.color;
          }
        }
      }
    }

    const linesCleared = this.board.clearLines();
    if (linesCleared > 0) {
      this.score += linesCleared * 100;
      this.onScoreUpdate(this.score);
    }

    this.lastActionWasLock = true;

    if (this.board.isGameOver()) {
      this.gameOver();
    } else {
      this.spawnPiece();
    }
  }

  spawnPiece() {
    this.lastActionWasLock = false;
    const piece = getRandomPiece();
    this.currentPiece = piece;
    // Center the piece horizontally
    this.currentX = Math.floor(this.board.width / 2) - Math.floor(piece.shape[0].length / 2);
    this.currentY = 0;

    if (this.board.isCollision(this.currentX, this.currentY, piece.shape)) {
      this.gameOver();
    }
  }

  gameOver() {
    this.isGameOver = true;
    if (this.onGameOver) this.onGameOver();
  }
}
