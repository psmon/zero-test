/* game.js - Pure logic for Tetris */

export const COLS = 10;
export const ROWS = 20;

export const SHAPES = {
    I: [[1, 1, 1, 1]],
    J: [[1, 0, 0], [1, 1, 1]],
    L: [[0, 0, 1], [1, 1, 1]],
    O: [[1, 1], [1, 1]],
    S: [[0, 1, 1], [1, 1, 0]],
    T: [[0, 1, 0], [1, 1, 1]],
    Z: [[1, 1, 0], [0, 1, 1]]
};

export function createGame() {
    return {
        board: Array.from({ length: ROWS }, () => Array(COLS).fill(0)),
        piece: null,
        score: 0,
        lines: 0,
        level: 1,
        status: 'playing', // 'playing', 'over'
        nextPieceType: null
    };
}

export function createPiece(type) {
    const shape = SHAPES[type];
    return {
        type,
        shape,
        x: Math.floor(COLS / 2) - Math.floor(shape[0].length / 2),
        y: 0
    };
}

export function rotate(piece) {
    const newShape = piece.shape[0].map((_, colIndex) =>
        piece.shape.map(row => row[colIndex]).reverse()
    );
    return newShape;
}

export function canMove(game, piece, dx, dy, newShape = piece.shape) {
    for (let r = 0; r < newShape.length; r++) {
        for (let c = 0; c < newShape[r].length; c++) {
            if (newShape[r][c] !== 0) {
                const newX = piece.x + c + dx;
                const newY = piece.y + r + dy;

                if (newX < 0 || newX >= COLS || newY >= ROWS) return false;
                if (newY >= 0 && game.board[newY][newX] !== 0) return false;
            }
        }
    }
    return true;
}

export function clearLines(game) {
    let linesCleared = 0;
    for (let r = ROWS - 1; r >= 0; r--) {
        if (game.board[r].every(cell => cell !== 0)) {
            game.board.splice(r, 1);
            game.board.unshift(Array(COLS).fill(0));
            linesCleared++;
            r++; // Check the same row index again after shift
        }
    }

    if (linesCleared > 0) {
        const linePoints = [0, 100, 300, 500, 800];
        game.lines += linesCleared;
        game.score += linePoints[linesCleared] * game.level;
        game.level = Math.floor(game.lines / 10) + 1;
    }
    return linesCleared;
}

export function spawnPiece(game) {
    const types = Object.keys(SHAPES);
    const type = game.nextPieceType || types[Math.floor(Math.random() * types.length)];
    game.nextPieceType = null;
    const piece = createPiece(type);

    if (!canMove(game, piece, 0, 0)) {
        game.status = 'over';
    }
    return piece;
}
