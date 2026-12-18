/**
 * js/render3d.js - 3D Rendering Engine using CSS Transforms
 */

class Renderer {
    constructor(boardElement, container) {
        this.boardElement = boardElement;
        this.container = container;
    }

    clear() {
        this.boardElement.innerHTML = '';
    }

    render(board, activePiece) {
        this.clear();

        // 1. Render Board (Locked pieces)
        for (let y = 0; y < board.height; y++) {
            for (let x = 0; x < board.width; x++) {
                if (board.grid[y][x]) {
                    this.createCube(x, y, board.grid[y][x]);
                }
            }
        }

        // 2. Render Active Piece
        if (activePiece) {
            for (const [px, py] of activePiece.shape) {
                this.createCube(activePiece.x + px, activePiece.y + py, activePiece.color);
            }
        }
    }

    createCube(x, y, color) {
        const cube = document.createElement('div');
        cube.className = 'cube';
        // Scale and position cube in the board area
        const size = 40; // Matches CSS .cube width/height
        cube.style.width = `${size}px`;
        cube.style.height = `${size}px`;
        // Position using translate3d for better performance and 3D effect
        // We use x, y as grid coordinates. In CSS, we'll need to map them.
        // For simplicity in this demo, let's just use transform-origin and translate
        cube.style.transform = `translate3d(${x * size}px, ${y * size}px, 0)`;
        // We'll add a bit of depth to the cube in reality, but for now, let's just use 2D-like blocks with 3D positioning.
        
        const faces = ['front', 'back', 'left', 'right', 'top', 'bottom'];
        faces.forEach(faceName => {
            const face = document.createElement('div');
            face.className = `face ${faceName}`;
            face.style.backgroundColor = color;
            cube.appendChild(face);
        });

        this.boardElement.appendChild(cube);
    }
}

window.Renderer = Renderer;
