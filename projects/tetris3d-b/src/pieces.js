/**
 * pieces.js - Tetromino definitions and logic
 */

const TETROMINOS = [
    {
        name: 'I',
        color: '#00f0f0',
        shape: [
            [0, 0, 0, 0],
            [1, 1, 1, 1],
            [0, 0, 0, 0],
            [0, 0, 0, 0]
        ]
    },
    {
        name: 'O',
        color: '#f0f000',
        shape: [
            [1, 1],
            [1, 1]
        ]
    },
    {
        name: 'T',
        color: '#a000f0',
        shape: [
            [0, 1, 0],
            [1, 1, 1],
            [0, 0, 0]
        ]
    },
    {
        name: 'S',
        color: '#00f000',
        shape: [
            [0, 1, 1],
            [1, 1, 0],
            [0, 0, 0]
        ]
    },
    {
        name: 'Z',
        color: '#f00000',
        shape: [
            [1, 1, 0],
            [0, 1, 1],
            [0, 0, 0]
        ]
    },
    {
        name: 'J',
        color: '#0000f0',
        shape: [
            [1, 0, 0],
            [1, 1, 1],
            [0, 0, 0]
        ]
    },
    {
        name: 'L',
        color: '#f0a000',
        shape: [
            [0, 0, 1],
            [1, 1, 1],
            [0, 0, 0]
        ]
    }
];

function getRandomPiece() {
    const index = Math.floor(Math.random() * TETROMINOS.length);
    const piece = TETROMINOS[index];
    return {
        ...piece,
        position: { x: 0, y: 0, z: 0 },
        rotation: 0,
        currentShape: piece.shape
    };
}

// Helper to rotate shape matrix (2D)
function rotateMatrix(matrix) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    const newMatrix = Array.from({ length: cols }, () => Array(rows).fill(0));
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            newMatrix[c][rows - 1 - r] = matrix[r][c];
        }
    }
    return newMatrix;
}

// For 3D, we might need more complex rotations. 
// But for now, let's keep it simple: 2D rotation in the XY plane.
// In a real 3D game, we'd rotate around X, Y, and Z axes.

// We will handle 3D rotation in game.js or board.js by manipulating the shape.

// Export for use in other scripts (since we are using non-module script tags, 
// they will be globally available if not wrapped in a module. 
// But our index.html uses standard script tags, so they are global.)
window.__tetris_pieces = {
    TETROMINOS,
    getRandomPiece,
    rotateMatrix
};