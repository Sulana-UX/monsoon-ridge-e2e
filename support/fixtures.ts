import { test as base, expect, type Page } from '@playwright/test'
import { LoginPage } from '../pages/LoginPage'
import { RoomPage } from '../pages/RoomPage'
import { BookingPage } from '../pages/BookingPage'
import { MyBookingsPage } from '../pages/MyBookingsPage'
import { AdminPage } from '../pages/AdminPage'
import { users, API_URL } from './data'

type Fixtures = {
  loginPage: LoginPage
  roomPage: RoomPage
  bookingPage: BookingPage
  myBookings: MyBookingsPage
  admin: AdminPage
  /** Signs in through the real login form. */
  signInAs: (who: keyof typeof users) => Promise<void>
  /** Each test is its own visitor (see BUG-001 in docs/bugs). */
  visitor: string
}

let visitors = 0

export const test = base.extend<Fixtures>({
  // The API allows 60 requests a minute per visitor IP. Every test runs from the same computer, so a
  // whole suite run would hit that limit. Each test gets its own address, like a real separate guest.
  visitor: [
    async ({ page }, use) => {
      const ip = `10.0.${Math.floor(++visitors / 250)}.${(visitors % 250) + 1}`
      await page.route(`${API_URL}/**`, (route) =>
        route.continue({ headers: { ...route.request().headers(), 'x-forwarded-for': ip } }),
      )
      await use(ip)
    },
    { auto: true },
  ],
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  roomPage: async ({ page }, use) => use(new RoomPage(page)),
  bookingPage: async ({ page }, use) => use(new BookingPage(page)),
  myBookings: async ({ page }, use) => use(new MyBookingsPage(page)),
  admin: async ({ page }, use) => use(new AdminPage(page)),
  signInAs: async ({ page }, use) => {
    await use(async (who) => {
      const login = new LoginPage(page)
      await login.goto()
      await login.signIn(users[who].email, users[who].password)
      await expectSignedIn(page, who)
    })
  },
})

async function expectSignedIn(page: Page, who: keyof typeof users) {
  if (who === 'manager') await expect(page).toHaveURL(/\/admin$/)
  else await expect(page).not.toHaveURL(/\/login/)
}

export { expect }
