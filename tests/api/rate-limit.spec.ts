import { test, expect } from '@playwright/test'
import { API_URL } from '../../support/data'

/**
 * API-level checks for the request limit on /api (60 requests a minute per IP).
 * Uses its own visitor address so it never slows down the UI tests.
 */
test.describe('API request limit', () => {
  const headers = { 'x-forwarded-for': '10.9.9.9' }

  test('request 61 in a minute is refused with the API\'s normal JSON error', async ({ request }) => {
    // Known bug: the 429 body is plain text, so the website can only say "Something went wrong".
    test.fail(true, 'BUG-001: the rate-limit reply is not JSON (docs/bugs/BUG-001.md)')

    // a cheap endpoint: no sign-in token, so the API answers 401 straight away
    for (let i = 0; i < 60; i++) {
      const res = await request.post(`${API_URL}/api/bookings/TEST/cancel`, { headers })
      expect(res.status()).toBe(401)
    }

    const limited = await request.post(`${API_URL}/api/bookings/TEST/cancel`, { headers })
    expect(limited.status()).toBe(429)
    expect(limited.headers()['content-type']).toContain('application/json')
    const body = await limited.json()
    expect(body.error.code).toBe('resource-exhausted')
    expect(body.error.message).toMatch(/too many/i)
  })

  test('every error has the same JSON shape (401 without sign-in)', async ({ request }) => {
    const res = await request.post(`${API_URL}/api/bookings/TEST/cancel`, { headers: { 'x-forwarded-for': '10.9.9.10' } })
    expect(res.status()).toBe(401)
    const body = await res.json()
    expect(body).toEqual({ error: { code: expect.any(String), message: expect.any(String) } })
  })
})
