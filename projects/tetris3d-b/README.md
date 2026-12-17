/**
 * README.md - 3D Tetris Project Documentation
 */

# 3D Tetris (B-version)

A pseudo-3D Tetris game built with HTML5 Canvas 2D and custom perspective projection.

## Features
- **3D Perspective**: Uses a custom projection engine to render 2D shapes in a pseudo-3D space.
- **Classic Gameplay**: Includes movement, rotation, soft drop, and hard drop.
- **Score & Lines**: Tracks score and cleared lines.
- **Game Over**: Detects when blocks reach the top.

## How to Run
1. Open `projects/tetris3d-b/index.html` in any modern web browser.
2. Use arrow keys to control the piece:
   - `←` / `→`: Move Left/Right
   - `↑`: Rotate
   - `↓`: Soft Drop
   - `Space`: Hard Drop

## Technical Details
- **Rendering**: The game uses a custom `Renderer3D` class that projects 3D coordinates onto a 2D canvas using basic trigonometry and perspective scaling.
- **Game Logic**: The `Board` class manages a 3D grid (X, Y, Z), while the `Game` class handles the state machine and timing.
- **No Dependencies**: Built using vanilla JavaScript, HTML5, and CSS for maximum compatibility and ease of use.

## E2E Testing
The project includes an `e2e.spec.js` file designed for Playwright-based testing. It uses global hooks (`window.__tetris_game`) to verify game state and behavior.

## Development Notes
- The current version uses a simplified 2D rotation within the 3D space.
- Line clearing is implemented on the current active Z plane.
