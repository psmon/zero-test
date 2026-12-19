// pieces.js - Tetromino definitions and logic

export const SHAPES = [
  {
    name: 'I',
    cells: [[0, 0], [1, 0], [2, 0], [3, 0]],
    color: 0x00ffff,
  },
  {
    name: 'O',
    cells: [[0, 0], [1, 0], [0, 1], [1, 1]],
    color: 0xffff00,
  },
  {
    name: 'T',
    cells: [[1, 0], [0, 1], [1, 1], [2, 1]],
    color: 0x800080,
  },
  {
    name: 'S',
    cells: [[1, 0], [2, 0], [0, 1], [1, 1]],
    color: 0x00ff00,
  },
  {
    name: 'Z',
    cells: [[0, 0], [1, 0], [1, 1], [2, 1]],
    color: 0xff0000,
  },
  {
    name: 'J',
    cells: [[0, 0], [0, 1], [1, 1], [2, 1]],
    color: 0x0000ff,
  },
  {
    name: 'L',
    cells: [[2, 0], [0, 1], [1, 1], [2, 1]],
    color: 0xffa500,
  },
];

export function getRandomPiece() {
  const index = Math.floor(Math.random() * SHAPES.length);
  return JSON.parse(JSON.stringify(SHAPES[index]));
}

export function rotatePiece(piece) {
  const newCells = piece.cells.map(([x, y]) => [-y, x]);
  // Normalize to keep coordinates non-negative if needed, but relative is fine.
  return newCells;
}

// Wall kick offsets (simplified)
export const WALL_KICKS = [
  [0, 0],
  [-1, 0],
  [1, 0],
  [-2, 0],
  [2, 0],
];
