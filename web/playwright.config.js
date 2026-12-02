import { defineConfig, devices } from '@playwright/test'

const port = Number(process.env.PLAYWRIGHT_PORT ?? 4178)
const baseURL = `http://127.0.0.1:${port}`
const channel = process.env.PLAYWRIGHT_CHANNEL

export default defineConfig({
  testDir: './test/e2e',
  timeout: 45000,
  expect: { timeout: 8000 },
  workers: 2,
  use: { baseURL, channel, screenshot: 'only-on-failure', trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `npm run preview -- --host 127.0.0.1 --port ${port} --strictPort`,
    url: baseURL,
  },
})
