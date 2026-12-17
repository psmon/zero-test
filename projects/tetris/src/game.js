class Game {
    constructor(board, canvas, scoreEl, linesEl, overlay) {
        this.board = board;
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.scoreEl = scoreEl;
        this.linesEl = linesEl;
        this.overlay = overlay;

        this.score = 0;
        this.lines = 0;
        this.level = 1;
        this.isPlaying = false;
        this.currentPiece = null;
        this.nextPieceType = Object.keys(TETROMINOS)[Math.floor(Math.random() * 7)];
        this.timer = null;
        this.lastTickTime = 0;
        this.dropInterval = 1000;

        this.cellSize = canvas.width / board.cols;
    }

    start() {
        if (this.isPlaying) return;
        this.isPlaying = true;
        this.overlay.classList.add('hidden');
        this.score = 0;
        this.lines = 0;
        this.level = 1;
        this.dropInterval = 1000;
        this.updateHUD();
        this.spawnPiece();
        this.lastTickTime = performance.now();
        this.gameLoop();
    }

    pause() {
        this.isPlaying = false;
        clearTimeout(this.timer);
    }

    stop() {
        this.pause();
        this.isPlaying = false;
        this.overlay.classList.remove('hidden');
    }

    updateHUD() {
        this.scoreEl.textContent = this.score;
        this.linesEl.textContent = this.lines;
    }

    spawnPiece() {
        const type = this.nextPieceType;
        this.currentPiece = {
            type: type,
            shape: TETROMINOS[type].shape,
            color: TETROMINOS[type].color,
            x: 0,
            y: 0
        };

        // Center piece horizontally
        const mid = Math.floor(this.board.cols / 2) - Math.floor(this.currentPiece.shape[0].length / 2);
        this.currentPiece.x = mid;
        this.currentPiece.y = 0;

        if (this.board.isCollision(this.currentPiece, this.currentPiece.x, this.currentPiece.y)) {
            this.gameOver();
        }

        this.nextPieceType = Object.keys(TETROMINOS)[Math.floor(Math.random() * 7)];
    }

    moveLeft() {
        if (!this.isPlaying) return;
        if (!this.board.isCollision(this.currentPiece, this.currentPiece.x - 1, this.currentPiece.y)) {
            this.currentPiece.x -= 1;
        }
        this.draw();
    }

    moveRight() {
        if (!this.isPlaying) return;
        if (!this.board.isCollision(this.currentPiece, this.currentPiece.x + 1, this.currentPiece.y)) {
            this.currentPiece.x += 1;
        }
        this.draw();
    }

    rotate() {
        if (!this.isPlaying) return;
        const rotatedShape = rotate(this.currentPiece.shape);
        const originalShape = this.currentPiece.shape;
        this.currentPiece.shape = rotatedShape;

        if (this.board.isCollision(this.currentPiece, this.currentPiece.x, this.currentPiece.y)) {
            this.currentPiece.shape = originalShape;
        }
        this.draw();
    }

    softDrop() {
        if (!this.isPlaying) return;
        if (!this.board.isCollision(this.currentPiece, this.currentPiece.x, this.currentPiece.y + 1)) {
            this.currentPiece.y += 1;
        } else {
            this.lockAndNext();
        }
        this.draw();
    }

    hardDrop() {
        if (!this.isPlaying) return;
        while (!this.board.isCollision(this.currentPiece, this.currentPiece.x, this.currentPiece.y + 1)) {
            this.currentPiece.y += 1;
        }
        this.lockAndNext();
        this.draw();
    }

    lockAndNext() {
        // Lock piece to board
        for (let r = 0; r < this.currentPiece.shape.length; r++) {
            for (let c = 0; c < this.currentPiece.shape[r].length; c++) {
                if (this.currentPiece.shape[r][c]) {
                    const nr = this.currentPiece.y + r;
                    const nc = this.currentPiece.x + c;
                    if (nr >= 0) {
                        this.board.grid[nr][nc] = this.currentPiece.color;
                    }
                }
            }
        }

        const cleared = this.board.clearLines();
        if (cleared > 0) {
            this.lines += cleared;
            const points = [0, 100, 300, 500, 800];
            this.score += points[cleared] * this.level;
            this.updateHUD();
            // Level up every 10 lines
            if (this.lines % 10 === 0) {
                this.level++;
                this.dropInterval = Math.max(100, 1000 - (this.level - 1) * 100);
            }
        }

        this.spawnPiece();
    }

    gameOver() {
        this.isPlaying = false;
        this.overlay.classList.remove('hidden');
        document.getElementById('overlay-text').textContent = 'GAME OVER';
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw board
        for (let r = 0; r < this.board.rows; r++) {
            for (let c = 0; c < this.board.cols; c++) {
                if (this.board.grid[r][c]) {
                    this.drawCell(c, r, this.board.grid[r][c]);
                }
            }
        }

        // Draw current piece
        if (this.currentPiece) {
            for (let r = 0; r < this.currentPiece.shape.length; r++) {
                for (let c = 0; c < this.currentPiece.shape[r].length; c++) {
                    if (this.currentPiece.shape[r][c]) {
                        this.drawCell(this.currentPiece.x + c, this.currentPiece.y + r, this.currentPiece.color);
                    }
                }
            }
        }
    }

    drawCell(x, y, color) {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(x * this.cellSize, y * this.cellSize, this.cellSize - 1, this.cellSize - 1);
    }

    gameLoop() {
        if (!this.isPlaying) return;

        const now = performance.now();
        if (now - this.lastTickTime > this.dropInterval) {
            this.softDrop();
            this.lastTickTime = now;
        }

        this.draw();
        this.timer = requestAnimationFrame(() => this.gameLoop());
    }

    // For testing purposes
    getState() {
        return {
            score: this.score,
            lines: this.lines,
            piece: this.currentPiece,
            board: this.board.grid
        };
    }

    setBoard(grid) {
        this.board.grid = grid;
    }

    forcePiece(type) {
        this.currentPiece = {
            type: type,
            shape: TETROMINOS[type].shape,
            color: TETROMINOS[type].color,
            x: 0,
            y: 0
        };
    }
}
