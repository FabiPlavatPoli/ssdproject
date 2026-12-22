import { describe, expect, it } from 'vitest'
import QRCode from 'qrcode'
import jsQR from 'jsqr'
import { citiesOf, filterEvents } from '../src/lib/eventFilters'
import { priceOrder } from '../src/lib/pricing'
import { newTicketId } from '../src/lib/ticketFactory'

const now = new Date('2026-06-01T12:00')
const events = [
  { id: 'later', title: 'Jazz în parc', category: 'music', city: 'Iași', startsAt: '2026-07-20T20:00' },
  { id: 'today', title: 'React workshop', category: 'tech', city: 'Timișoara', startsAt: '2026-06-01T18:00' },
  { id: 'week', title: 'Rock night', category: 'music', city: 'timisoara', startsAt: '2026-06-05T20:00' },
  { id: 'past', title: 'Old rock', category: 'music', city: 'Iași', startsAt: '2026-05-01T20:00' },
]
const ids = (filters) => filterEvents(events, filters, now).map((e) => e.id)

describe('event filters (UC1)', () => {
  it('lists upcoming events soonest first and combines filters', () => {
    expect(ids({})).toEqual(['today', 'week', 'later'])
    expect(ids({ query: 'IN PARC' })).toEqual(['later'])
    expect(ids({ city: 'Timișoara' })).toEqual(['today', 'week'])
    expect(ids({ city: 'Timișoara', category: 'music' })).toEqual(['week'])
    expect(ids({ date: 'today' })).toEqual(['today'])
    expect(ids({ date: 'week' })).toEqual(['today', 'week'])
  })
  it('lists each city once', () => expect(citiesOf(events)).toEqual(['Iași', 'Timișoara']))
})

it('prices an order with and without a discount', () => {
  const lines = [{ price: 9.99, quantity: 3 }, { price: 50, quantity: 1 }]
  expect(priceOrder(lines)).toEqual({ count: 4, subtotal: 79.97, total: 79.97, discount: 0 })
  expect(priceOrder(lines, { percent: 50 })).toMatchObject({ total: 39.99, discount: 39.98 })
})

it('makes a QR code the check-in scanner can read', () => {
  const id = newTicketId()
  const { modules } = QRCode.create(id, { errorCorrectionLevel: 'M' })
  const scale = 4
  const side = (modules.size + 8) * scale
  const pixels = new Uint8ClampedArray(side * side * 4).fill(255)
  for (let y = 0; y < side; y++)
    for (let x = 0; x < side; x++) {
      const [mx, my] = [Math.floor(x / scale) - 4, Math.floor(y / scale) - 4]
      if (mx >= 0 && my >= 0 && mx < modules.size && my < modules.size && modules.get(my, mx)) pixels.fill(0, (y * side + x) * 4, (y * side + x) * 4 + 3)
    }
  expect(jsQR(pixels, side, side)?.data).toBe(id)
})
