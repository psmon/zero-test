const { chromium } = require('playwright');
const { callJev } = require('./jev-client.cjs');
const fs = require('fs');
const path = require('path');

/**
 * E2E Play script for Tetris 3D.
 * Uses Playwright to control the browser and Jev to decide moves via WebMCP.
 */

async function runE2e(numGames = 3) {
  const browser = await chromium.launch({ headless: false }); // Ensure it's not headless
  const context = await browser.newContext();
  const page = await context.newPage();

  // URL of the game (adjust if necessary)
  const url = 'http://localhost:8080/'; 

  console.log(`Starting E2E play for ${numGames} games...`);

  for (let i = 1; i <= numGames; i++) {
    console.log(`\n--- Starting Game ${i} ---`);
    await page.goto(url);

    // Wait for WebMCP to be registered (check window.__tetrisMCP)
    try {
      await page.waitForFunction(() => typeof window.__tetrisMCP !== 'undefined' && typeof window.__tetrisMCP.call === 'function', { timeout: 10000 });
      console.log("WebMCP detected.");
    } catch (e) {
      console.error("Failed to detect WebMCP on page load.");
      break;
    }

    let scoreAtStart = 0;
    let linesAtStart = 0;

    // Get initial state
    const initialState = await page.evaluate(async () => {
      return window.__tetrisMCP.call('get_state', {});
    });
    scoreAtStart = initialState.data.score;
    linesAtStart = initialState.data.lines;

    // Play loop
    while (true) {
      // 1. Get current state from browser
      const currentState = await page.evaluate(async () => {
        return window.__tetrisMCP.call('get_state', {});
      });
      console.log(`Current State: Score=${currentState.data.score}, Lines=${currentState.data.lines}`);

      if (currentState.data.gameOver) {
        console.log("Game Over detected.");
        break;
      }

      // 2. Call Jev to decide the next move
      let decision;
      try {
        decision = await callJev(currentState.data);
        console.log(`Jev decision: ${decision.choice} (Confidence: ${decision.confidence})`);
      } catch (e) {
        console.error(`Jev error: ${e.message}. Using fallback.`);
        // Fall-back to hard drop if Jev fails
        decision = { choice: 'hard_drop' };
      }

      // 3. Execute the decision via WebMCP
      if (decision.choice === 'move_left') {
        await page.evaluate(async () => window.__tetrisMCP.call('move_left', {}));
      } else if (decision.choice === 'move_right') {
        await page.evaluate(async () => window.__tetrisMCP.call('move_right', {}));
      } else if (decision.choice === 'rotate_cw') {
        await page.evaluate(async () => window.__tetrisMCP.call('rotate_cw', {}));
      } else if (decision.choice === 'soft_drop') {
        await page.evaluate(async () => window.__tetrisMCP.call('soft_drop', {}));
      } else if (decision.choice === 'hard_drop') {
        await page.evaluate(async () => window.__tetrisMCP.call('hard_drop', {}));
      } else if (decision.choice === 'wait') {
        // Just wait for the piece to fall naturally or do nothing. 
        await new Promise(r => setTimeout(r, 500));
      }

      // 4. Wait for the move to be processed and piece to settle (if needed)
      await page.evaluate(async () => window.__tetrisMCP.call('wait_idle', {}));
      await new Promise(r => setTimeout(r, 500)); // Small delay for animation/processing
    }

    // Capture result
    const finalState = await page.evaluate(async () => {
      return window.__tetrisMCP.call('get_state', {});
    });
    const scoreDiff = finalState.data.score - scoreAtStart;
    const linesDiff = finalState.data.lines - linesAtStart;

    console.log(`Game ${i} Results: Score Change: ${scoreDiff}, Lines Cleared: ${linesDiff}`);

    // Save screenshot
    const screenshotPath = path.join('projects/tetris3d-e/tools/e2e-out', `game-${i}-result.png`);
    await page.screenshot({ path: screenshotPath });
    console.log(`Screenshot saved to ${screenshotPath}`);
  }

  console.log("\n--- E2E Play Completed ---");
  await browser.close();
}

// Ensure output directory exists
const fsSync = require('fs');
if (!fsSync.existsSync('projects/tetris3d-e/tools/e2e-out')) {
  fsSync.mkdirSync('projects/tetris3d-e/tools/e2e-out', { recursive: true });
}

runE2e().catch(err => {
  console.error("E2E Play failed:", err);
});
