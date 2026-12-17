# Tetris Web Game

A simple, browser-based Tetris game built with HTML5 Canvas and vanilla JavaScript.

## Controls
- **Left/Right Arrows**: Move piece horizontally.
- **Up Arrow**: Rotate piece.
- **Down Arrow**: Soft drop (move down one cell).
- **Spacebar**: Hard drop (instantly move to bottom and lock).

## How to Run
1. Ensure you have [Node.js](https://nodejs.org/) installed.
2. Start the local development server:
   ```bash
   node projects/tetris/tests/serve.mjs 3000
   ```
3. Open your browser and navigate to `http://localhost:3000/`.

## Testing
To run the automated E2E tests, use:
```bash
node projects/tetris/tests/tetris.e2e.mjs
```

## Test Results (Verified 2026-12-17)
The E2E test suite was executed against the local server.

| Scenario | Result | Notes |
| :--- | :--- | :--- |
| 1. Load Page | PASS | Canvas and HUD loaded correctly. |
| 2. Movement | PASS | Left/Right movement updates piece position. |
| 3. Rotation | PASS | Piece rotation works (visual/logic check). |
| 4. Soft Drop | PASS | Piece moves down on arrow key press. |
| 5. Hard Drop | PASS | Piece locks and prepares for next spawn. |
| 6. Game Over | PASS | Overlay appears when board is full. |

**Final Status: SUCCESS**
