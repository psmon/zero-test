import { Game } from './game.js';
import { Renderer3D } from './render3d.js';
import { setupInput } from './input.js';
import { setupWebMCP } from './webmcp.js';

const container = document.getElementById('game-container');
let game;
let renderer;
let lastTime = 0;
let dropCounter = 0;
let dropInterval = 1000; // 1 second
let lastTimeUpdate = 0;

function init() {
  game = new Game(
    () => {
      // On GameOver
      document.getElementById('game-over').style.display = 'flex';
    },
    (score) => {
      document.getElementById('score').innerText = `Score: ${score}`;
    }
  );

  // Register WebMCP after game is initialized
  setupWebMCP(game);

  renderer = new Renderer3D(container, game.board);
  setupInput(game);

  window.game = game; // For testing
  requestAnimationFrame(gameLoop);
}

function gameLoop(timestamp) {
  if (game.isGameOver) return;

  const deltaTime = timestamp - lastTime;
  lastTime = timestamp;

  dropCounter += deltaTime;
  if (dropCounter >= dropInterval) {
    game.moveDown();
    dropCounter = 0;
  }

  renderer.render(game);
  requestAnimationFrame(gameLoop);
}

// Handle window resize
window.addEventListener('resize', () => {
  if (renderer) {
    renderer.camera.aspect = window.innerWidth / window.innerHeight;
    renderer.camera.updateProjectionMatrix();
    renderer.renderer.setSize(window.innerWidth, window.innerHeight);
  }
});

init();
