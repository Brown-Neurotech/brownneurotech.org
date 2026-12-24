import { defineConfig } from "@playwright/test";

const PORT = 3210;

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: `http://localhost:${PORT}`, channel: "chrome" },
  webServer: {
    command: `npm start -- -p ${PORT}`,
    port: PORT,
  },
});
