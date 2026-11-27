import { type Page, type Locator, expect } from '@playwright/test'

export class MyBookingsPage {
  readonly notice: Locator

  constructor(private readonly page: Page) {
    this.notice = page.locator('.auth-msg[role="status"]')
  }

  async goto() {
    await this.page.goto('/my-bookings')
    await expect(this.page.getByRole('heading', { name: 'My Bookings' })).toBeVisible()
  }

  /** One booking card, found by its reference. */
  booking(ref: string): Locator {
    return this.page.locator('.booking-wrap').filter({ hasText: ref })
  }

  status(ref: string): Locator {
    return this.booking(ref).locator('.status')
  }

  async cancel(ref: string) {
    await this.booking(ref).getByRole('button', { name: 'Cancel booking' }).click()
    const dialog = this.page.getByRole('dialog')
    await expect(dialog).toContainText(ref)
    await dialog.getByRole('button', { name: 'Cancel booking' }).click()
  }

  /** Opens "Change booking" and returns the change panel. */
  async openChange(ref: string): Promise<Locator> {
    await this.booking(ref).getByRole('button', { name: 'Change booking' }).click()
    const panel = this.booking(ref).getByRole('region', { name: 'Change booking' })
    await expect(panel).toBeVisible()
    return panel
  }
}
