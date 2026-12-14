import { defineConfig } from "@playwright/test";

const port = 4175;
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./e2e",
  use: {
    baseURL,
    viewport: { width: 1280, height: 900 },
    channel: process.env.PLAYWRIGHT_CHROME === "1" ? "chrome" : undefined,
  },
  webServer: {
    command: `npm run preview -- --host 127.0.0.1 --port ${port} --strictPort`,
    url: baseURL,
  },
});
