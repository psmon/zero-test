const { chromium } = require('playwright');

(async () => {
  console.log('Starting E2E test runner...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    console.log('Navigating to game...');
    await page.goto('http://localhost:8080/');
    await page.waitForSelector('#gameCanvas');
    console.log('Page loaded successfully.');

    const scoreElement = page.locator('#score');
    await scoreElement.waitFor();
    console.log('Score element found.');

    console.log('Testing keyboard input...');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowRight');
    console.log('Keyboard input sent.');

    const gameover = page.locator('#gameover');
    // In the current HTML, #gameover is present but might be hidden via CSS/attribute
    const isVisible = await gameover.isVisible();
    console.log(`Is gameover visible? ${isVisible}`);

    console.log('Test completed successfully.');
  } catch (error) {
    console.error('Test failed:', error);
    process.exit(1);
  } finally {
    await browser.close();
  }
})();
