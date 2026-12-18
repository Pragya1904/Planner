import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  // All projects share one emulator, so run one test at a time.
  workers: 1,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://localhost:5173/Planner/', trace: 'retain-on-failure' },
  webServer: {
    command: 'npm run dev -- --port 5173 --strictPort',
    url: 'http://localhost:5173/Planner/',
    env: { VITE_USE_EMULATORS: 'true', VITE_CALENDAR_RELAY_URL: 'https://relay.test/' },
  },
  projects: [
    { name: 'laptop', use: devices['Desktop Chrome'] },
    { name: 'ipad', use: devices['iPad (gen 7)'] },
    { name: 'phone', use: devices['Pixel 7'] },
  ],
});
