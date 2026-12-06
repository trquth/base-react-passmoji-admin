import { defineConfig } from '@playwright/test';

// Mock suite: the UI on the in-memory mock (no API needed).
export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  fullyParallel: false,
  workers: 1,
  use: { baseURL: 'http://localhost:5173', channel: 'chrome', viewport: { width: 1360, height: 900 } },
  webServer: { command: 'VITE_USE_MOCK=1 npm run dev -- --port 5173 --strictPort', url: 'http://localhost:5173', reuseExistingServer: false },
});
