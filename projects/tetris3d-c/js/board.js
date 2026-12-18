/**
 * js/board.js - 3D Grid management, collision detection and line clearing
 */

class Board {
    constructor(width = 10, height = 20) {
        this.width = width;
        this.height = height;
        this.grid = Array.from({ length: height }, () => Array(width).fill(null));
    }

    clearLine(y) {
        for (let x = 0; x < this.width; x++) {
            this.grid[y][x] = null;
        }
    }

    isFull(y) {
        return y >= this.height;
    }

    checkCollision(piece, targetX, targetY) {
        for (const [px, py] of piece.shape) {
            const x = targetX + px;
            const y = targetY + py;

            if (x < 0 || x >= this.width || y >= this.height) {
                return true;
            }

            if (y >= 0 && this.grid[y][x]) {
                return true;
            }
        }
        return false;
    }

    lockPiece(piece) {
        for (const [px, py] of piece.shape) {
            const targetX = piece.x + px;
            const targetY = piece.y + py;

            if (targetY >= 0) {
                this.grid[targetY][targetX] = piece.color;
            }
        }
    }

    clearFullLines() {
        let linesCleared = 0;
        for (let y = this.height - 1; y >= 0; y--) {
            if (this.grid[y].every(cell => cell !== null)) {
                // Clear the line
                for (let x = 0; x < this.width; x++) {
                    this.grid[y][x] = null;
                }
                linesCleared++;
                // Shift down lines above
                for (let i = y; i > 0; i--) {
                    this.grid[i] = [...this.grid[i - 1]];
                }
                this.grid[0] = Array(this.width).fill(null);
                y++; // Re-check this index
            }
        }
        return linesCleared;
    }

    getEmptyCell() {
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                if (!this.grid[y][x]) return { x, y };
            }
        }
        return null;
    }
}

window.Board = Board;
