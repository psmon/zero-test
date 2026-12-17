class Board {
    constructor(cols = 10, rows = 20) {
        this.cols = cols;
        this.rows = rows;
        this.grid = Array.from({ length: rows }, () => Array(cols).fill(null));
    }

    clearLines() {
        let linesCleared = 0;
        for (let r = this.rows - 1; r >= 0; r--) {
            if (this.grid[r].every(cell => cell !== null)) {
                this.grid.splice(r, 1);
                this.grid.unshift(Array(this.cols).fill(null));
                linesCleared++;
                r++; 
            }
        }
        return linesCleared;
    }

    isCollision(piece, x, y) {
        for (let r = 0; r < piece.shape.length; r++) {
            for (let c = 0; c < piece.shape[r].length; c++) {
                if (piece.shape[r][c]) {
                    const nr = y + r;
                    const nc = x + c;
                    if (nr >= this.rows || nc < 0 || nc >= this.cols || (nr >= 0 && this.grid[nr][nc])) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    lockPiece(piece, x, y) {
        for (let r = 0; r < piece.shape.length; r++) {
            for (let c = 0; c < piece.shape[r].length; c++) {
                if (piece.shape[r][c]) {
                    const nr = y + r;
                    const nc = x + c;
                    if (nr >= 0) {
                        this.grid[nr][nc] = piece.color;
                    }
                }
            }
        }
    }

    reset() {
        this.grid = Array.from({ length: this.rows }, () => Array(this.cols).fill(null));
    }
}
