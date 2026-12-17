const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const linesEl = document.getElementById('lines');
const levelEl = document.getElementById('level');
const overlay = document.getElementById('overlay');
const restartBtn = document.getElementById('restart-btn');

// The error [BROWSER_ERROR] Identifier 'COLS' has already been declared suggests 
// that game.js (which is loaded before main.js) defines COLS/ROWS in the global scope.
// We should not redefine them here. 

let game = new TetrisGame();
window.game = game; // Expose for testing
let lastTickTime = 0;
let tickInterval = 1000;

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw board
    const state = game.getState();
    const COLS = 10;
    const ROWS = 20;
    const cellW = canvas.width / COLS;
    const cellH = canvas.height / ROWS;

    state.board.forEach((row, y) => {
        row.forEach((cell, x) => {
            if (cell !== 0) {
                ctx.fillStyle = cell;
                ctx.fillRect(x * cellW, y * cellH, cellW - 1, cellH - 1);
            }
        });
    });

    // Draw current piece
    if (state.currentPiece && state.currentPiece.shape) {
        ctx.fillStyle = state.currentPiece.color;
        state.currentPiece.shape.forEach((row, r) => {
            row.forEach((cell, c) => {
                if (cell) {
                    ctx.fillRect((state.currentPiece.x + c) * cellW, (state.currentPiece.y + r) * cellH, cellW - 1, cellH - 1);
                }
            });
        });
    }

    // Update HUD
    scoreEl.textContent = state.score;
    linesEl.textContent = state.lines;
    levelEl.textContent = state.level;

    if (state.gameOver) {
        overlay.style.display = 'flex';
    } else {
        overlay.style.display = 'none';
    }
}

function gameLoop(timestamp) {
    draw();
    if (game.gameOver) return;

    if (!lastTickTime) lastTickTime = timestamp;
    const delta = timestamp - lastTickTime;

    if (delta > tickInterval) {
        game.tick();
        lastTickTime = timestamp;
    }

    requestAnimationFrame(gameLoop);
}

document.addEventListener('keydown', (e) => {
    if (game.gameOver) return;

    switch (e.key) {
        case 'ArrowLeft':
            game.move(-1, 0);
            break;
        case 'ArrowRight':
            game.move(1, 0);
            break;
        case 'ArrowUp':
            game.rotate();
            break;
        case 'ArrowDown':
            game.softDrop();
            break;
        case ' ':
            game.hardDrop();
            break;
        case 'Enter':
            if (game.gameOver) {
                game.reset();
                overlay.style.display = 'none';
                lastTickTime = 0;
                requestAnimationFrame(gameLoop);
            }
            break;
    }
});

restartBtn.addEventListener('click', () => {
    game.reset();
    overlay.style.display = 'none';
    lastTickTime = 0;
    requestAnimationFrame(gameLoop);
});

// Expose for testing
window.draw = draw;

// Start the game loop
requestAnimationFrame(gameLoop);