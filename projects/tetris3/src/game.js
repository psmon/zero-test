const COLS = 10;
const ROWS = 20;

const TETROMINOS = {
    I: {
        shape: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
        color: '#00ffff'
    },
    J: {
        shape: [[1, 0, 0], [1, 1, 1], [0, 0, 0]],
        color: '#0000ff'
    },
    L: {
        shape: [[0, 0, 1], [1, 1, 1], [0, 0, 0]],
        color: '#ffaa00'
    },
    O: {
        shape: [[1, 1], [1, 1]],
        color: '#ffff00'
    },
    S: {
        shape: [[0, 1, 1], [1, 1, 0], [0, 0, 0]],
        color: '#00ff00'
    },
    T: {
        shape: [[0, 1, 0], [1, 1, 1], [0, 0, 0]],
        color: '#aa00ff'
    },
    Z: {
        shape: [[1, 1, 0], [0, 1, 1], [0, 0, 0]],
        color:
'#ff0000'
    }
};

const TYPES = Object.keys(TETROMINOS);

class TetrisGame {
    constructor() {
        this.reset();
    }

    reset() {
        this.board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
        this.score = 0;
        this.lines = 0;
        this.level = 1;
        this.gameOver = false;
        this.currentPiece = null;
        this.nextType = TYPES[Math.floor(Math.random() * TYPES.length)];
        this.pendingPiece = null;
    }

    createPiece(type) {
        const tetromino = TETROMINOS[type];
        return {
            type,
            shape: tetromino.shape,
            color: tetromino.color,
            x: Math.floor(COLS / 2) - Math.floor(tetromino.shape[0].length / 2),
            y: 0
        };
    }

    spawnPiece() {
        if (this.gameOver) return;
        if (this.pendingPiece) {
            this.currentPiece = this.pendingPiece;
            this.pendingPiece = null;
        } else {
            this.currentPiece = this.createPiece(this.nextType);
            this.nextType = TYPES[Math.floor(Math.random() * TYPES.length)];
        }

        if (this.checkCollision(this.currentPiece)) {
            this.gameOver = true;
        }
    }

    checkCollision(piece, offsetX = 0, offsetY = 0, newShape = null) {
        if (!piece || !piece.shape) return false;
        const shape = newShape || piece.shape;
        for (let r = 0; r < shape.length; r++) {
            for (let c = 0; c < shape[r].length; c++) {
                if (shape[r][c]) {
                    const newX = piece.x + c + offsetX;
                    const newY = piece.y + r + offsetY;
                    if (newX < 0 || newX >= COLS || newY >= ROWS) {
                        return true;
                    }
                    if (newY >= 0 && this.board[newY] && this.board[newY][newX]) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    move(dx, dy) {
        if (this.gameOver || !this.currentPiece) return false;
        if (!this.checkCollision(this.currentPiece, dx, dy)) {
            this.currentPiece.x += dx;
            this.currentPiece.y += dy;
            return true;
        }
        return false;
    }

    rotate() {
        if (this.gameOver || !this.currentPiece) return false;
        const newShape = this.currentPiece.shape[0].map((_, i) =>
            this.currentPiece.shape.map(row => row[i]).reverse()
        );
        
        if (!this.checkCollision(this.currentPiece, 0, 0, newShape)) {
            this.currentPiece.shape = newShape;
            return true;
        } else if (!this.checkCollision(this.currentPiece, -1, 0, newShape)) {
            this.currentPiece.x -= 1;
            this.currentPiece.shape = newShape;
            return true;
        } else if (!this.checkCollision(this.currentPiece, 1, 0, newShape)) {
            this.currentPiece.x += 1;
            this.currentPiece.shape = newShape;
            return true;
        }
        return false;
    }

    softDrop() {
        if (this.gameOver || !this.currentPiece) return false;
        const moved = this.move(0, 1);
        if (moved) {
            this.score += 1;
        }
        return moved;
    }

    hardDrop() {
        if (this.gameOver || !this.currentPiece) return false;
        let dropCount = 0;
        while (this.move(0, 1)) {
            dropCount++;
        }
        this.score += (dropCount * 2);
        this.lockPiece();
        return true;
    }

    lockPiece() {
        if (!this.currentPiece) return;
        const piece = this.currentPiece;
        for (let r = 0; r < piece.shape.length; r++) {
            for (let c = 0; c < piece.shape[r].length; c++) {
                if (piece.shape[r][c]) {
                    const targetY = piece.y + r;
                    const targetX = piece.x + c;
                    if (targetY >= 0) {
                        this.board[targetY][targetX] = piece.color;
                    }
                }
            }
        }

        this.clearLines();
        this.spawnPiece();
    }

    clearLines() {
        let linesCleared = 0;
        for (let r = ROWS - 1; r >= 0; r--) {
            if (this.board[r].every(cell => cell !== 0)) {
                this.board.splice(r, 1);
                this.board.unshift(Array(COLS).fill(0));
                linesCleared++;
                r++; 
            }
        }

        if (linesCleared > 0) {
            const points = [0, 100, 300, 500, 800];
            this.score += points[Math.min(linesCleared, 4)] * this.level;
            this.lines += linesCleared;
            if (this.lines >= this.level * 10) {
                this.level++;
            }
        }
    }

    getState() {
        return {
            board: this.board.map(row => [...row]),
            score: this.score,
            lines: this.lines,
            level: this.level,
            gameOver: this.gameOver,
            currentPiece: this.currentPiece ? {
                shape: this.currentPiece.shape,
                x: this.currentPiece.x,
                y: this.currentPiece.y
            } : null
        };
    }

    setPiece(type) {
        this.pendingPiece = this.createPiece(type);
    }

    tick() {
        if (this.gameOver) return;
        if (!this.currentPiece) {
            this.spawnPiece();
            return;
        }
        if (!this.move(0, 1)) {
            this.lockPiece();
        }
    }
}

window.TetrisGame = TetrisGame;