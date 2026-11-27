/** Demo data loaded by the app's seed script (backend/server/scripts/seed-demo.js). */

export const PASSWORD = 'Demo-pass-2026'

export const users = {
  guest: { email: 'nimali.perera@example.com', name: 'Nimali Perera', password: PASSWORD },
  manager: { email: 'manager@monsoonridge.lk', name: 'Dilini', password: PASSWORD },
}

export const rooms = {
  deluxeGarden: { id: 'deluxe-garden', name: 'Deluxe Garden Room', guests: 2 },
  superiorTwin: { id: 'superior-twin', name: 'Superior Twin Room' },
  standardQueen: { id: 'standard-queen', name: 'Classic Queen Room' },
}

export const ROOM_COUNT = 6
export const API_URL = 'http://localhost:8790'

/** The hotel's date (Sri Lanka), plus `days`, as YYYY-MM-DD. */
export function hotelDay(days = 0): string {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Colombo' }).format(new Date())
  const d = new Date(`${today}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

/** Same format as the site: LKR 18,500 */
export const lkr = (n: number) => 'LKR ' + Math.round(n).toLocaleString('en-US')
