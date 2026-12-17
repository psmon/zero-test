const COLS = 10;
const ROWS = 20;

function render(ctx, state) {
  // Clear canvas
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  const cellWidth = ctx.canvas.width / COLS;
  const cellHeight = ctx.canvas.height / ROWS;

  // Draw board
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const color = state.board[r][c];
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(c * cellWidth, r * cellHeight, cellWidth, cellHeight);
      }
      // Draw grid lines
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 0.5;
      ctx.strokeRect(c * cellWidth, r * cellHeight, cellWidth, cellHeight);
    }
  }

  // Draw current piece
  if (state.currentPiece) {
    const { x, y, shape, color } = state.currentPiece;
    ctx.fillStyle = color;
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c]) {
          ctx.fillRect((x + c) * cellWidth, (y + r) * cellHeight, cellWidth, cellHeight);
        }
      }
    }
  }
}

export { render };
    }
  }
}

export { render };