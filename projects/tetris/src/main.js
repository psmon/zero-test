const board = new Board(10, 20);
const canvas = document.getElementById('board');
const scoreEl = document.getElementById('score');
const linesEl = document.getElementById('lines');
const overlay = document.getElementById('overlay');
const restartBtn = document.getElementById('restart-btn');

const game = new Game(board, canvas, scoreEl, linesEl, overlay);

window.addEventListener('keydown', (e) => {
    if (!game.isPlaying) return;

    switch (e.key) {
        case 'ArrowLeft':
            game.moveLeft();
            break;
        case 'ArrowRight':
            game.moveRight();
            break;
        case 'ArrowUp':
            game.rotate();
            break;
        case 'ArrowDown':
            game.softDrop();
            break;
        case ' ':
            e.preventDefault();
            game.hardDrop();
            break;
    }
});

restartBtn.addEventListener('click', () => {
    board.reset();
    game.start();
});

// Start the game initially
game.start();

// Expose for testing
window.__tetris = game;
