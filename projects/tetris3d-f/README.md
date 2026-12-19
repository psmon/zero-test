# 3D Tetris Project

## Tech Stack & Decisions
- **3D Rendering**: [Three.js](https://threejs.org/) (v0.170.0 via CDN). Chosen for its robust perspective camera, lighting models, and ease of mesh manipulation which are perfect for a 3D-style block game.
- **E2E Testing**: [Playwright](https://playwright.dev/). Chosen for its ability to run real browser instances (non-headless) and provide reliable automation for UI/UX verification.
- **Development**: Vanilla JavaScript with ES Modules.

## How to Run
1. Start the local server:
   ```bash
   cd projects/tetris3d-f
   npx serve -l 8080
   ```
2. Run the E2E tests (in a separate terminal):
   ```bash
   cd projects/tetris3d-f
   npx playwright test tests/tetris.spec.js --headed
   ```

## Test Scenarios Verified
- Page load and canvas presence.
- Initial score and game state.
- Movement (Left/Right) and rotation logic.
- Hard drop and line clearing mechanics.
- Game over condition via board saturation.