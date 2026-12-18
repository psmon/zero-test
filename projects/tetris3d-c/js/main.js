/**
 * js/main.js - Main game loop and state management
 */

class Game {
    constructor() {
        this.board = new Board(10, 20);
        this.activePiece = null;
        this.score = 0;
        this.linesCleared = 0;
        this.level = 1;
        this.gameOver = false;

        // DOM Elements
        this.scoreElement = document.getElementById('score');
        this.gameOverElement = document.getElementById('game-over');
        this.boardElement = document.getElementById('board');

        // Initialize Renderer
        this.renderer = new Renderer(this.boardElement, document.getElementById('game-container'));

        // Initialize Input
        this.input = new InputHandler(
            (dx, dy) => this.movePiece(dx, dy),
            () => this.rotatePiece(),
            () => this.dropPiece(),
            () => this.hardDrop()
        );

        // Game Loop Timing
        this.lastTime = 0;
        this.dropCounter = 0;
        this.dropInterval = 1000; // 1 second

        // Expose for testing/debugging
        window.__tetris = {
            getState: () => ({
                score: this.score,
                linesCleared: this.linesCleared,
                level: this.level,
                gameOver: this.gameOver,
                board: this.board,
                activePiece: this.activePiece
            }),
            press: (key) => {
                // Simulate key press for testing if needed
                console.log('Simulated press:', key);
            },
            step: (ms) => this.update(ms),
            reset: () => this.reset(),
            debug: {
                fillRow: (y) => this.debugFillRow(y),
                topOut: () => this.debugTopOut()
            }
        };

        this.reset();
    }

    reset() {
        this.board = new Board(10, 20);
        this.activePiece = getRandomPiece();
        this.score = 0;
        this.linesCleared = 0;
        this.level = 1;
        this.gameOver = false;
        this.dropInterval = 1000;
        this.scoreElement.innerText = '0';
        this.gameOverElement.style.display = 'none';
        this.lastTime = 0;
        this.dropCounter = 0;
    }

    start() {
        requestAnimationFrame((time) => this.gameLoop(time));
    }

    gameLoop(time) {
        if (this.gameOver) return;

        const deltaTime = time - this.lastTime;
        this.lastTime = time;

        this.dropCounter += deltaTime;
        if (this.dropCounter > this.dropInterval) {
            this.dropPiece();
            this.dropCounter = 0;
        }

        this.update();
        this.renderer.render(this.board, this.activePiece);

        requestAnimationFrame((time) => this.gameLoop(time));
    }

    update() {
        // Logic updates can go here if needed (e.g., animations)
    }

    movePiece(dx, dy) {
        if (this.gameOver) return;

        const nextX = this.activePiece.x + dx;
        const nextY = this.activePiece.y + dy;

        if (!this.board.checkCollision(this.activePiece, nextX, nextY)) {
            this.activePiece.x = nextX;
            this.activePiece.y = nextY;
        }
    }

    rotatePiece() {
        if (this.gameOver) return;

        const originalShape = this.activePiece.shape;
        const rotatedShape = originalShape.map(([px, py]) => [-py, px]);
        const originalX = this.activePiece.x;
        const originalY = this.activePiece.y;

        // Try to apply rotation
        this.activePiece.shape = rotatedShape;

        if (this.board.checkCollision(this.activePiece, originalX, originalY)) {
            // If collision, revert
            this.activePiece.shape = originalShape;
        }
    }

    dropPiece() {
        if (this.gameOver) return;

        const nextY = this.activePiece.y + 1;
        if (!this.board.checkCollision(this.activePiece, this.activePiece.x, nextY)) {
            this.activePiece.y = nextY;
        } else {
            // Lock piece
            this.board.lockPiece(this.activePiece);
            this.clearLines();
            this.spawnNewPiece();
        }
    }

    hardDrop() {
        if (this.gameOver) return;

        while (!this.board.checkCollision(this.activePiece, this.activePiece.x, this.activePiece.y + 1)) {
            this.activePiece.y += 1;
        }
        
        // Lock and clear
        this.board.lockPiece(this.activePiece);
        this.clearLines();
        this.spawnNewPiece();
    }

    spawnNewPiece() {
        this.activePiece = getRandomPiece();
        // Check for game over (top out)
        if (this.board.checkCollision(this.activePiece, 0, 0)) {
            this.gameOver = true;
            this.gameOverElement.style.display = 'block';
        }
    }

    clearLines() {
        const lines = this.board.clearFullLines();
        if (lines > 0) {
            const points = [0, 100, 300, 500, 800];
            this.score += points[lines] || 100;
            this.linesCleared += lines;
            this.scoreElement.innerText = this.score.toString();
        }
    }

    // Debugging methods for testing
    debugFillRow(y) {
        for (let x = 0; x < this.board.width; x++) {
            this.board.grid[y][x] = 'black';
        }
    }

    debugTopOut() {
        this.gameOver = true;
        this.gameOverElement.style.display = 'block';
    }
}

// Initialize game on load
window.onload = () => {
    window.game = new Game();
    window.game.start();
};
