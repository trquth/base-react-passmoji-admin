import { defineConfig, devices } from "@playwright/test";

/**
 * Browser tests. `desktop` and `phone` run the production build against a mocked API (see e2e/support/mock-api.ts);
 * `smoke` runs read-only against a real, demo-seeded API when E2E_API_URL, E2E_ADMIN_EMAIL and E2E_ADMIN_PASSCODE are set (`pnpm e2e:smoke`).
 * Screenshot tests (`@screens`) run only with E2E_SCREENS=1, inside the Playwright Linux image (`pnpm e2e:screens`).
 */
const CI = !!process.env.CI;
const SMOKE = !!process.env.E2E_SMOKE;
const SCREENS = !!process.env.E2E_SCREENS;
const PORT = SMOKE ? 4181 : 4180;
const OUT = SMOKE ? "dist-smoke" : "dist-e2e";
const API_URL = SMOKE ? "/api" : "http://api.e2e.test/api";
// The smoke run reaches the real API through `vite preview`'s proxy, so the browser stays same-origin (no CORS_ORIGINS change)
const API_ORIGIN = SMOKE ? new URL(process.env.E2E_API_URL ?? "http://localhost:3000/api").origin : "";

export default defineConfig({
  testDir: "./e2e",
  snapshotPathTemplate: "./e2e/__screenshots__/{projectName}/{arg}{ext}",
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  workers: CI ? 2 : undefined,
  reporter: CI ? [["list"], ["html", { open: "never" }]] : [["list"], ["html", { open: "on-failure" }]],
  timeout: 30_000,
  expect: { timeout: 7_000, toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: "disabled", caret: "hide" } },
  // Screenshots only where fonts render like the baselines
  grepInvert: SCREENS ? undefined : /@screens/,
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    locale: "en-GB",
    timezoneId: "Asia/Ho_Chi_Minh",
  },
  projects: [
    { name: "desktop", testDir: "./e2e/specs", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } },
    { name: "phone", testDir: "./e2e/specs", use: { ...devices["Desktop Chrome"], viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: false, deviceScaleFactor: 2 } },
    { name: "smoke", testDir: "./e2e/smoke", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } },
  ],
  webServer:
    SMOKE && !process.env.E2E_API_URL
      ? undefined
      : {
          command: `pnpm exec vite build --mode e2e --outDir ${OUT} --emptyOutDir && pnpm exec vite preview --outDir ${OUT} --port ${PORT} --strictPort`,
          url: `http://localhost:${PORT}`,
          reuseExistingServer: !CI,
          timeout: 180_000,
          env: { VITE_ENV: "prod", VITE_API_URL: API_URL, VITE_API_PROXY: API_ORIGIN },
        },
});
