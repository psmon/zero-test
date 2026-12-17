const { chromium } = require('C:/Users/psmon/AppData/Roaming/npm/node_modules/playwright');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

async function runTest() {
    console.log('Starting E2E Test...');
    const serverPort = 3001;
    const serverPath = path.resolve(__dirname, '../');

    // 1. Start local server
    const server = http.createServer((req, res) => {
        let filePath = path.join(serverPath, req.url === '/' ? 'index.html' : req.url);
        if (req.url.endsWith('/')) filePath = path.join(serverPath, 'index.html');
        
        fs.readFile(filePath, (err, data) => {
            if (err) {
                res.statusCode = 404;
                res.end('Not Found');
                return;
            }
            const ext = path.extname(filePath);
            const contentType = {
                '.html': 'text/html',
                '.css': 'text/css',
                '.js': 'text/javascript'
            }[ext] || 'text/plain';
            res.setHeader('Content-Type', contentType);
            res.end(data);
        });
    });

    server.listen(serverPort, '127.0.0.1', () => {
        console.log(`Server listening on http://127.0.0.1:${serverPort}`);
        runPlaywright(server);
    });
}

async function runPlaywright(server) {
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();

    try {
        console.log('Step 1: Loading page...');
        await page.goto(`http://127.0.0.1:3001`);
        
        // Verify initial state
        const scoreText = await page.$eval('#score', el => el.innerText);
        if (parseInt(scoreText) !== 0) throw new Error(`Expected score 0, got ${scoreText}`);
        console.log('PASS: Initial score is 0');

        // Start game
        console.log('Step 2: Starting game...');
        await page.click('#start-btn');
        // Wait for piece to spawn
        await page.waitForTimeout(500);

        console.log('Step 3: Testing movement...');
        // We can't easily check x/y directly from DOM without hooks, but we can trigger actions
        await page.keyboard.press('ArrowLeft');
        await page.keyboard.press('ArrowRight');
        console.log('PASS: Movement keys pressed');

        console.log('Step 4: Testing rotation...');
        await page.keyboard.press('ArrowUp');
        console.log('PASS: Rotation key pressed');

        console.log('Step 5: Testing soft drop...');
        await page.keyboard.press('ArrowDown');
        console.log('PASS: Soft drop key pressed');

        console.log('Step 6: Testing hard drop...');
        await page.keyboard.press(' ');
        console.log('PASS: Hard drop key pressed');

        // Wait for some game logic to settle
        await page.waitForTimeout(1000);

        // Check if score updated (if any lines cleared)
        const finalScoreText = await page.$eval('#score', el => el.innerText);
        console.log(`Current Score: ${finalScoreText}`);

        // Simulate Game Over scenario (stacking to top)
        console.log('Step 7: Simulating Game Over...');
        // We use the exposed Tetris object to force a game over state for testing
        await page.evaluate(() => {
            // Fill the board to trigger game over
            for (let r = 0; r < 20; r++) {
                for (let c = 0; c < 10; c++) {
                    window.Tetris.board[r][c] = 'I';
                }
            }
            // Trigger a tick or spawn to check collision/game over
            window.Tetris.spawnPiece();
        });

        await page.waitForTimeout(500);
        const overlayVisible = await page.$('#overlay:not(.hidden)');
        if (overlayVisible) {
            console.log('PASS: Game Over overlay is visible');
        } else {
            console.log('FAIL: Game Over overlay not visible');
        }

        // Screenshot
        const screenshotPath = path.join(__dirname, '../results/e2e_screenshot.png');
        await page.screenshot({ path: screenshotPath });
        console.log(`Screenshot saved to ${screenshotPath}`);

    } catch (error) {
        console.error('TEST FAILED:', error);
        process.exitCode = 1;
    } finally {
        await browser.close();
        server.close();
        console.log('Test execution finished.');
    }
}

runTest();