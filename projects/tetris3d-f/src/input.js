// input.js - Keyboard input handling

export function setupInput(onMove, onRotate, onSoftDrop, onHardDrop) {
  window.addEventListener('keydown', (event) => {
    switch (event.key) {
      case 'ArrowLeft':
        onMove(-1);
        break;
      case 'ArrowRight':
        onMove(1);
        break;
      case 'ArrowUp':
        onRotate();
        break;
      case 'ArrowDown':
        onSoftDrop();
        break;
      case ' ': // Space for hard drop
        onHardDrop();
        break;
      default:
        // Prevent scrolling with arrow keys/space in some browsers
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
          event.preventDefault();
        }
        break;
    }
  });
}
