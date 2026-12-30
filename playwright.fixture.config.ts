import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/fixtures",
  testMatch: "**/*.spec.ts",
  outputDir: "./test-results-fixtures",
  fullyParallel: false,
  timeout: 45000,
  expect: { timeout: 10000 },
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:3100",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "fixture-desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "fixture-mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: [
    {
      command: "node tests/fixtures/mock-medusa-server.mjs",
      url: "http://127.0.0.1:4010/health",
      reuseExistingServer: false,
      stdout: "ignore",
      stderr: "pipe",
      timeout: 30000,
    },
    {
      command: "node scripts/serve-fixture-storefront.mjs",
      url: "http://127.0.0.1:3100",
      reuseExistingServer: false,
      stdout: "ignore",
      stderr: "pipe",
      timeout: 60000,
      env: {
        PORT: "3100",
        HOSTNAME: "127.0.0.1",
        APP_ENV: "local",
        STOREFRONT_DEMO_HOME: "true",
        STOREFRONT_DEMO_CATALOG: "true",
        STOREFRONT_ORIGIN: "http://127.0.0.1:3100",
        MEDUSA_BACKEND_URL: "http://127.0.0.1:4010",
        MEDUSA_PUBLISHABLE_KEY: "pk_fixture_isolated_only",
        MEDUSA_REGION_ID: "reg_fix_pe_pen",
      },
    },
  ],
});
