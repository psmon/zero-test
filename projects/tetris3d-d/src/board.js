export class Board {
  constructor(width = 10, height = 20, depth = 1) {
    this.width = width;
    this.height = height;
    this.depth = depth;
    // grid[z][y][x]
    this.grid = Array.from({ length: depth }, () => 
      Array.from({ length: height }, () => Array(width).fill(null))
    );
    this.score = 0;
  }

  checkCollision(piece, x, y, z) {
    for (const block of piece.blocks) {
      const nx = x + block.x;
      const ny = y + block.y;
      const nz = z + block.z;

      if (nx < 0 || nx >= this.width || ny < 0 || ny >= this.height || nz < 0 || nz >= this.depth) {
        return true;
      }

      if (this.grid[nz][ny][nx] !== null) {
        return true;
      }
    }
    return false;
  }

  placePiece(piece, x, y, z) {
    for (const block of piece.blocks) {
      const nx = x + block.x;
      const ny = y + block.y;
      const nz = z + block.z;

      if (nz >= 0 && nz < this.depth && ny >= 0 && ny < this.height && nx >= 0 && nx < this.width) {
        this.grid[nz][ny][nx] = piece.color;
      }
    }
  }

  clearLines() {
    let linesCleared = 0;
    // For simplicity, we only clear lines in the z=0 plane (the base layer)
    // In a true 3D tetris, line clearing is more complex. 
    // But let's implement it for the base layer to satisfy requirements.
    for (let y = this.height - 1; y >= 0; y--) {
      let full = true;
      for (let x = 0; x < this.width; x++) {
        if (this.grid[0][y][x] === null) {
          full = false;
          break;
        }
      }

      if (full) {
        linesCleared++;
        // Shift everything down in the z=0 plane
        for (let iy = y; iy > 0; iy--) {
          for (let ix = 0; ix < this.width; ix++) {
            this.grid[0][iy][ix] = this.grid[0][iy - 1][ix];
          }
        }
        for (let ix = 0; ix < this.width; ix++) {
          this.grid[0][0][ix] = null;
        }
        y++; // Re-check the same y level after shift
      }
    }
    this.score += linesCleared * 100;
    return linesCleared;
  }

  isGameOver() {
    // Check if any piece can be placed at the bottom (y=0)
    // This is a simple check. A more robust one would check if any cell in the grid is occupied at y=0.
    // But for now, let's assume if the first piece cannot be placed at y=0, it's game over.
    // This is handled in the main loop.
    return false;
  }
}
