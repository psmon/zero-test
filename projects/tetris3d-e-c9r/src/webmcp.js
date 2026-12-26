/**
 * WebMCP implementation for Tetris 3D.
 * Adopts the proposed `document.modelContext` standard (as of mid-2026).
 * 
 * API: 
 * - `document.modelContext.registerTool(name, description, inputSchema, callback)`
 * 
 * This implementation provides:
 * - `get_state`: returns current game state.
 * - `move_left`, `move_right`, `rotate_cw`, `soft_drop`, `hard_drop`: control inputs.
 * - `wait_idle`: waits for the current piece to settle.
 */

export function setupWebMCP(game) {
  // Use the modern entry point as per documentation.
  const modelContext = window.document.modelContext || window.navigator.modelContext;

  if (!modelContext) {
    console.warn("WebMCP: document.modelContext not found. Falling back to window.__tetrisMCP.");
    window.__tetrisMCP = {
      call: async (name, args) => {
        const result = await executeTool(name, args);
        return { success: true, data: result };
      }
    };
  } else {
    // Register tools to the standard API
    modelContext.registerTool('get_state', 'Get current game state (score, lines, gameOver, etc.)', {}, async () => {
      return executeTool('get_state', {});
    });

    modelContext.registerTool('move_left', 'Move piece left', {}, async () => {
      return executeTool('move_left', {});
    });

    modelContext.registerTool('move_right', 'Move piece right', {}, async () => {
      return executeTool('move_right', {});
    });

    modelContext.registerTool('rotate_cw', 'Rotate piece clockwise', {}, async () => {
      return executeTool('rotate_cw', {});
    });

    modelContext.registerTool('soft_drop', 'Soft drop piece', {}, async () => {
      return executeTool('soft_drop', {});
    });

    modelContext.registerTool('hard_drop', 'Hard drop piece', {}, async () => {
      return executeTool('hard_drop', {});
    });

    modelContext.registerTool('wait_idle', 'Wait for the piece to settle/fall', {}, async () => {
      return executeTool('wait_idle', {});
    });

    // For compatibility with our test runner and older browsers
    window.__tetrisMCP = modelContext;
  }

  async function executeTool(name, args) {
    switch (name) {
      case 'get_state':
        return game.getState(); // Assuming game has getState()
      case 'move_left':
        game.moveLeft(); // Assuming game has moveLeft()
        return { success: true };
      case 'move_right':
        game.moveRight(); // Assuming game has moveRight()
        return { success: true };
      case 'rotate_cw':
        game.rotate(); // Assuming game has rotate()
        return { success: true };
      case 'soft_drop':
        game.softDrop(); // Assuming game has softDrop()
        return { success: true };
      case 'hard_drop':
        game.hardDrop(); // Assuming game has hardDrop()
        return { success: true };
      case 'wait_idle':
        // This is a logic-level wait. In the browser, we might need to wait for 
        // an animation frame or a specific state change.
        return new Promise(resolve => {
          const check = setInterval(() => {
            if (game.isPieceSettled()) { // Assuming game has isPieceSettled()
              clearInterval(check);
              resolve({ success: true });
            }
          }, 100);
        });
      default:
        return { error: 'Unknown tool' };
    }
  }
}