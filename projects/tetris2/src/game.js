const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;

const COLORS = {
    I: '#00f0f0',
    J: '#0000f0',
    L: '#f0a000',
    O: '#f0f000',
    S: '#00f000',
    T: '#a000f0',
    Z: '#f00000'
};

const SHAPES = {
    I: [[1, 1, 1, 1]],
    J: [[1, 0, 0], [1, 1, 1]],
    L: [[0, 0, 1], [1, 1, 1]],
    O: [[1, 1], [1, 1]],
    S: [[0, 1, 1], [1, 1, 0]],
    T: [[0, 1, 0], [1, 1, 1]],
    Z: [[1, 1, 0], [0, 1, 1]]
};

class Tetris {
    constructor() {
        this.board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
        this.score = 0;
        this.lines = 0;
        this.level = 1;
        this.gameOver = false;
        this.currentPiece = null;
        this.nextPieceType = this.getRandomType();
        this.timer = null;
        this.lastTickTime = 0;
        this.tickInterval = 1000;

        this.boardCanvas = document.getElementById('board');
        this.nextCanvas = document.getElementById('next');
        this.scoreEl = document.getElementById('score');
        this.linesEl = document.getElementById('lines');
        this.levelEl = document.getElementById('level');
        this.overlay = document.getElementById('overlay');
        this.overlayText = document.getElementById('overlay-text');
        this.startBtn = document.getElementById('start-btn');

        this.ctx = this.boardCanvas.getContext('2d');
        this.nextCtx = this.nextCanvas.getContext('2d');

        this.startBtn.addEventListener('click', () => this.startGame());
        window.addEventListener('keydown', (e) => this.handleInput(e));
    }

    getRandomType() {
        const types = Object.keys(SHAPES);
        return types[Math.floor(Math.random() * types.length)];
    }

    startGame() {
        this.board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
        this.score = 0;
        this.lines = 0;
        this.level = 1;
        this.gameOver = false;
        this.tickInterval = 1000;
        this.overlay.classList.add('hidden');
        this.updateScore();
        this.spawnPiece();
        if (this.timer) clearInterval(this.timer);
        this.timer = setInterval(() => this.tick(), this.tickInterval);
    }

    spawnPiece() {
        const type = this.nextPieceType;
        this.nextPieceType = this.getRandomType();
        this.currentPiece = {
            type: type,
            shape: SHAPES[type],
            x: Math.floor(COLS / 2) - Math.floor(SHAPES[type][0].length / 2),
            y: 0
        };

        if (this.checkCollision(this.currentPiece)) {
            this.gameOver = true;
            clearInterval(this.timer);
            this.overlayText.innerText = 'GAME OVER';
            this.overlay.classList.remove('hidden');
        }
        this.draw();
    }

