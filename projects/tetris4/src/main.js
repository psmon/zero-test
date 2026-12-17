import TetrisGame from './game.js';
import { render } from './render.js';

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');

let game = new TetrisGame();
let lastTime = 0;
let dropCounter = 0;
const dropInterval = 1000;

function update(time = 0) {
  if (game.paused || game.gameOver) return;

  const deltaTime = time - lastTime;
  lastTime = time;

  dropCounter += deltaTime;
  if (dropCounter >= dropInterval) {
    game.softDrop();
    dropCounter = 0;
  }

  render(ctx, game.getState());
  requestAnimationFrame(update);
}

function handleKeyDown(e) {
  if (game.gameOver || game.paused) return;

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
    case ' ': // Space for hard drop
      game.hardDrop();
      break;
    case 'p':
    case 'P':
      game.togglePause();
      break;
  }
  render(ctx, game.getState());
}

// Initialize Game
function init() {
  game.spawnPiece();
  window.TetrisGame = game; // For testing hooks
  document.addEventListener('keydown', handleKeyDown);
  requestAnimationFrame(update);
}

// UI Updates
function updateUI() {
  const state = game.getState();
  document.getElementById('score').textContent = `Score: ${state.score}`;
  document.getElementById('lines').textContent = `Lines: ${state.linesCleared}`;
  document.getElementById('level').textContent = `Level: ${state.level}`;

  if (state.gameOver) {
    document.getElementById('overlay').setAttribute('data-gameover', 'true');
  }
  if (state.paused) {
    document.getElementById('overlay').setAttribute('data-paused', 'true');
  }

  requestAnimationFrame(updateUI);
}

// Start everything
init();
setInterval(updateUI, 100);
