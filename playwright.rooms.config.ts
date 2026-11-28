import { defineConfig } from '@playwright/test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Playwright config for the ROOM checks that need a real browser (`npm run
// test:rooms:ui`): the lesson rooms whose obstacle is the interface, not the
// map (tests/rooms/*.ui.ts). Like the other room checks, a developers' check,
// kept out of `npm test`. Same server as the e2e tests (playwright.config.ts),
// on its own port and throwaway database.

const PORT = 4391;
const testDataDir = mkdtempSync(join(tmpdir(), 'tweakable-app-rooms-ui-'));

export default defineConfig({
  testDir: './tests/rooms',
  testMatch: '**/*.ui.ts',
  timeout: 60_000,
  // One at a time: every check sets the saved room of the same throwaway
  // database.
  workers: 1,
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
  },
  webServer: {
    command: 'npm run build && node build',
    port: PORT,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      TWEAKABLE_APP_DIR: testDataDir,
      HOST: '127.0.0.1',
      PORT: String(PORT),
      ORIGIN: `http://127.0.0.1:${PORT}`,
    },
  },
});
