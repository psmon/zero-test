const GRID = { W: 10, H: 20, D: 1 };

const COLORS = {
    I: '#00f0f0',
    J: '#0000f0',
    L: '#f0a000',
    O: '#f0f000',
    S: '#00f000',
    T: '#a000f0',
    Z: '#f00000'
};

const PIECES = [
    { id: 'I', shape: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]], color: COLORS.I },
    { id: 'J', shape: [[1, 0, 0], [1, 1, 1], [0, 0, 0]], color: COLORS.J },
    { id: 'L', shape: [[0, 0, 1], [1, 1, 1], [0, 0, 0]], color: COLORS.L },
    { id: 'O', shape: [[1, 1], [1, 1]], color: COLORS.O },
    { id: 'S', shape: [[0, 1, 1], [1, 1, 0], [0, 0, 0]], color: COLORS.S },
    { id: 'T', shape: [[0, 1, 0], [1, 1, 1], [0, 0, 0]], color: COLORS.T },
    { id: 'Z', shape: [[1, 1, 0], [0, 1, 1], [0, 0, 0]], color: COLORS.Z }
];

function getPiece(id) {
    const piece = PIECES.find(p => p.id === id);
    return {
        ...piece,
        matrix: piece.shape.map(row => [...row])
    };
}

export { GRID, COLORS, PIECES, getPiece };
