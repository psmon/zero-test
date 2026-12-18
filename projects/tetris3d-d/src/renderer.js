export class Renderer {
  constructor(canvas, width, height) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = width;
    this.height = height;
  }

  clear() {
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  draw(board, piece, px, py, pz) {
    this.clear();
    // Draw board grid (simplified 2D view for now)
    this.drawBoard(board);
    // Draw current piece
    this.drawPiece(piece, px, py, pz);
  }

  drawBoard(board) {
    for (let z = 0; z < board.depth; z++) {
      for (let y = 0; y < board.height; y++) {
        for (let x = 0; x < board.width; x++) {
          if (board.grid[z][y][x]) {
            this.drawCube(x, y, z, board.grid[z][y][x], board);
          }
        }
      }
    }
  }

  drawPiece(piece, x, y, z) {
    for (const block of piece.blocks) {
      this.drawCube(x + block.x, y + block.y, z + block.z, piece.color, null);
    }
  }

  drawCube(x, y, z, color, board) {
    const scale = 25;
    // Simple isometric-like projection
    // x_screen = (x - z) * cos(30deg)
    // y_screen = (y + z * sin(30deg))
    
    const isoX = (x - z) * scale * 0.8;
    const isoY = (y + z * 0.5) * scale * 0.8;
    
    const screenX = 100 + isoX;
    const screenY = 400 - isoY;

    this.ctx.fillStyle = color;
    // Draw a simple cube face (top/front)
    this.ctx.beginPath();
    this.ctx.moveTo(screenX, screenY);
    this.ctx.lineTo(screenX + scale * 0.8, screenY - scale * 0.4);
    this.ctx.lineTo(screenX + scale * 0.8 + scale * 0.5, screenY + scale * 0.2);
    this.ctx.lineTo(screenX + scale * 0.5, screenY + scale * 0.6);
    this.ctx.closePath();
    this.ctx.fill();
    this.ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    this.ctx.stroke();
  }
}
