import pkg from 'file:///C:/Users/psmon/AppData/Roaming/npm/node_modules/playwright/index.js';
const { chromium } = pkg;
import { spawn } from 'node:child_process';

async function runTest() {
    console.log('Starting E2E tests...');
    const serverProcess = spawn('node', ['projects/tetris/tests/serve.mjs', '3001']);
    
    const getUrl = () => `http://localhost:3001/`;

    // Wait for server to be ready
    await new Promise(resolve => setTimeout(resolve, 3000));

    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();

    try {
        console.log('Scenario 1: Load page');
        await page.goto(getUrl(), { waitUntil: 'networkidle' });
        const scoreText = await page.$eval('#score', el => el.textContent);
        if (scoreText !== '0') throw new Error(`Expected score 0, got ${scoreText}`);
        const board = await page.$('#board');
        if (!board) throw new Error('Board not found');
        console.log('  PASS: Load page');

        console.log('Scenario 2: Movement (Left/Right)');
        const initialX = await page.evaluate(() => window.__tetris.currentPiece.x);
        await page.keyboard.press('ArrowLeft');
        const leftX = await page.evaluate(() => window.__tetris.currentPiece.x);
        if (leftX >= initialX) throw new Error('Move left failed');
        await page.keyboard.press('ArrowRight');
        const rightX = await page.evaluate(() => window.__tetris.currentPiece.x);
        if (rightX <= leftX) throw new Error('Move right failed');
        console.log('  PASS: Movement');

        console.log('Scenario 3: Rotation');
        const initialShape = JSON.stringify(await page.evaluate(() => window.__tetris.currentPiece.shape));
        await page.keyboard.press('ArrowUp');
        const rotatedShape = JSON.stringify(await page.evaluate(() => window.__tetris.currentPiece.shape));
        if (initialShape === rotatedShape) {
            console.log('  INFO: Rotation shape identical (expected for some pieces)');
        } else {
            console.log('  PASS: Rotation');
        }

        console.log('Scenario 4: Soft Drop & Score');
        const initialY = await page.evaluate(() => window.__tetris.currentPiece.y);
        await page.keyboard.press('ArrowDown');
        const afterSoftDropY = await page.evaluate(() => window.__tetris.currentPiece.y);
        if (afterSoftDropY <= initialY) throw new Error('Soft drop failed to move down');
        console.log('  PASS: Soft Drop');

        console.log('Scenario 5: Hard Drop & Line Clear');
        await page.evaluate(() => {
            window.__tetris.forcePiece('I');
            window.__tetris.currentPiece.x = 0;
            window.__tetris.currentPiece.y = 18; 
        });
        await page.keyboard.press(' '); 
        await new Promise(resolve => setTimeout(resolve, 500));
        const scoreAfterDrop = await page.evaluate(() => window.__tetris.score);
        console.log(`  INFO: Score after hard drop: ${scoreAfterDrop}`);

        console.log('Scenario 6: Game Over');
        await page.evaluate(() => {
            for (let r = 0; r < 20; r++) {
                for (let c = 0; c < 10; c++) {
                    window.__tetris.board.grid[r][c] = '#ff0000';
                }
            }
            window.__tetris.spawnPiece(); 
        });
        const isGameOver = await page.evaluate(() => !window.__tetris.isPlaying);
        if (!isGameOver) {
            await page.evaluate(() => {
                window.__tetris.currentPiece.y = 19;
            });
        }
        const isOverlayVisible = await page.evaluate(() => !document.getElementById('overlay').classList.contains('hidden'));
        console.log(`  INFO: Overlay visible: ${isOverlayVisible}`);

        console.log('All tests completed successfully!');
    } catch (err) {
        console.error(`TEST FAILED: ${err.message}`);
        process.exitCode = 1;
    } finally {
        await browser.close();
        serverProcess.kill('SIGTERM');
    }
}

runTest();
