import { defineConfig, devices } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

/**
 * The tests run the real Monsoon Ridge app on this computer against the Firebase emulators:
 * no real Firebase project, no real emails, and the same demo data every run.
 *
 * APP_DIR is the folder of the app repo (default: ../monsoon-ridge, or ../Diyamankada, next to this repo).
 */
const defaultAppDir = ['monsoon-ridge', 'Diyamankada']
  .map((name) => path.join(__dirname, '..', name))
  .find((dir) => fs.existsSync(path.join(dir, 'firebase.json')))
export const APP_DIR = path.resolve(process.env.APP_DIR || defaultAppDir || path.join(__dirname, '..', 'monsoon-ridge'))

const WEB_PORT = 5180
const API_PORT = 8790
const emulators = { FIRESTORE_EMULATOR_HOST: '127.0.0.1:8080', FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9099' }

export default defineConfig({
  testDir: './tests',
  // the tests share one database, so they run one at a time
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  // no retries: some tests change the data, and a flaky test should be fixed, not hidden
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    timezoneId: 'Asia/Colombo',
  },

  projects: [
    // resets the emulators and loads the demo data before every run
    { name: 'setup', testMatch: /global\.setup\.ts/ },
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, dependencies: ['setup'] },
  ],

  webServer: [
    {
      name: 'Emulators',
      command: 'firebase emulators:start --only auth,firestore --project monsoon-ridge',
      cwd: APP_DIR,
      url: 'http://127.0.0.1:8080',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      name: 'API',
      command: 'node src/index.js',
      cwd: path.join(APP_DIR, 'backend', 'server'),
      url: `http://localhost:${API_PORT}/health`,
      reuseExistingServer: false,
      env: {
        ...emulators,
        PORT: String(API_PORT),
        ALLOWED_ORIGINS: `http://localhost:${WEB_PORT}`,
        // no email key: the API skips every email
        BREVO_API_KEY: '',
        MAIL_FROM: '',
      },
    },
    {
      name: 'Website',
      command: `npx vite --port ${WEB_PORT} --strictPort`,
      cwd: path.join(APP_DIR, 'frontend'),
      url: `http://localhost:${WEB_PORT}`,
      reuseExistingServer: false,
      env: {
        // these win over the app's own .env.local, so the site talks to the emulators
        VITE_FIREBASE_API_KEY: 'demo-key',
        VITE_FIREBASE_PROJECT_ID: 'monsoon-ridge',
        VITE_FIREBASE_AUTH_DOMAIN: 'localhost',
        VITE_API_URL: `http://localhost:${API_PORT}`,
        VITE_USE_EMULATORS: 'true',
      },
    },
  ],
})
