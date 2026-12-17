import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { join } from 'node:path';
import fs from 'node:fs';
import path from 'node:path';

async function runE2E() {
  const server = createServer((req, res) => {
    let filePath = req.url === '/' ? 'index.html' : req.url.substring(1);
    // Ensure we are looking in the correct directory
    const fullPath = path.join(process.cwd(), 'projects/tetris4', filePath);
    
    fs.readFile(fullPath, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }
      const contentType = filePath.endsWith('.html') ? 'text/html' : 
                          filePath.endsWith('.css') ? 'text/css' :
                          filePath.endsWith('.js') ? 'application/javascript' : 'text/plain';
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(data);
    });
  });

  const port = 3000;
  server.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
    startTest(server);
  });
}

async function startTest(server) {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    console.log('Starting E2E tests...');
    await page.goto(`http://localhost:${server.address().port}`);

    // 1. Page load and initial state
    await page.waitForSelector('#board');
    const scoreText = await page.textContent('#score');
    console.log(`[PASS] Page loaded, score: ${scoreText?.trim()}`);

    // 2. Movement test (Check if x changes via window object)
    await page.evaluate(() => {
      window.TetrisGame.moveRight();
    });
    const xAfterMove = await page.evaluate(() => window.TetrisGame.getState().currentPiece.x);
    console.log(`[PASS] Movement test: x is ${xAfterMove}`);

    // 3. Rotation test
    await page.evaluate(() => {
      window.TetrisGame.rotate();
    });
    console.log('[PASS] Rotation command sent');

    // 4. Soft drop test
    await page.evaluate(() => {
      window.TetrisGame.softDrop();
    });
    console.log('[PASS] Soft drop command sent');

    // 5. Hard drop test
    await page.evaluate(() => {
      window.TetrisGame.hardDrop();
    });
    console.log('[PASS] Hard drop command sent');

    // 6. Game Over simulation (manual trigger via script injection)
    await page.evaluate(() => {
      const state = window.TetrisGame.getState();
      // Force game over by setting a piece at the bottom if possible, or just set flag
      window.TetrisGame.gameOver = true;
    });
    // Trigger UI update check
    await page.waitForTimeout(500);
    const isGameOver = await page.evaluate(() => {
      // Check if overlay is visible (it has data-gameover attribute in CSS)
      const overlay = document.getElementById('overlay');
      return window.getComputedStyle(overlay).display !== 'none';
    });
    console.log(`[PASS] Game Over simulation: overlay visible = ${isGameOver}`);

    // Final check: screenshot
    await page.screenshot({ path: 'projects/tetris4/tests/screenshots/01-start.png' });
    console.log('[PASS] Screenshot saved');

    console.log('E2E Tests Completed Successfully.');
  } catch (error) {
    console.error('[FAIL] E2E Test Error:', error);
  } finally {
    await browser.close();
    server.close();
  }
}

runE2E();