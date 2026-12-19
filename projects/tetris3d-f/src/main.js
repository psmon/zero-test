// main.js - Game loop and orchestration
import { Board } from './board.js';
import { getRandomPiece, rotatePiece } from './pieces.js';
import { Renderer } from './render.js';
import { setupInput } from './input.js';

class Game {
  constructor() {
    this.board = new Board(10, 20);
    this.renderer = null;
    this.currentPiece = null;
    this.currentX = 0;
    this.currentY = 0;
    this.score = 0;
    this.gameOver = false;
    this.lastTickTime = 0;
    this.tickInterval = 1000; // 1 second

    this.init();
  }

  init() {
    const container = document.getElementById('game-container');
    this.renderer = new Renderer(container, container.clientWidth, container.clientHeight);

    this.spawnPiece();

    setupInput(
      (dx) => this.move(dx),
      () => this.rotate(),
      () => this.softDrop(),
      () => this.hardDrop()
    );

    window.addEventListener('resize', () => this.handleResize());
    this.handleResize();

    requestAnimationFrame((t) => this.gameLoop(t));
  }

  handleResize() {
    const container = document.getElementById('game-container');
    if (this.renderer) {
      this.renderer.resize(container.clientWidth, container.clientHeight);
    }
  }

  spawnPiece() {
    this.currentPiece = getRandomPiece();
    this.currentX = 4;
    this.currentY = 0;

    if (!this.board.canPlace(this.currentPiece.cells, this.currentX, this.currentY)) {
      this.gameOver = true;
      document.getElementById('game-over').style.display = 'flex';
    }
  }

  move(dx) {
    if (this.gameOver) return;
    if (this.board.canPlace(this.currentPiece.cells, this.currentX + dx, this.currentY)) {
      this.currentX += dx;
    }
    this.update();
  }

  rotate() {
    if (this.gameOver) return;
    const rotatedCells = rotatePiece(this.currentPiece.cells);
    if (this.board.canPlace(rotatedCells, this.currentX, this.currentY)) {
      this.currentPiece.cells = rotatedCells;
    }
    this.update();
  }

  softDrop() {
    if (this.gameOver) return;
    if (this.board.canPlace(this.currentPiece.cells, this.currentX, this.currentY + 1)) {
      this.currentY += 1;
    }
    this.update();
  }

  hardDrop() {
    if (this.gameOver) return;
    while (this.board.canPlace(this.currentPiece.cells, this.currentX, this.currentY + 1)) {
      this.currentY += 1;
    }
    this.lockPiece();
  }

  lockPiece() {
    this.board.placePiece(this.currentPiece.cells, this.currentX, this.currentY, this.currentPiece.color);
    const linesCleared = this.board.removeFullLines();
    if (linesCleared > 0) {
      this.score += this.board.getScore(linesCleared);
      document.getElementById('score').innerText = `Score: ${this.score}`;
    }

    this.spawnPiece();
    this.update();
  }

  tick() {
    if (this.gameOver) return;
    if (this.board.canPlace(this.currentPiece.cells, this.currentX, this.currentY + 1)) {
      this.currentY += 1;
    } else {
      this.lockPiece();
    }
    this.update();
  }

  update() {
    if (!this.renderer) return;
    this.renderer.clearCubes();
    this.renderer.drawBoard(this.board.grid);
    if (this.currentPiece) {
      this.renderer.drawPiece(this.currentPiece.cells, this.currentX, this.currentY, this.currentPiece.color);
    }
    this.renderer.render();
  }

  gameLoop(timestamp) {
    if (this.gameOver) return;

    if (!this.lastTickTime) this.lastTickTime = timestamp;
    const delta = timestamp - this.lastTickTime;

    if (delta >= this.tickInterval) {
      this.tick();
      this.lastTickTime = timestamp;
    }

    requestAnimationFrame((t) => this.gameLoop(t));
  }
}

// For testing/debugging purposes as per design requirements
window.__game = new Game();
