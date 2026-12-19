// board.js - Game board state and logic

export class Board {
  constructor(width = 10, height = 20) {
    this.width = width;
    this.height = height;
    this.grid = Array.from({ length: height }, () => Array(width).fill(0));
  }

  clearGrid() {
    this.grid = Array.from({ length: this.height }, () => Array(this.width).fill(0));
  }

  canPlace(cells, xOffset, yOffset) {
    for (const [x, y] of cells) {
      const nx = x + xOffset;
      const ny = y + yOffset;
      if (nx < 0 || nx >= this.width) return false;
      if (ny >= this.height) return false;
      if (ny >= 0 && this.grid[ny][nx] !== 0) return false;
    }
    return true;
  }

  placePiece(cells, xOffset, yOffset, color) {
    for (const [x, y] of cells) {
      const nx = x + xOffset;
      const ny = y + yOffset;
      if (ny >= 0) {
        this.grid[ny][nx] = color;
      }
    }
  }

  removeFullLines() {
    let linesCleared = 0;
    for (let y = this.height - 1; y >= 0; y--) {
      if (this.grid[y].every(cell => cell !== 0)) {
        this.grid.splice(y, 1);
        this.grid.unshift(Array(this.width).fill(0));
        linesCleared++;
        y++; // Re-check the same line index after shift
      }
    }
    return linesCleared;
  }

  getScore(lines) {
    const scores = [0, 100, 300, 500, 1000];
    return scores[lines] || 0;
  }
}
