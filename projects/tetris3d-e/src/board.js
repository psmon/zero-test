export class Board {
  constructor(width = 10, height = 20) {
    this.width = width;
    this.height = height;
    this.grid = Array.from({ length: height }, () => Array(width).fill(null));
  }

  clear() {
    this.grid = Array.from({ length: this.height }, () => Array(this.width).fill(null));
  }

  isWithinBounds(x, y) {
    return x >= 0 && x < this.width && y >= 0 && y < this.height;
  }

  isCellEmpty(x, y) {
    return this.isWithinBounds(x, y) && this.grid[y][x] === null;
  }

  isCollision(x, y, shape) {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c] !== 0) {
          const nx = x + c;
          const ny = y + r;
          if (!this.isWithinBounds(nx, ny) || (this.grid[ny][nx] !== null)) {
            return true;
          }
        }
      }
    }
    return false;
  }

  placePiece(x, y, piece) {
    for (let r = 0; r < piece.shape.length; r++) {
      for (let c = 0; c < piece.shape[r].length; c++) {
        if (piece.shape[r][c] !== 0) {
          const nx = x + c;
          const ny = y + r;
          if (this.isWithinBounds(nx, ny)) {
            this.grid[ny][nx] = piece.color;
          }
        }
      }
    }
  }

  clearLines() {
    let linesCleared = 0;
    for (let y = this.height - 1; y >= 0; y--) {
      if (this.grid[y].every(cell => cell !== null)) {
        this.grid.splice(y, 1);
        this.grid.unshift(Array(this.width).fill(null));
        linesCleared++;
        y++; // Re-check the same row index after shift
      }
    }
    return linesCleared;
  }

  isGameOver() {
    // Check if any cell in the top row is occupied
    return this.grid[0].some(cell => cell !== null);
  }
}
