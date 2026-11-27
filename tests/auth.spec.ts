import { test, expect } from '../support/fixtures'
import { users } from '../support/data'

test.describe('Sign-in', () => {
  test('wrong password shows a clear error', async ({ loginPage, page }) => {
    // Known bug: the site shows "Something went wrong" instead. Remove this line once it is fixed.
    test.fail(true, 'BUG-002: auth/wrong-password is not in the error messages (docs/bugs/BUG-002.md)')
    await loginPage.goto()
    await loginPage.signIn(users.guest.email, 'not-the-password')
    await expect(loginPage.error).toHaveText('Email or password is incorrect.')
    await expect(page).toHaveURL(/\/login/)
  })

  test('My Bookings needs sign-in, then opens after it', async ({ page, loginPage }) => {
    await page.goto('/my-bookings')
    await expect(page).toHaveURL(/\/login/)
    await loginPage.signIn(users.guest.email, users.guest.password)
    await expect(page).toHaveURL(/\/my-bookings$/)
    await expect(page.getByRole('heading', { name: 'My Bookings' })).toBeVisible()
  })

  test('guests cannot open the staff dashboard', async ({ page, signInAs }) => {
    await signInAs('guest')
    await page.goto('/admin')
    await expect(page).not.toHaveURL(/\/admin/)
  })

  test('staff land on the dashboard after sign-in', async ({ page, signInAs }) => {
    await signInAs('manager')
    await expect(page.getByRole('heading', { level: 1 })).toContainText(users.manager.name)
  })
})
