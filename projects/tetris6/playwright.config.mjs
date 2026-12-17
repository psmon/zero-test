import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

// Use the absolute path to the global @playwright/test module
const { defineConfig } = require(require.resolve('@playwright/test', { paths: ['C:/Users/psmon/AppData/Roaming/npm/node_modules'] }));

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: 'http://127.0.0.1:5173',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'node server.mjs',
    url: 'http://127.0.0.1:5173',
    reuseExistingServer: !process.env.CI,
  },
});
