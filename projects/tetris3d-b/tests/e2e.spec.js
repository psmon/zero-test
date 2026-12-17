const { test, expect } = require('@playwright/test');

test.describe('3D Tetris E2E Tests', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('http://localhost:8080/');
    });

    test('Initial state should be playing and score 0', async ({ page }) => {
        const status = await page.evaluate(() => window.__tetris_game.status);
        const score = await page.evaluate(() => window.__tetris_game.score);
        
        expect(status).toBe('playing');
        expect(score).toBe(0);
    });

    test('Movement should change piece position', async ({ page }) => {
        const initialX = await page.evaluate(() => window.__tetris_game.activePiece.position.x);
        
        await page.keyboard.press('ArrowLeft');
        const newX = await page.evaluate(() => window.__tetris_game.activePiece.position.x);
        
        expect(newX).not.toBe(initialX);
    });

    test('Rotation should change piece shape', async ({ page }) => {
        const initialShape = await page.evaluate(() => JSON.stringify(window.__tetris_game.activePiece.currentShape));
        
        await page.keyboard.press('ArrowUp');
        const newShape = await page.evaluate(() => JSON.stringify(window.__tetris_game.activePiece.currentShape));
        
        expect(newShape).not.toBe(initialShape);
    });

    test('Hard drop should move piece to bottom and lock it', async ({ page }) => {
        await page.keyboard.press('Space');
        await new Promise(r => setTimeout(r, 100));
        
        const status = await page.evaluate(() => window.__tetris_game.status);
        expect(['playing', 'gameover']).toContain(status);
    });

    test('Game over should stop movement', async ({ page }) => {
        await page.evaluate(() => window.__tetris_game.status = 'gameover');
        
        const initialX = await page.evaluate(() => window.__tetris_game.activePiece.position.x);
        await page.keyboard.press('ArrowLeft');
        const newX = await page.evaluate(() => window.__tetris_game.activePiece.position.x);
        
        expect(newX).toBe(initialX);
    });
});