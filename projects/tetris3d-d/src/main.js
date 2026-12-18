import { getRandomPiece } from './pieces.js';
import { Board } from './board.js';
import { Renderer } from './renderer.js';

class Game {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.board = new Board(10, 20, 5);
    this.renderer = new Renderer(this.canvas, this.canvas.width, this.canvas.height);
    
    this.currentPiece = getRandomPiece();
    this.px = 4;
    this.py = 0;
    this.pz = 0;

    this.score = 0;
    this.isGameOver = false;

    this.setupInput();
    this.gameLoop();
  }

  setupInput() {
    window.addEventListener('keydown', (e) => {
      if (this.isGameOver) return;

      switch (e.key) {
        case 'ArrowLeft':
          if (!this.movePiece(-1, 0, 0)) this.px = Math.max(0, this.px);
          break;
        case 'ArrowRight':
          if (!this.movePiece(1, 0, 0)) this.px = Math.min(this.board.width - 1, this.px);
          break;
        case 'ArrowUp':
          this.rotatePiece();
          break;
        case 'ArrowDown':
          this.dropPiece();
          break;
        case ' ':
          this.hardDrop();
          break;
      }
    });
  }

  movePiece(dx, dy, dz) {
    if (this.board.checkCollision(this.currentPiece, this.px + dx, this.py + dy, this.pz + dz)) {
      return false;
    }
    this.px += dx;
    this.py += dy;
    this.pz += dz;
    return true;
  }

  rotatePiece() {
    const originalBlocks = JSON.parse(JSON.stringify(this.currentPiece.blocks));
    // Simple rotation around Y axis (z-axis in 2D plane of piece)
    this.currentPiece.blocks = this.currentPiece.blocks.map(b => ({
      x: -b.y,
      y: b.x,
      z: b.z
    }));

    if (this.board.checkCollision(this.currentPiece, this.px, this.py, this.pz)) {
      this.currentPiece.blocks = originalBlocks;
    }
  }

  dropPiece() {
    if (!this.movePiece(0, 1, 0)) {
      this.lockPiece();
    }
  }

  hardDrop() {
    while (this.movePiece(0, 1, 0)) {}
    this.lockPiece();
  }

  lockPiece() {
    this.board.placePiece(this.currentPiece, this.px, this.py, this.pz);
    this.board.clearLines();
    this.score = this.board.score;

    // Spawn new piece
    this.currentPiece = getRandomPiece();
    this.px = 4;
    this.py = 0;
    this.pz = 0;

    if (this.board.checkCollision(this.currentPiece, this.px, this.py, this.pz)) {
      this.isGameOver = true;
      alert('Game Over! Score: ' + this.score);
    }
  }

  gameLoop() {
    this.renderer.draw(this.board, this.currentPiece, this.px, this.py, this.pz);
    setTimeout(() => this.gameLoop(), 100);
  }
}

window.onload = () => {
  window.__game = new Game('gameCanvas');
};
