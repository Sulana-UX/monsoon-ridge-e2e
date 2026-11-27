import { test, expect } from '../support/fixtures'
import { hotelDay } from '../support/data'

// Nimali's upcoming River View Suite stay from the demo data: 4 nights starting in 3 days
const UPCOMING = 'MRR-Q6XF5TMA'

test.describe('Guest changes a booking', () => {
  test.beforeEach(async ({ signInAs, myBookings }) => {
    await signInAs('guest')
    await myBookings.goto()
  })

  test('shows the new price before saving, then saves the new dates', async ({ myBookings }) => {
    const panel = await myBookings.openChange(UPCOMING)
    const newOut = hotelDay(8) // one night longer

    await panel.getByLabel('Check-out').fill(newOut)

    await expect(panel.locator('.cs-compare')).toBeVisible()
    await expect(panel.locator('.cs-new')).toContainText('5 nights')
    await expect(panel.locator('.cs-diff')).toContainText('more')

    await panel.getByRole('button', { name: 'Confirm change' }).click()
    await expect(myBookings.notice).toContainText(`Booking ${UPCOMING} updated`)
    await expect(myBookings.booking(UPCOMING)).toContainText('5 nights')
  })

  test('"Keep as it is" closes the panel without changes', async ({ myBookings }) => {
    const panel = await myBookings.openChange(UPCOMING)
    await panel.getByRole('button', { name: 'Keep as it is' }).click()
    await expect(panel).toBeHidden()
    await expect(myBookings.notice).toHaveCount(0)
  })
})
