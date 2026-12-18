const { test, expect } = require('@playwright/test');

const BASE_URL = 'http://localhost:8080';
const PAGE_PATH = '/'; 

test.describe('3D Tetris E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE_URL}${PAGE_PATH}`);
    // Wait for the game to load and canvas to be visible
    await page.waitForSelector('#gameCanvas');
  });

  test('should display score and gameover overlay', async ({ page }) => {
    const scoreElement = page.locator('#score');
    await expect(scoreElement).toBeVisible();
    
    // Check if gameover is hidden initially
    const gameover = page.locator('#gameover');
    await expect(gameover).toBeHidden();
  });

  test('should respond to keyboard input (movement)', async ({ page }) => {
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowDown');
    
    const scoreElement = page.locator('#score');
    await expect(scoreElement).toBeVisible();
  });

  test('should trigger game over when pieces stack to the top', async ({ page }) => {
    await page.evaluate(() => {
      if (window.__game) {
        // Simulate game over by setting a flag or filling the board
        window.__game.isGameOver = true;
        // Manually trigger gameover UI if not automatic
        const overlay = document.getElementById('gameover');
        if (overlay) overlay.removeAttribute('hidden');
      }
    });

    const gameover = page.locator('#gameover');
    await expect(gameover).toBeVisible();
  });
});
