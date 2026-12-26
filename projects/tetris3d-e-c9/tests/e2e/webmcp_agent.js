const { chromium } = require('playwright');
const { getGamesToPlay } = require('./jev');
const fs = require('fs');
const path = require('path');

async function runAgent() {
  console.log('Starting E2E Agent...');
  const gamesToPlay = await getGamesToPlay();
  console.log(`Jev decided to play ${gamesToPlay} games.`);

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  // Assuming the server is running on port 5173
  await page.goto('http://localhost:5173/');

  const reports = {
    gamesPlayed: 0,
    linesCleared: 0,
    score: 0,
    toolCalls: 0,
    errors: []
  };

  try {
    for (let i = 0; i < gamesToPlay; i++) {
      console.log(`\n--- Starting Game ${i + 1} ---`);
      reports.gamesPlayed++;

      // Wait for game to load and tools to be ready
      await page.waitForFunction(() => window.__tetrisTools !== undefined);
      console.log('WebMCP tools detected.');

      // Simple heuristic: wait a bit for the first piece to spawn
      await page.waitForTimeout(2000);

      let gameOver = false;
      while (!gameOver) {
        // 1. Get state via WebMCP
        const state = await page.evaluate(() => window.__tetrisTools.getState());
        console.log('Current State:', JSON.stringify(state));

        if (state.isGameOver) {
          console.log('Game Over detected via state.');
          gameOver = true;
          break;
        }

        // 2. Decision logic (Heuristic: always try to move or rotate if needed, then drop)
        // In a real scenario, this would call Jev or a more complex AI.
        // For now, we simulate an agent's decision loop.
        
        const actions = ['moveLeft', 'moveRight', 'rotateCW', 'softDrop', 'hardDrop'];
        const randomAction = actions[Math.floor(Math.random() * actions.length)];
        
        console.log(`Executing action: ${randomAction}`);
        await page.evaluate((action) => {
          window.__tetrisTools[action]();
        }, randomAction);
        
        reports.toolCalls++;

        // 3. Check for game over via UI (button visibility)
        const isGameOverUI = await page.evaluate(() => {
          return document.getElementById('game-over').style.display !== 'none';
        });

        if (isGameOverUI) {
          console.log('Game Over detected via UI.');
          gameOver = true;
        }

        // Wait for animation/physics to settle
        await page.waitForTimeout(1000);

        // Check if score increased or lines cleared (we'll collect this at the end)
        // For a real test, we might want to check if lines were cleared during the loop.
      }

      // Collect results for this game
      const finalState = await page.evaluate(() => window.__tetrisTools.getState());
      console.log(`Game ${i + 1} finished. Score: ${finalState.score}`);
      reports.score += finalState.score;
      // Note: linesCleared is not in getState, but we could add it if needed.
    }
  } catch (err) {
    console.error('Error during agent execution:', err);
    reports.errors.push(err.message);
  } finally {
    // Final report collection
    console.log('\n--- E2E Run Complete ---');
    console.log('Final Report:', JSON.stringify(reports, null, 2));

    // Save report
    const reportDir = path.join(__dirname, '../reports');
    if (!fs.existsSync(reportDir)) fs.mkdirSync(reportDir, { recursive: true });
    fs.writeFileSync(path.join(reportDir, 'latest.json'), JSON.stringify(reports, null, 2));

    await browser.close();
  }
}

runAgent().catch(err => {
  console.error('Fatal error in runAgent:', err);
  process.exit(1);
});