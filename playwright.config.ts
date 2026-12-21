import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

/**
 * E2E-тесты идут против production-сборки (`next start`), а не dev-сервера:
 * так проверяется то же, что попадёт на Vercel. Сборку делает `npm run test:e2e`.
 */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: "ru-RU",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 900 } },
    },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}/scenarios/invoiced`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
