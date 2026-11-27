import { test, expect } from '../support/fixtures'

// Arjun Shah arrives today; room H2 is already assigned in the demo data
const ARRIVAL = { ref: 'MRR-M4UC7QJX', guest: 'Arjun' }

test.describe('Front desk', () => {
  test.beforeEach(async ({ signInAs }) => {
    await signInAs('manager')
  })

  test('search finds a booking by guest name', async ({ admin }) => {
    await admin.gotoBookings()
    await admin.search(ARRIVAL.guest)
    await expect(admin.rows()).toHaveCount(1)
    await expect(admin.rows().first()).toContainText(ARRIVAL.ref)
  })

  test('search with no match shows an empty state', async ({ admin, page }) => {
    await admin.gotoBookings()
    await admin.search('zzz-nobody')
    await expect(page.getByRole('heading', { name: 'No bookings here' })).toBeVisible()
  })

  test('check in a guest arriving today', async ({ admin, page }) => {
    await admin.gotoBookings()
    await admin.search(ARRIVAL.guest)
    await admin.openBooking(ARRIVAL.ref)

    await expect(admin.detailsStatus()).toHaveText('Confirmed')
    await page.getByRole('button', { name: /^Check in/ }).first().click()
    await expect(admin.detailsStatus()).toHaveText('Checked in')
  })
})
