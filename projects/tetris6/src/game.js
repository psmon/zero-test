/* game.js - Pure logic for Tetris */

const COLS = 10;
const ROWS = 20;
const CELL_SIZE = 30;

const TETROMINOS = {
    'I': [[1, 1, 1, 1]],
    'J': [[1, 0, 0], [1, 1, 1]],
    'L': [[0, 0, 1], [1, 1, 1]],
    'O': [[1, 1], [1, 1]],
    'S': [[0, 1, 1], [1, 1, 0]],
    'T': [[0, 1, 0], [1, 1, 1]],
    'Z': [[1, 1, 0], [0, 1, 1]]
};

const COLORS = {
    'I': '#00ffff',
    'J': '#0000ff',
    'L': '#ffaa00',
    'O': '#ffff00',
    'S': '#00ff00',
    'T': '#aa00ff',
    'Z': '#ff0000'
};

class TetrisGame {
    constructor(canvasId, scoreId, linesId, gameoverId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.scoreElement = document.getElementById(scoreId);
        this.linesElement = document.getElementById(linesId);
        this.gameoverElement = document.getElementById(gameoverId);

        this.board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
        this.score = 0;
        this.lines = 0;
        this.status = 'playing'; // 'playing' | 'over'

        this.activePiece = null;
        this.nextType = this.getRandomType();

        window.__tetris = {
            getState: () => ({
                board: this.board.map(row => [...row]),
                score: this.score,
                lines: this.lines,
                status: this.status,
                active: this.activePiece ? {
                    type: this.activePiece.type,
                    x: this.activePiece.x,
                    y: this.activePiece.y,
                    rot: this.activePiece.rotation // simplified rotation index
                } : null
            }),
            setNext: (type) => { this.nextType = type; },
            move: (dx, dy) => this.move(dx, dy),
            rotate: () => this.rotate(),
            softDrop: () => this.softDrop(),
            hardDrop: () => this.hardDrop(),
            seed: (n) => { /* For testing, we'll use a simple pseudo-random if needed */ },
            debug: {
                setRow: (y, rowData) => {
                    this.board[y] = [...rowData];
                }
            }
        };

        this.init();
    }

    getRandomType() {
        const types = Object.keys(TETROMINOS);
        return types[Math.floor(Math.random() * types.length)];
    }

    init() {
        this.board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
        this.score = 0;
        this.lines = 0;
        this.status = 'playing';
        this.updateScore();
        this.gameoverElement.hidden = true;
        this.spawnPiece();
    }

    spawnPiece() {
        const type = this.nextType;
        this.nextType = this.getRandomType();
        const shape = TETROMINOS[type];
        this.activePiece = {
            type: type,
            shape: shape,
            x: Math.floor(COLS / 2) - Math.floor(shape[0].length / 2),
            y: 0,
            rotation: 0 // In a real game, we'd handle rotations properly. For now, just the shape.
        };

        if (this.checkCollision(0, 0)) {
            this.gameOver();
        }
    }

    checkCollision(dx, dy, newShape = null) {
        const shape = newShape || this.activePiece.shape;
        for (let r = 0; r < shape.length; r++) {
            for (let c = 0; c < shape[r].length; c++) {
                if (shape[r][c]) {
                    const newX = this.activePiece.x + c + dx;
                    const newY = this.activePiece.y + r + dy;
                    if (newX < 0 || newX >= COLS || newY >= ROWS || (newY >= 0 && this.board[newY][newX])) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    move(dx, dy) {
        if (this.status !== 'playing') return;
        if (!this.checkCollision(dx, dy)) {
            this.activePiece.x += dx;
            this.activePiece.y += dy;
            return true;
        }
        if (dy > 0) {
            this.lockPiece();
        }
        return false;
    }

    rotate() {
        if (this.status !== 'playing') return;
        const newShape = this.activePiece.shape[0].map((_, index) =>
            this.activePiece.shape.map(row => row[index]).reverse()
        );
        if (!this.checkCollision(0, 0, newShape)) {
            this.activePiece.shape = newShape;
        }
    }

    softDrop() {
        this.move(0, 1);
    }

    hardDrop() {
        while (this.move(0, 1)) {
            // Keep dropping until collision
        }
    }

    lockPiece() {
        const shape = this.activePiece.shape;
        for (let r = 0; r < shape.length; r++) {
            for (let c = 0; c < shape[r].length; c++) {
                if (shape[r][c]) {
                    const targetY = this.activePiece.y + r;
                    if (targetY < 0) {
                        this.gameOver();
                        return;
                    }
                    this.board[targetY][this.activePiece.x + c] = this.activePiece.type;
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
                r++; // Check the same row index again
            }
        }

        if (linesCleared > 0) {
            const points = [0, 100, 300, 500, 800];
            this.lines += linesCleared;
            this.score += points[linesCleared] || 1000;
            this.updateScore();
        }
    }

    gameOver() {
        this.status = 'over';
        this.gameoverElement.hidden = false;
    }

    updateScore() {
        this.scoreElement.innerText = this.score;
        this.linesElement.innerText = this.lines;
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw board
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                if (this.board[r][c]) {
                    this.drawBlock(c, r, this.board[r][c]);
                }
            }
        }

        // Draw active piece
        if (this.activePiece) {
            const shape = this.activePiece.shape;
            for (let r = 0; r < shape.length; r++) {
                for (let c = 0; c < shape[r].length; c++) {
                    if (shape[r][c]) {
                        this.drawBlock(this.activePiece.x + c, this.activePiece.y + r, this.activePiece.type);
                    }
                }
            }
        }
    }

    drawBlock(x, y, type) {
        this.ctx.fillStyle = COLORS[type] || '#fff';
        const cellSize = this.canvas.width / COLS;
        this.ctx.fillRect(x * cellSize, y * cellSize, cellSize - 1, cellSize - 1);
    }
}

// Export for testing if needed (in browser it's global)
if (typeof module !== 'undefined') {
    module.exports = TetrisGame;
}
