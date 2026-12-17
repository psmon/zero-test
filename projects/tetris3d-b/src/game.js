/**
 * game.js - Game state machine and loop logic
 */

class Game {
    constructor(board, renderer) {
        this.board = board;
        this.renderer = renderer;
        
        this.score = 0;
        this.lines = 0;
        this.status = 'playing'; // 'playing' | 'gameover'
        
        this.activePiece = null;
        this.dropTimer = 0;
        this.dropInterval = 1000; // 1 second
        this.lastTime = 0;

        // Input handling (DAS/ARR could be added here)
    }

    start() {
        this.spawnPiece();
        this.lastTime = performance.now();
    }

    spawnPiece() {
        this.activePiece = window.__tetris_pieces.getRandomPiece();
        // Check for game over on spawn
        if (this.board.isCollision(this.activePiece.position.x, this.activePiece.position.y, this.activePiece.position.z, this.activePiece.currentShape)) {
            this.status = 'gameover';
        }
    }

    moveLeft() {
        if (this.status !== 'playing') return;
        const nextX = this.activePiece.position.x - 1;
        if (!this.board.isCollision(nextX, this.activePiece.position.y, this.activePiece.position.z, this.activePiece.currentShape)) {
            this.activePiece.position.x = nextX;
        }
    }

    moveRight() {
        if (this.status !== 'playing') return;
        const nextX = this.activePiece.position.x + 1;
        if (!this.board.isCollision(nextX, this.activePiece.position.y, this.activePiece.position.z, this.activePiece.currentShape)) {
            this.activePiece.position.x = nextX;
        }
    }

    rotate() {
        if (this.status !== 'playing') return;
        const rotatedShape = window.__tetris_pieces.rotateMatrix(this.activePiece.currentShape);
        // Check collision with rotated shape
        if (!this.board.isCollision(this.activePiece.position.x, this.activePiece.position.y, this.activePiece.position.z, rotatedShape)) {
            this.activePiece.currentShape = rotatedShape;
        }
    }

    softDrop() {
        if (this.status !== 'playing') return;
        const nextY = this.activePiece.position.y + 1;
        if (!this.board.isCollision(this.activePiece.position.x, nextY, this.activePiece.position.z, this.activePiece.currentShape)) {
            this.activePiece.position.y = nextY;
        } else {
            // If it hits something, it's a hard drop (simplified)
            this.hardDrop();
        }
    }

    hardDrop() {
        if (this.status !== 'playing') return;
        while (!this.board.isCollision(this.activePiece.position.x, this.activePiece.position.y + 1, this.activePiece.position.z, this.activePiece.currentShape)) {
            this.activePiece.position.y += 1;
        }
        this.lockPiece();
    }

    lockPiece() {
        // Lock the piece into the board
        for (let r = 0; r < this.activePiece.currentShape.length; r++) {
            for (let c = 0; c < this.activePiece.currentShape[r].length; c++) {
                if (this.activePiece.currentShape[r][c] !== 0) {
                    const px = this.activePiece.position.x + c;
                    const py = this.activePiece.position.y + r;
                    const pz = this.activePiece.position.z;
                    this.board.setCell(px, py, pz, this.activePiece.color);
                }
            }
        }

        // Check for lines (simplified: check current Z plane)
        this.clearLines();

        // Spawn new piece
        this.spawnPiece();
    }

    clearLines() {
        // In this version, we'll just check if a row is full in the current Z plane
        // This is very simplified for 3D. Real logic would be more complex.
        let linesClearedThisTurn = 0;
        // For each row in the current Z plane, check if it's full
        for (let y = this.board.height - 1; y >= 0; y--) {
            let full = true;
            for (let x = 0; x < this.board.width; x++) {
                if (this.board.getCell(x, y, this.activePiece.position.z) === null) {
                    full = false;
                    break;
                }
            }
            if (full) {
                // Clear the row
                for (let x = 0; x < this.board.width; x++) {
                    this.board.clearCell(x, y, this.activePiece.position.z);
                }
                linesClearedThisTurn++;
            }
        }
        if (linesClearedThisTurn > 0) {
            this.lines += linesClearedThisTurn;
            this.score += linesClearedThisTurn * 100;
        }
    }

    update(deltaTime) {
        if (this.status !== 'playing') return;

        this.dropTimer += deltaTime;
        if (this.dropTimer >= this.dropInterval) {
            const nextY = this.activePiece.position.y + 1;
            if (!this.board.isCollision(this.activePiece.position.x, nextY, this.activePiece.position.z, this.activePiece.currentShape)) {
                this.activePiece.position.y = nextY;
            } else {
                this.lockPiece();
            }
            this.dropTimer = 0;
        }
    }

    render() {
        this.renderer.render(this.board, this.activePiece);
    }

    getState() {
        return {
            score: this.score,
            lines: this.lines,
            status: this.status
        };
    }
}

window.__tetris_game = Game;