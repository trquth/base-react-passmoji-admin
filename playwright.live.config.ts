import { defineConfig } from '@playwright/test';

// Live suite: the UI against a running Passmoji API started with SEED_DEMO=true.
// API_URL defaults to http://localhost:3000.
const api = process.env.API_URL ?? 'http://localhost:3000';
export default defineConfig({
  testDir: './e2e-live',
  timeout: 45_000,
  fullyParallel: false,
  workers: 1,
  use: { baseURL: 'http://localhost:5174', channel: 'chrome', viewport: { width: 1360, height: 900 } },
  webServer: { command: `VITE_API_PROXY=${api} npm run dev -- --port 5174 --strictPort`, url: 'http://localhost:5174', reuseExistingServer: false },
});
