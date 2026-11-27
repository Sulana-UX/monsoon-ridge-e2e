import { test as setup, expect } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { APP_DIR } from '../playwright.config'

const PROJECT = 'monsoon-ridge'

setup('reset the emulators and load the demo data', async ({ request }) => {
  setup.setTimeout(120_000)

  // wipe everything a previous run left behind
  const db = await request.delete(`http://127.0.0.1:8080/emulator/v1/projects/${PROJECT}/databases/(default)/documents`)
  expect(db.ok()).toBeTruthy()
  const accounts = await request.delete(`http://127.0.0.1:9099/emulator/v1/projects/${PROJECT}/accounts`)
  expect(accounts.ok()).toBeTruthy()

  // the app's own seed script: rooms, prices, 18 bookings, staff and two sign-in accounts
  execFileSync(process.execPath, ['scripts/seed-demo.js'], {
    cwd: path.join(APP_DIR, 'backend', 'server'),
    env: { ...process.env, FIRESTORE_EMULATOR_HOST: '127.0.0.1:8080', FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9099' },
    stdio: 'inherit',
  })
})
