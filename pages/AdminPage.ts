import { type Page, type Locator, expect } from '@playwright/test'

/** Staff dashboard: bookings list and booking details. */
export class AdminPage {
  constructor(private readonly page: Page) {}

  async gotoBookings() {
    await this.page.goto('/admin/bookings')
    await expect(this.page.getByRole('heading', { name: 'Bookings', level: 1 })).toBeVisible()
  }

  async search(text: string) {
    await this.page.getByPlaceholder('Ref, guest name, email, phone…').fill(text)
  }

  rows(): Locator {
    return this.page.locator('.admin-table tbody tr')
  }

  async openBooking(ref: string) {
    await this.page.getByRole('link', { name: ref, exact: true }).click()
    await expect(this.page.getByRole('heading', { name: ref, level: 1 })).toBeVisible()
  }

  /** The status badge next to the booking reference on the details page. */
  detailsStatus(): Locator {
    return this.page.locator('.status').first()
  }
}
