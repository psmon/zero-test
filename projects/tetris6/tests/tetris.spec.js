import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

// Use the absolute path to the global @playwright/test module
const { test, expect } = require(require.resolve('@playwright/test', { paths: ['C:/Users/psmon/AppData/Roaming/npm/node_modules'] }));

test.describe('Tetris E2E Tests', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');
        // Wait for the game to be ready and window.__tetris to be defined
        await page.waitForFunction(() => typeof window.__tetris !== 'undefined');
    });

    test('initial render: canvas is visible and score is 0', async ({ page }) => {
        const board = page.locator('#board');
        await expect(board).toBeVisible();

        const score = await page.locator('#score').innerText();
        expect(score).toBe('0');

        const status = await page.evaluate(() => window.__tetris.getState().status);
        expect(status).toBe('playing');
    });

    test('movement: left and right arrows change active piece position', async ({ page }) => {
        const initialState = await page.evaluate(() => window.__tetris.getState().active);
        const initialX = initialState.x;

        await page.keyboard.press('ArrowLeft');
        let updatedState = await page.evaluate(() => window.__tetris.getState().active);
        expect(updatedState.x).toBeLessThan(initialX);

        await page.keyboard.press('ArrowRight');
        updatedState = await page.evaluate(() => window.__tetris.getState().active);
        expect(updatedState.x).toBeGreaterThan(initialX);
    });

    test('rotation: ArrowUp changes rotation', async ({ page }) => {
        const initialState = await page.evaluate(() => window.__tetris.getState().active);
        const initialRot = initialState.rot;

        await page.keyboard.press('ArrowUp');
        const updatedState = await page.evaluate(() => window.__tetris.getState().active);
        expect(updatedState.rot).not.toBe(initialRot);
    });

    test('soft drop: ArrowDown increases y position', async ({ page }) => {
        const initialY = await page.evaluate(() => window.__tetris.getState().active.y);

        await page.keyboard.press('ArrowDown');
        const updatedY = await page.evaluate(() => window.__tetris.getState().active.y);
        expect(updatedY).toBeGreaterThan(initialY);
    });

    test('hard drop: Space key drops piece to bottom', async ({ page }) => {
        const initialY = await page.evaluate(() => window.__tetris.getState().active.y);

        await page.keyboard.press(' ');
        const updatedState = await page.evaluate(() => window.__tetris.getState().active);
        expect(updatedState.y).toBeLessThan(initialY);
    });

    test('line clearing: filling a row increases score', async ({ page }) => {
        await page.evaluate(() => {
            const rowData = Array(10).fill('I');
            window.__tetris.debug.setRow(19, rowData);
        });

        await page.evaluate(() => window.__tetris.setNext('I'));
        await page.keyboard.press('ArrowRight'); 
        await page.keyboard.press(' '); 

        const score = await page.locator('#score').innerText();
        expect(parseInt(score)).toBeGreaterThan(0);

        const lines = await page.locator('#lines').innerText();
        expect(parseInt(lines)).toBeGreaterThan(0);
    });

    test('game over: status changes to over when blocks reach top', async ({ page }) => {
        await page.evaluate(() => {
            for (let r = 0; r < 19; r++) {
                for (let c = 0; c < 10; c++) {
                    window.__tetris.board[r][c] = 'I';
                }
            }
            window.__tetris.spawnPiece(); 
        });

        const status = await page.evaluate(() => window.__tetris.getState().status);
        expect(status).toBe('over');

        const gameoverOverlay = page.locator('#gameover');
        await expect(gameoverOverlay).not.toBeHidden();
    });
});
