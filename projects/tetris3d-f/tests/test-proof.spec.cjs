const { test, expect } = require('@playwright/test');

test('proof of concept: title check', async ({ page }) => {
  await page.goto('https://example.com');
  const title = await page.title();
  console.log('Page title is:', title);
  expect(title).toBe('Example Domain');
});
