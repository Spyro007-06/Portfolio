import { defineConfig, devices } from "@playwright/test";

// The e2e build sets a dummy GoatCounter code so events fire; count.js itself is stubbed in tests/e2e/fixtures.ts.
// Desktop uses the full Chromium channel, which reaches the real GPU headless (the headless shell uses SwiftShader).
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: 4,
  reporter: [["list"]],
  use: { baseURL: "http://localhost:4322" },
  webServer: {
    command: "npx astro build && npx astro preview --port 4322",
    url: "http://localhost:4322",
    env: { PUBLIC_GOATCOUNTER: "e2e" },
    timeout: 180_000,
    reuseExistingServer: false,
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel: "chromium", viewport: { width: 1440, height: 900 } } },
    { name: "pixel7", use: { ...devices["Pixel 7"] } },
  ],
});
