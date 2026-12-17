/* main.js - UI and Input handling */

const canvasId = 'board';
const scoreId = 'score';
const linesId = 'lines';
const gameoverId = 'gameover';

let game;

function init() {
    game = new TetrisGame(canvasId, scoreId, linesId, gameoverId);
    
    window.addEventListener('keydown', (e) => {
        if (game.status !== 'playing') {
            if (e.key === 'r' || e.key === 'R') {
                game.init();
            }
            return;
        }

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
                e.preventDefault();
                game.hardDrop();
                break;
        }
        game.draw();
    });

    // Game loop for automatic drop
    setInterval(() => {
        if (game.status === 'playing') {
            game.softDrop();
            game.draw();
        }
    }, 1000);

    game.draw();
}

window.onload = init;
