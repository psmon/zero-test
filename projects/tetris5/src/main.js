/* main.js - UI and Input handling */
import * as Game from './game.js';

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const scoreEl = document.querySelector('[data-testid="score"]');
const linesEl = document.querySelector('[data-testid="lines"]');
const levelEl = document.querySelector('[data-testid="level"]');
const overlay = document.getElementById('overlay');

const CELL_WIDTH = canvas.width / Game.COLS;
const CELL_HEIGHT = canvas.height / Game.ROWS;

let game = Game.createGame();
let currentPiece = null;
let lastTickTime = 0;
let tickInterval = 1000;

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw board
    for (let r = 0; r < Game.ROWS; r++) {
        for (let c = 0; c < Game.COLS; c++) {
            if (game.board[r][c] !== 0) {
                ctx.fillStyle = 'blue';
                ctx.fillRect(c * CELL_WIDTH, r * CELL_HEIGHT, CELL_WIDTH, CELL_HEIGHT);
            }
        }
    }

    // Draw piece
    if (currentPiece) {
        ctx.fillStyle = 'red';
        for (let r = 0; r < currentPiece.shape.length; r++) {
            for (let c = 0; c < currentPiece.shape[r].length; c++) {
                if (currentPiece.shape[r][c] !== 0) {
                    ctx.fillRect((currentPiece.x + c) * CELL_WIDTH, (currentPiece.y + r) * CELL_HEIGHT, CELL_WIDTH, CELL_HEIGHT);
                }
            }
        }
    }

    updateHUD();
}

function updateHUD() {
    scoreEl.textContent = game.score;
    linesEl.textContent = game.lines;
    levelEl.textContent = game.level;
}

function spawn() {
    currentPiece = Game.spawnPiece(game);
    if (game.status === 'over') {
        overlay.removeAttribute('hidden');
    }
}

function tick() {
    if (game.status !== 'playing') return;

    // Try to move down
    if (Game.canMove(game, currentPiece, 0, 1)) {
        currentPiece.y += 1;
    } else {
        // Fix piece
        for (let r = 0; r < currentPiece.shape.length; r++) {
            for (let c = 0; c < currentPiece.shape[r].length; c++) {
                if (currentPiece.shape[r][c] !== 0) {
                    game.board[currentPiece.y + r][currentPiece.x + c] = 1;
                }
            }
        }

        Game.clearLines(game);
        spawn();
    }
}

// Input handling
window.addEventListener('keydown', (e) => {
    if (game.status !== 'playing') return;

    switch (e.key) {
        case 'ArrowLeft':
            if (Game.canMove(game, currentPiece, -1, 0)) currentPiece.x -= 1;
            break;
        case 'ArrowRight':
            if (Game.canMove(game, currentPiece, 1, 0)) currentPiece.x += 1;
            break;
        case 'ArrowUp':
            const rotated = Game.rotate(currentPiece);
            // Check if rotation is valid (simplified)
            const oldShape = currentPiece.shape;
            currentPiece.shape = rotated;
            if (!Game.canMove(game, currentPiece, 0, 0)) {
                currentPiece.shape = oldShape;
            }
            break;
        case 'ArrowDown':
            if (Game.canMove(game, currentPiece, 0, 1)) {
                currentPiece.y += 1;
            }
            break;
        case ' ': // Space for hard drop
            while (Game.canMove(game, currentPiece, 0, 1)) {
                currentPiece.y += 1;
            }
            // Trigger fix and spawn immediately
            for (let r = 0; r < currentPiece.shape.length; r++) {
                for (let c = 0; c < currentPiece.shape[r].length; c++) {
                    if (currentPiece.shape[r][c] !== 0) {
                        game.board[currentPiece.y + r][currentPiece.x + c] = 1;
                    }
                }
            }
            Game.clearLines(game);
            spawn();
            break;
    }
});

function gameLoop(timestamp) {
    if (game.status === 'playing') {
        const delta = timestamp - lastTickTime;
        if (delta > tickInterval) {
            tick();
            lastTickTime = timestamp;
        }
    }
    draw();
    requestAnimationFrame(gameLoop);
}

// Start game
spawn();
requestAnimationFrame(gameLoop);

// For testing purposes
window.__tetris = {
    game,
    currentPiece,
    spawn,
    tick
};
