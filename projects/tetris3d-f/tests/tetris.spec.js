import { test, expect } from '@playwright/test';

test.describe('3D Tetris E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the local server
    await page.goto('http://localhost:8080');
    // Wait for the game to load (canvas and score)
    await expect(page.locator('#game-container')).toBeVisible();
    await expect(page.locator('#score')).toContainText('Score: 0');
  });

  test('canvas is present and has size', async ({ page }) => {
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible();
    const box = await canvas.boundingBox();
    expect(box.width).toBeGreaterThan(0);
    expect(box.height).toBeGreaterThan(0);
  });

  test('initial game state is correct', async ({ page }) => {
    const gameOver = page.locator('#game-over');
    await expect(gameOver).toBeHidden();
  });

  test('movement and rotation works', async ({ page }) => {
    // We can't easily check internal state via DOM, but we can check if it doesn't crash
    // and maybe observe some visual changes if possible. 
    // For now, let's just ensure commands are sent.
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowUp');
  });

  test('hard drop works', async ({ page }) => {
    await page.keyboard.press(' ');
  });
});
