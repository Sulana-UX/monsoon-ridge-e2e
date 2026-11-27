import { type Page, type Locator, expect } from '@playwright/test'

/** A room's page (/rooms/:id) with the booking box on the right. */
export class RoomPage {
  readonly heading: Locator
  readonly checkIn: Locator
  readonly checkOut: Locator
  readonly guests: Locator
  readonly reserve: Locator
  readonly available: Locator

  constructor(private readonly page: Page) {
    const widget = page.locator('.booking-widget')
    this.heading = page.getByRole('heading', { level: 1 })
    this.checkIn = widget.getByLabel('Check-in')
    this.checkOut = widget.getByLabel('Check-out')
    this.guests = widget.getByLabel('Guests')
    this.reserve = widget.getByRole('button', { name: 'Reserve Now' })
    this.available = widget.locator('.avail-line--ok')
  }

  async goto(roomId: string) {
    await this.page.goto(`/rooms/${roomId}`)
    await expect(this.heading).toBeVisible()
  }

  /** Check-in first: the site moves check-out along when check-in changes. */
  async chooseStay(checkIn: string, checkOut: string, guests = 2) {
    await this.checkIn.fill(checkIn)
    await this.checkOut.fill(checkOut)
    await this.guests.selectOption(String(guests))
    await expect(this.available).toBeVisible()
  }
}
