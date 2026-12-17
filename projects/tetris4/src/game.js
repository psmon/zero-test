const COLS = 10;
const ROWS = 20;

const TETROMINOS = [
  { name: 'I', color: '#00f0f0', shape: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]] },
  { name: 'J', color: '#0000f0', shape: [[1, 0, 0], [1, 1, 1], [0, 0, 0]] },
  { name: 'L', color: '#f0a000', shape: [[0, 0, 1], [1, 1, 1], [0, 0, 0]] },
  { name: 'O', color: '#f0f000', shape: [[1, 1], [1, 1]] },
  { name: 'S', color: '#00f000', shape: [[0, 1, 1], [1, 1, 0], [0, 0, 0]] },
  { name: 'T', color: '#a000f0', shape: [[0, 1, 0], [1, 1, 1], [0, 0, 0]] },
  { name: 'Z', color: '#f00000', shape: [[1, 1, 0], [0, 1, 1], [0, 0, 0]] },
];

class TetrisGame {
  constructor() {
    this.board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    this.score = 0;
    this.linesCleared = 0;
    this.level = 1;
    this.gameOver = false;
    this.paused = false;
    this.currentPiece = null;
    this.nextPiece = this._createPiece();
  }

  _createPiece() {
    const proto = TETROMINOS[Math.floor(Math.random() * TETROMINOS.length)];
    return {
      ...proto,
      x: Math.floor(COLS / 2) - Math.floor(proto.shape[0] / 2),
      y: 0,
      rotation: 0
    };
  }

  _isValidMove(piece, nx, ny, newShape = piece.shape) {
    for (let r = 0; r < newShape.length; r++) {
      for (let c = 0; c < newShape[r].length; c++) {
        if (newShape[r][c]) {
          const targetX = nx + c;
          const targetY = ny + r;
          if (targetX < 0 || targetX >= COLS || targetY >= ROWS) return false;
          if (targetY >= 0 && this.board[targetY][targetX]) return false;
        }
      }
    }
    return true;
  }

  spawnPiece() {
    this.currentPiece = this.nextPiece;
    this.nextPiece = this._createPiece();
    if (!this._isValidMove(this.currentPiece, this.currentPiece.x, this.currentPiece.y)) {
      this.gameOver = true;
    }
  }

  moveLeft() {
    if (this.gameOver || this.paused) return;
    if (this._isValidMove(this.currentPiece, this.currentPiece.x - 1, this.currentPiece.y)) {
      this.currentPiece.x -= 1;
    }
  }

  moveRight() {
    if (this.gameOver || this.paused) return;
    if (this._isValidMove(this.currentPiece, this.currentPiece.x + 1, this.currentPiece.y)) {
      this.currentPiece.x += 1;
    }
  }

  rotate() {
    if (this.gameOver || this.paused) return;
    const newShape = this.currentPiece.shape[0].map((_, colIndex) =>
      this.currentPiece.shape.map(row => row[colIndex]).reverse()
    );
    if (this._isValidMove(this.currentPiece, this.currentPiece.x, this.currentPiece.y, newShape)) {
      this.currentPiece.shape = newShape;
    }
  }

  softDrop() {
    if (this.gameOver || this.paused) return;
    if (this._isValidMove(this.currentPiece, this.currentPiece.x, this.currentPiece.y + 1)) {
      this.currentPiece.y += 1;
      this.score += 1;
    } else {
      this._lockPiece();
    }
  }

  hardDrop() {
    if (this.gameOver || this.paused) return;
    while (this._isValidMove(this.currentPiece, this.currentPiece.x, this.currentPiece.y + 1)) {
      this.currentPiece.y += 1;
    }
    this.score += 10;
    this._lockPiece();
  }

  _lockPiece() {
    const piece = this.currentPiece;
    for (let r = 0; r < piece.shape.length; r++) {
      for (let c = 0; c < piece.shape[r].length; c++) {
        if (piece.shape[r][c]) {
          const targetY = piece.y + r;
          if (targetY >= 0) {
            this.board[targetY][piece.x + c] = piece.color;
          }
        }
      }
    }
    this._clearLines();
    this.spawnPiece();
  }

  _clearLines() {
    let linesToClear = 0;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (this.board[r].every(cell => cell !== 0)) {
        this.board.splice(r, 1);
        this.board.unshift(Array(COLS).fill(0));
        linesToClear++;
        r++; 
      }
    }

    if (linesToClear > 0) {
      const points = [0, 100, 300, 500, 800];
      this.score += points[Math.min(linesToClear, 4)] * this.level;
      this.linesCleared += linesToClear;
      if (this.linesCleared >= this.level * 10) {
        this.level++;
      }
    }
  }

  getState() {
    return {
      board: this.board,
      currentPiece: this.currentPiece,
      nextPiece: this.nextPiece,
      score: this.score,
      linesCleared: this.linesCleared,
      level: this.level,
      gameOver: this.gameOver,
      paused: this.paused
    };
  }

  setBoard(newBoard) {
    this.board = newBoard;
  }

  togglePause() {
    this.paused = !this.paused;
  }
}

export default TetrisGame;