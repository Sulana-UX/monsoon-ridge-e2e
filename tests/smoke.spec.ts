import { test, expect } from '../support/fixtures'
import { ROOM_COUNT, rooms, lkr } from '../support/data'

test.describe('Public pages', () => {
  test('home page loads with the search bar', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/Monsoon Ridge/)
    await expect(page.getByRole('button', { name: 'Check Availability' })).toBeVisible()
  })

  test('rooms page lists every room', async ({ page }) => {
    await page.goto('/rooms')
    await expect(page.locator('.room-card')).toHaveCount(ROOM_COUNT)
  })

  test('room page shows the nightly price', async ({ roomPage, page }) => {
    await roomPage.goto(rooms.deluxeGarden.id)
    await expect(roomPage.heading).toHaveText(rooms.deluxeGarden.name)
    await expect(page.locator('.bw-head')).toContainText(`${lkr(18500)} / night`)
  })

  test('unknown page shows "not found"', async ({ page }) => {
    await page.goto('/this-page-does-not-exist')
    await expect(page.getByText(/not found/i).first()).toBeVisible()
  })
})
