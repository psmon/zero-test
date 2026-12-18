const { test, expect } = require('@playwright/test');

test.describe('3D Tetris E2E Tests', () => {
    test.beforeEach(async ({ page }) => {
        // Navigate to the game
        await page.goto('http://127.0.0.1:8080');
        // Wait for the game to load and score element to be visible
        await expect(page.locator('#score')).toBeVisible();
        // Focus the page to ensure keyboard events are captured
        await page.click('body');
    });

    test('should move piece left and right', async ({ page }) => {
        const initialState = await page.evaluate(() => window.__tetris.getState().activePiece.x);
        
        await page.keyboard.press('ArrowRight');
        const rightX = await page.evaluate(() => window.__tetris.getState().activePiece.x);
        expect(rightX).toBeGreaterThan(initialState);

        await page.keyboard.press('ArrowLeft');
        const leftX = await page.evaluate(() => window.__tetris.getState().activePiece.x);
        expect(leftX).toBeLessThan(rightX);
    });

    test('should rotate piece', async ({ page }) => {
        const initialShape = await page.evaluate(() => JSON.stringify(window.__tetris.getState().activePiece.shape));
        await page.keyboard.press('ArrowUp');
        const rotatedShape = await page.evaluate(() => JSON.stringify(window.__tetris.getState().activePiece.shape));
        expect(rotatedShape).not.toBe(initialShape);
    });

    test('should hard drop and clear lines', async ({ page }) => {
        // 1. Fill a row using debug method via window
        await page.evaluate(() => {
            window.__tetris.debug.fillRow(19);
        });

        // 2. Trigger a hard drop to lock the filled row (if it's not already locked)
        await page.keyboard.press(' '); 

        // 3. Check if score increased
        const scoreText = await page.locator('#score').innerText();
        expect(parseInt(scoreText)).toBeGreaterThan(0);
    });

    test('should show game over when top out', async ({ page }) => {
        // Simulate game over
        await page.evaluate(() => {
            window.__tetris.debug.topOut();
        });

        // Check if game over UI is visible
        await expect(page.locator('#game-over')).toBeVisible();
    });

    test('should allow restart', async ({ page }) => {
        // Trigger game over
        await page.evaluate(() => {
            window.__tetris.debug.topOut();
        });
        await expect(page.locator('#game-over')).toBeVisible();

        // Reset via window
        await page.evaluate(() => {
            window.__tetris.reset();
        });

        // Check if game over UI is hidden
        await expect(page.locator('#game-over')).toBeHidden();
    });
});
