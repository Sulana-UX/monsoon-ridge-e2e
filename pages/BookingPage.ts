import { type Page, type Locator, expect } from '@playwright/test'

export type GuestDetails = { firstName: string; lastName: string; email?: string; phone: string; requests?: string }

/** The guest details form (/booking/:id). */
export class BookingPage {
  readonly firstName: Locator
  readonly lastName: Locator
  readonly email: Locator
  readonly phone: Locator
  readonly requests: Locator
  readonly promo: Locator
  readonly promoMessage: Locator
  readonly agree: Locator
  readonly confirm: Locator
  readonly fieldErrors: Locator

  constructor(private readonly page: Page) {
    this.firstName = page.getByLabel('First name')
    this.lastName = page.getByLabel('Last name')
    this.email = page.getByLabel('Email address')
    this.phone = page.getByLabel('Phone number')
    this.requests = page.getByLabel('Special requests')
    this.promo = page.getByPlaceholder('e.g. MONSOON10')
    this.promoMessage = page.locator('#promo-msg')
    this.agree = page.getByLabel("I agree to the hotel's booking terms")
    this.confirm = page.getByRole('button', { name: /Confirm Booking/ })
    this.fieldErrors = page.locator('.booking-form .err')
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/\/booking\//)
    await expect(this.page.getByRole('heading', { name: 'Guest details' })).toBeVisible()
  }

  async fillGuest(g: GuestDetails) {
    await this.firstName.fill(g.firstName)
    await this.lastName.fill(g.lastName)
    if (g.email) await this.email.fill(g.email)
    await this.phone.fill(g.phone)
    if (g.requests) await this.requests.fill(g.requests)
  }

  async applyPromo(code: string) {
    await this.promo.fill(code)
  }

  /** The price on the button: "Confirm Booking · LKR 41,070" */
  async buttonTotal(): Promise<string> {
    await expect(this.confirm).toContainText('LKR')
    const text = (await this.confirm.textContent()) ?? ''
    return text.slice(text.indexOf('LKR')).trim()
  }
}
