import { defineConfig, devices } from '@playwright/test'

const PORT = 4173
const baseURL = `http://localhost:${PORT}`

/** The tests run against the production build: run `npm run build` first. */
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    locale: 'fr-FR',
    trace: 'on-first-retry'
  },
  webServer: {
    command: 'node .output/server/index.mjs',
    url: `${baseURL}/connexion`,
    env: { PORT: String(PORT) },
    reuseExistingServer: false
  },
  projects: [
    {
      name: 'chromium',
      testIgnore: 'mobile.spec.ts',
      use: { ...devices['Desktop Chrome'] }
    },
    {
      name: 'mobile',
      testMatch: ['mobile.spec.ts', 'accessibility.spec.ts'],
      use: { ...devices['Pixel 7'] }
    }
  ]
})
