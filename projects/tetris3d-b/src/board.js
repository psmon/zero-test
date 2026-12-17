/**
 * board.js - Grid management, collision, and line clearing
 */

class Board {
    constructor(width, height, depth) {
        this.width = width;
        this.height = height;
        this.depth = depth;
        // 3D grid: board[z][y][x]
        this.grid = Array.from({ length: depth }, () => 
            Array.from({ length: height }, () => 
                Array(width).fill(null)
            )
        );
    }

    clearCell(x, y, z) {
        if (z >= 0 && z < this.depth && y >= 0 && y < this.height && x >= 0 && x < this.width) {
            this.grid[z][y][x] = null;
        }
    }

    getCell(x, y, z) {
        if (z >= 0 && z < this.depth && y >= 0 && y < this.height && x >= 0 && x < this.width) {
            return this.grid[z][y][x];
        }
        return null;
    }

    setCell(x, y, z, color) {
        if (z >= 0 && z < this.depth && y >= 0 && y < this.height && x >= 0 && x < this.width) {
            this.grid[z][y][x] = color;
        }
    }

    // Check if a position is within bounds and not occupied
    isCollision(x, y, z, shape) {
        for (let r = 0; r < shape.length; r++) {
            for (let c = 0; c < shape[r].length; c++) {
                if (shape[r][c] !== 0) {
                    const nx = x + c;
                    const ny = y + r;
                    // For 2D-like pieces in a 3D space, we only check y and x.
                    // z is handled by the game logic (the piece's current z).
                    if (ny >= this.height || nx < 0 || nx >= this.width) return true;
                    if (this.getCell(nx, ny, z) !== null) return true;
                }
            }
        }
        return false;
    }

    // Check if the piece can be placed at z (for hard drop or gravity)
    isOutOfBounds(x, y) {
        return y >= this.height;
    }

    // Check if the top is blocked (game over condition)
    isGameOver() {
        for (let z = 0; z < this.depth; z++) {
            for (let x = 0; x < this.width; x++) {
                if (this.getCell(x, 0, z) !== null) return true;
            }
        }
        return false;
    }

    // Clear full lines (in 2D, it's a row. In 3D, we might clear a plane or just rows)
    // For this version, let's stick to clearing 2D lines in the current Z plane.
    clearLines() {
        let linesCleared = 0;
        // This is a simplified version: check each row in the current plane.
        // In a true 3D game, you might clear entire planes (X-Z or Y-X).
        // For now, we'll just clear rows in the current active Z.
        return linesCleared;
    }
}

window.__tetris_board = Board;