    checkCollision(piece, offsetX = 0, offsetY = 0) {
        for (let r = 0; r < piece.shape.length; r++) {
            for (let c = 0; c < piece.shape[r].length; c++) {
                if (piece.shape[r][c]) {
                    const newX = piece.x + c + offsetX;
                    const newY = piece.y + r + offsetY;
                    if (newX < 0 || newX >= COLS || newY >= ROWS || (newY >= 0 && this.board[newY][newX])) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    moveLeft() {
        if (!this.gameOver && !this.checkCollision(this.currentPiece, -1, 0)) {
            this.currentPiece.x--;
            this.draw();
        }
    }

    moveRight() {
        if (!this.gameOver && !this.checkCollision(this.currentPiece, 1, 0)) {
            this.currentPiece.x++;
            this.draw();
        }
    }

    rotate() {
        if (this.gameOver) return;
        const rotatedShape = this.currentPiece.shape[0].map((_, index) =>
            this.currentPiece.shape.map(col => col[index]).reverse()
        );
        const originalShape = this.currentPiece.shape;
        this.currentPiece.shape = rotatedShape;
        if (this.checkCollision(this.currentPiece)) {
            this.currentPiece.shape = originalShape;
        } else {
            this.draw();
        }
    }

    softDrop() {
        if (this.gameOver) return;
        if (!this.checkCollision(this.currentPiece, 0, 1)) {
            this.currentPiece.y++;
        } else {
            this.lockPiece();
        }
        this.draw();
    }

    hardDrop() {
        if (this.gameOver) return;
        while (!this.checkCollision(this.currentPiece, 0, 1)) {
            this.currentPiece.y++;
        }
        this.lockPiece();
        this.draw();
    }

    lockPiece() {
        for (let r = 0; r < this.currentPiece.shape.length; r++) {
            for (let c = 0; c < this.currentPiece.shape[r].length; c++) {
                if (this.currentPiece.shape[r][c]) {
                    const targetY = this.currentPiece.y + r;
                    if (targetY < 0) {
                        this.gameOver = true;
                        clearInterval(this.timer);
                        this.overlayText.innerText = 'GAME OVER';
                        this.overlay.classList.remove('hidden');
                        return;
                    }
                    this.board[targetY][this.currentPiece.x + c] = this.currentPiece.type;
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
            this.lines += linesCleared;
            let points = 0;
            if (linesCleared === 1) points = 10 * this.level;
            else if (linesCleared === 2) points = 30 * this.level;
            else if (linesCleared === 3) points = 50 * this.level;
            else if (linesCleared === 4) points = 100 * this.level;
            this.score += points;
            
            if (this.lines % 10 === 0) {
                this.level++;
                this.tickInterval = Math.max(100, 1000 - (this.level - 1) * 100);
                clearInterval(this.timer);
                this.timer = setInterval(() => this.tick(), this.tickInterval);
            }
            this.updateScore();
        }
    }

    updateScore() {
        this.scoreEl.innerText = this.score;
        this.linesEl.innerText = this.lines;
        this.levelEl.innerText = this.level;
    }

    tick() {
        this.softDrop();
    }

    handleInput(e) {
        if (this.gameOver) return;
        switch (e.key) {
            case 'ArrowLeft': this.moveLeft(); break;
            case 'ArrowRight': this.moveRight(); break;
            case 'ArrowUp': this.rotate(); break;
            case 'ArrowDown': this.softDrop(); break;
            case ' ': this.hardDrop(); break;
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, this.boardCanvas.width, this.boardCanvas.height);
        
        // Draw board
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                if (this.board[r][c]) {
                    this.drawBlock(this.ctx, c, r, this.board[r][c]);
                }
            }
        }

        // Draw current piece
        if (this.currentPiece) {
            for (let r = 0; r < this.currentPiece.shape.length; r++) {
                for (let c = 0; c < this.currentPiece.shape[r].length; c++) {
                    if (this.currentPiece.shape[r][c]) {
                        this.drawBlock(this.ctx, this.currentPiece.x + c, this.currentPiece.y + r, this.currentPiece.type);
                    }
                }
            }
        }

        // Draw next piece preview
        this.nextCtx.clearRect(0, 0, this.nextCanvas.width, this.nextCanvas.height);
        this.drawNextPiece();
    }

    drawBlock(ctx, x, y, type) {
        ctx.fillStyle = COLORS[type];
        ctx.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE - 1, BLOCK_SIZE - 1);
    }

    drawNextPiece() {
        const shape = SHAPES[this.nextPieceType];
        const offsetX = (this.nextCanvas.width - shape[0].length * BLOCK_SIZE) / 2;
        const offsetY = (this.nextCanvas.height - shape.length * BLOCK_SIZE) / 2;
        for (let r = 0; r < shape.length; r++) {
            for (let c = 0; c < shape[r].length; c++) {
                if (shape[r][c]) {
                    this.nextCtx.fillStyle = COLORS[this.nextPieceType];
                    this.nextCtx.fillRect(offsetX + c * BLOCK_SIZE, offsetY + r * BLOCK_SIZE, BLOCK_SIZE - 1, BLOCK_SIZE - 1);
                }
            }
        }
    }
}

const game = new Tetris();
window.Tetris = game; // For testing purposes
