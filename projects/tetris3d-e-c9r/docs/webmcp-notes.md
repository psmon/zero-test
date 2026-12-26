# WebMCP Notes

## Overview
WebMCP is a proposed standard for exposing tools from a web page to an AI agent via the browser. It uses `navigator.modelContext` or similar APIs to register tools that can be called by an agent.

## Implementation Strategy
- **Registration**: Tools will be registered in the browser context. 
- **Tool Definition**: Each tool has a name, description, and an `inputSchema` (JSON Schema).
- **Execution**: When a tool is called, the browser executes the corresponding JavaScript function.

## Selected Approach
For this project, we will implement a custom `WebMCP` object in `src/webmcp.js`. 
It will:
1. Define the tools (e.h., `get_state`, `move_left`, etc.).
2. Register them with the browser's global scope (`window.__tetrisMCP`).
3. Map tool calls to game logic functions.

## Tool List (Initial)
- `get_state`: Returns the current game state (board, score, etc.).
- `move_left`, `move_right`: Moves the current piece left/right.
- `rotate_cw`, `rotate_ccw`: Rotates the current piece.
- `soft_drop`, `hard_drop`: Drops the piece.
- `hold`: Uses the hold feature.
- `start`, `pause`, `reset`: Controls game flow.
- `wait_idle`: A utility tool to wait for the piece to lock before proceeding (for deterministic testing).
