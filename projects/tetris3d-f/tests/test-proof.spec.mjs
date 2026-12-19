// test-proof.mjs - A minimal script to prove we can use the global @playwright/test via npx.
// This is a test to see if we can resolve the module when running through npx.

import { test, expect } from '@playwright/test';

test('proof of concept: title check', async ({ page }) => {
  await page.goto('https://example.com');
  const title = await page.title();
  console.log('Page title is:', title);
  expect(title).toBe('Example Domain');
});
