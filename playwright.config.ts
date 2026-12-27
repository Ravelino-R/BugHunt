import { defineConfig } from '@playwright/test'

const PORT = 4174

export default defineConfig({
  testDir: 'uji',
  fullyParallel: true,
  workers: 4,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  webServer: {
    command: `npx vite build --logLevel error && npx vite preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}/BugHunt/`,
    reuseExistingServer: false,
  },
  use: {
    baseURL: `http://localhost:${PORT}/BugHunt/`,
    locale: 'id-ID',
    // Di komputer dipakai Chrome yang sudah terpasang; CI memakai Chromium.
    channel: process.env.CI ? undefined : 'chrome',
    trace: 'retain-on-failure',
  },
})
