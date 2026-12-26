export function setupInput(game) {
  window.addEventListener('keydown', (event) => {
    switch (event.key) {
      case 'ArrowLeft':
        game.moveLeft();
        event.preventDefault();
        break;
      case 'ArrowRight':
        game.moveRight();
        event.preventDefault();
        break;
      case 'ArrowUp':
        game.rotate();
        event.preventDefault();
        break;
      case 'ArrowDown':
        game.softDrop();
        event.preventDefault();
        break;
      case ' ': 
        game.hardDrop();
        event.preventDefault();
        break;
    }
  });
}
