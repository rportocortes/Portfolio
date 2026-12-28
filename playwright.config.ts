import { defineConfig, devices } from '@playwright/test'

const ci = Boolean(process.env.CI)

// No CI roda nos três motores. Na máquina local usa o Chrome já instalado.
export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: ci,
  retries: ci ? 1 : 0,
  reporter: ci ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://localhost:4173', trace: 'on-first-retry' },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: false,
  },
  projects: ci
    ? [
        { name: 'chromium', use: devices['Desktop Chrome'] },
        { name: 'firefox', use: devices['Desktop Firefox'] },
        { name: 'webkit', use: devices['Desktop Safari'] },
        { name: 'celular', use: devices['iPhone 15'] },
      ]
    : [
        { name: 'chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
        { name: 'celular', use: { ...devices['Pixel 7'], channel: 'chrome' } },
      ],
})
