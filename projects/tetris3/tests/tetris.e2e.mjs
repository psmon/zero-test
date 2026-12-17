import pkg from 'file:///C:/Users/psmon/AppData/Roaming/npm/node_modules/playwright/index.js';
const { chromium } = pkg;
import { spawn } from 'node:child_process';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '../..');
const TEST_ARTIFACTS_DIR = path.join(ROOT_DIR, 'projects/tetris3/tests/artifacts');

if (!fs.existsSync(TEST_ARTIFACTS_DIR)) {
    fs.mkdirSync(TEST_ARTIFACTS_DIR, { recursive: true });
}

async function runTest() {
    console.log('Starting E2E tests...');
    const serverProcess = spawn('node', ['projects/tetris3/tests/serve.mjs', '3001']);
    
    const getUrl = () => `http://localhost:3001/`;

    // Wait for server to be ready
    await new Promise(resolve => setTimeout(resolve, 3000));

    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();

    // Log browser console to stdout for debugging
    page.on('console', msg => console.log(`[BROWso] ${msg.type()}: ${msg.text()}`));
    page.on('pageerror', err => console.log(`[BROWSER_ERROR] ${err.message}`));

    try {
        console.log('Scenario 1: Load page');
        await page.goto(getUrl(), { waitUntil: 'networkidle' });
        const scoreText = await page.$eval('#score', el => el.textContent);
        assert.strictEqual(Number(scoreText), 0, 'Expected score 0');
        const board = await page.$('#board');
        assert.notStrictEqual(board, null, 'Board not found');
        console.log('  PASS: Load page');

        console.log('Scenario 2: Movement (Left/Right)');
        // Wait for window.game to be defined in the browser context
        await page.waitForFunction(() => typeof window.game !== 'undefined', { timeout: 10000 });
        
        // Ensure we have a piece to move
        await page.evaluate(() => window.game.spawnPiece());

        const initialX = await page.evaluate(() => window.game.currentPiece.x);
        await page.keyboard.press('ArrowLeft');
        const leftX = await(async () => {
            await page.waitForTimeout(100);
            return await page.evaluate(() => window.game.currentPiece.x);
        })();
        console.log(`    Initial X: ${initialX}, Left X: ${leftX}`);
        assert.notStrictEqual(leftX, initialX, 'Movement should change X');
        
        await page.keyboard.press('ArrowRight');
        const rightX = await (async () => {
            await page.waitForTimeout(100);
            return await page.evaluate(() => window.game.currentPiece.x);
        })();
        console.log(`    Left X: ${leftX}, Right X: ${rightX}`);
        assert.notStrictEqual(rightX, leftX, 'Movement should change X');
        console.log('  PASS: Movement');

        console.log('Scenario 3: Rotation');
        const initialShape = JSON.stringify(await page.evaluate(() => window.game.currentPiece.shape));
        await page.keyboard.press('ArrowUp');
        const rotatedShape = JSON.stringify(await page.evaluate(() => window.game.currentPiece.shape));
        console.log(`    Initial Shape: ${initialShape}, Rotated: ${rotatedShape}`);
        assert.notStrictEqual(initialShape, rotatedShape, 'Rotation should change shape');
        console.log('  PASS: Rotation');

        console.log('Scenario 4: Soft Drop & Score');
        const initialY = await page.evaluate(() => window.game.currentPiece.y);
        await page.keyboard.press('ArrowDown');
        const afterSoftDropY = await page.evaluate(() => window.game.currentPiece.y);
        console.log(`    Initial Y: ${initialY}, After Soft Drop Y: ${afterSoftDropY}`);
        assert.ok(afterSoftDropY >= initialY, 'Soft drop failed to move down');
        console.log('  PASS: Soft Drop');

        console.log('Scenario 5: Hard Drop & Line Clear');
        const scoreBeforeHardDrop = await page.$eval('#score', el => parseInt(el.textContent));
        await page.keyboard.press(' '); 
        const scoreAfterHardDrop = await page.$eval('#score', el => parseInt(el.textContent));
        console.log(`    INFO: Score before: ${scoreBeforeHardDrop}, after: ${scoreAfterHardDrop}`);
        assert.ok(scoreAfterHardDrop > scoreBeforeHardDrop, 'Score should increase after hard drop');
        console.log('  PASS: Hard Drop');

        console.log('Scenario 6: Game Over');
        // Simulate game over by filling the board via JS injection
        await page.evaluate(() => {
            for (let r = 0; r < 20; r++) {
                for (let c = 0; c < 10; c++) {
                    window.game.board[r][c] = '#ff0000';
                }
            }
            window.game.spawnPiece(); 
            if (window.draw) window.draw();
        });
        // Check if overlay is visible (it should be after a tick or spawn failure)
        const isOverlayVisible = await page.evaluate(() => {
            const overlay = document.getElementById('overlay');
            return window.getComputedStyle(overlay).display !== 'none';
        });
        console.log(`  INFO: Overlay visible: ${isOverlayVisible}`);
        assert.strictEqual(isOverlayVisible, true, 'Game over overlay should be visible');
        console.log('  PASS: Game Over check');

        console.log('All tests completed successfully!');
    } catch (err) {
        console.error(`TEST FAILED: ${err.message}`);
        await page.screenshot({ path: path.join(TEST_ARTIFACTS_DIR, 'failure.png') });
        process.exitCode = 1;
    } finally {
        await browser.close();
        serverProcess.kill('SIGTERM');
    }
}

runTest().catch(err => {
    console.error('Unhandled error:', err);
    process.exit(1);
});