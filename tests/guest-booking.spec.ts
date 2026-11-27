import { test, expect } from '../support/fixtures'
import { rooms, hotelDay, lkr, API_URL } from '../support/data'

const room = rooms.deluxeGarden
// far enough ahead that the demo bookings never clash
const checkIn = hotelDay(40)
const checkOut = hotelDay(42)

test.describe('Guest books a room', () => {
  test.beforeEach(async ({ signInAs }) => {
    await signInAs('guest')
  })

  test('book, see it in My Bookings, then cancel it', async ({ page, roomPage, bookingPage, myBookings, request }) => {
    await test.step('choose dates on the room page', async () => {
      await roomPage.goto(room.id)
      await roomPage.chooseStay(checkIn, checkOut, 2)
      await roomPage.reserve.click()
      await bookingPage.expectLoaded()
    })

    await test.step('the price matches the server quote', async () => {
      const res = await request.get(`${API_URL}/api/quote`, { params: { roomId: room.id, checkIn, checkOut } })
      expect(res.ok()).toBeTruthy()
      const { quote } = await res.json()
      expect(await bookingPage.buttonTotal()).toBe(lkr(quote.total))
    })

    let ref = ''
    await test.step('fill in guest details and confirm', async () => {
      await bookingPage.fillGuest({ firstName: 'Nimali', lastName: 'Perera', phone: '+94 77 123 4567', requests: 'E2E test booking' })
      await bookingPage.agree.check()
      await bookingPage.confirm.click()

      await expect(page).toHaveURL(/\/confirmation\/MRR-/)
      await expect(page.getByRole('heading', { name: 'Booking confirmed!' })).toBeVisible()
      ref = (await page.locator('.ticket .ref').textContent())!.trim()
      expect(ref).toMatch(/^MRR-[A-Z0-9]{8}$/)
      await expect(page.locator('.ticket')).toContainText(room.name)
    })

    await test.step('the booking is in My Bookings', async () => {
      await page.getByRole('link', { name: 'My Bookings' }).last().click()
      await expect(myBookings.booking(ref)).toBeVisible()
      await expect(myBookings.status(ref)).toHaveText('Confirmed')
    })

    await test.step('cancel it', async () => {
      await myBookings.cancel(ref)
      await expect(myBookings.status(ref)).toHaveText('Cancelled')
      await expect(myBookings.booking(ref).getByRole('button', { name: 'Cancel booking' })).toHaveCount(0)
    })
  })

  test('the form will not submit with missing details', async ({ roomPage, bookingPage, page }) => {
    await roomPage.goto(room.id)
    await roomPage.chooseStay(checkIn, checkOut, 2)
    await roomPage.reserve.click()
    await bookingPage.expectLoaded()

    await bookingPage.firstName.fill('')
    await bookingPage.phone.fill('123')
    await bookingPage.confirm.click()

    await expect(bookingPage.fieldErrors.filter({ hasText: 'Required' })).toHaveCount(1)
    await expect(bookingPage.fieldErrors.filter({ hasText: 'Enter a valid phone number' })).toBeVisible()
    await expect(page.locator('.agree.has-error')).toBeVisible()
    await expect(page).toHaveURL(/\/booking\//)
  })

  test('promo codes: a valid one applies, an unknown one is refused', async ({ roomPage, bookingPage }) => {
    await roomPage.goto(room.id)
    await roomPage.chooseStay(checkIn, checkOut, 2)
    await roomPage.reserve.click()
    await bookingPage.expectLoaded()
    const fullPrice = await bookingPage.buttonTotal()

    await bookingPage.applyPromo('MONSOON10')
    await expect(bookingPage.promoMessage).toHaveText('10% off applied')
    await expect(bookingPage.confirm).not.toContainText(fullPrice)

    await bookingPage.applyPromo('NOTACODE')
    await expect(bookingPage.promoMessage).toHaveClass(/err/)
    await expect(bookingPage.promoMessage).not.toBeEmpty()
  })
})
