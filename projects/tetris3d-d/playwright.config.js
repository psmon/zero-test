const { defineConfig } = require('@playwright/test');

/**
 * See https://playwright.dev/docs/test-configuration for more information.
 */
module.exports = defineConfig({
  testDir: './tests/e2e',
  testMatch: '**/*.spec.js',
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:8080',
  },
});
