/**
 * js/input.js - Keyboard input handling
 */

class InputHandler {
    constructor(onMove, onRotate, onDrop, onHardDrop) {
        this.onMove = onMove;
        this.onRotate = onRotate;
        this.onDrop = onDrop;
        this.onHardDrop = onHardDrop;

        window.addEventListener('keydown', (e) => {
            switch (e.key) {
                case 'ArrowLeft':
                    this.onMove(-1, 0);
                    break;
                case 'ArrowRight':
                    this.onMove(1, 0);
                    break;
                case 'ArrowUp':
                    this.onRotate();
                    break;
                case 'ArrowDown':
                    this.onDrop();
                    break;
                case ' ':
                    e.preventDefault(); // Prevent scrolling
                    this.onHardDrop();
                    break;
            }
        });
    }
}

window.InputHandler = InputHandler;
