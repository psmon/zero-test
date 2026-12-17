/**
 * main.js - Entry point, input handling, and game loop
 */

window.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    if (!canvas) return;

    // Set canvas size based on window/container
    canvas.width = 600;
    canvas.height = 400;

    const board = new window.__tetris_board(10, 20, 5);
    const renderer = new window.__tetris_renderer(canvas, canvas.width, canvas.height);
    const game = new window.__tetris_game(board, renderer);

    // Input handling
    window.addEventListener('keydown', (e) => {
        switch(e.code) {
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
            case 'KeyS':
                game.softDrop();
                break;
            case 'Space':
                game.hardDrop();
                break;
        }
    });

    // Game loop
    function gameLoop(currentTime) {
        const deltaTime = currentTime - game.lastTime;
        game.lastTime = currentTime;

        game.update(deltaTime);
        game.render();

        // Update HUD
        document.getElementById('score').textContent = game.score;
        document.getElementById('lines').textContent = game.lines;
        document.getElementById('status').textContent = game.status;

        requestAnimationFrame(gameLoop);
    }

    // Start game
    game.start();
    requestAnimationFrame(gameLoop);
});