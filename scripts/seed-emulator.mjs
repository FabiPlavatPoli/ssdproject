// Fills the LOCAL Firebase emulators with demo accounts and events. It cannot reach the real project.
// Usage: `npm run emulators` in one terminal, then `npm run seed` and `npm run dev:local` in another.
const DOCS = 'http://127.0.0.1:8080/v1/projects/demo-ssd/databases/(default)/documents'
const AUTH = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts'
const PASSWORD = 'local-demo-1' // emulator only

const encode = (v) =>
  v === null ? { nullValue: null }
  : typeof v === 'boolean' ? { booleanValue: v }
  : v instanceof Date ? { timestampValue: v.toISOString() }
  : Number.isInteger(v) ? { integerValue: v }
  : typeof v === 'number' ? { doubleValue: v }
  : { stringValue: v }

async function put(path, data) {
  const res = await fetch(`${DOCS}/${path}`, {
    method: 'PATCH',
    headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, encode(v)])) }),
  })
  if (!res.ok) throw new Error(await res.text())
}

async function account(role) {
  const email = `${role}@example.test`
  const call = (action) =>
    fetch(`${AUTH}:${action}?key=demo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: PASSWORD, returnSecureToken: true }),
    }).then((r) => r.json())
  const created = await call('signUp')
  const uid = created.localId ?? (await call('signInWithPassword')).localId
  const name = `Demo ${role}`
  await put(`users/${uid}`, { name, email, role, organization: role === 'organizer' ? 'Demo Club' : null, phone: role === 'organizer' ? '+40 700 000 000' : null, blocked: false, createdAt: new Date() })
  return uid
}

const inDays = (n, hour) => {
  const d = new Date(Date.now() + n * 86400000)
  d.setHours(hour, 0, 0, 0)
  return d
}
const local = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)

const [organizerId, attendeeId] = await Promise.all(['organizer', 'attendee', 'admin'].map(account))

const events = [
  ['jazz', 'Jazz Under the Stars', 'arts', 'Iași', 5, [['Standard', 10, 50, 0], ['VIP', 35.5, 3, 1], ['Student', 5, 20, 0]]],
  ['hack', 'RoboPulse Hackathon', 'tech', 'Timișoara', 12, [['Free pass', 0, 100, 0]]],
  ['rock', 'Indie Rock Night', 'music', 'Bucharest', 45, [['Standard', 8.5, 30, 30]]],
]
for (const [id, title, category, city, days, types] of events) {
  const start = inDays(days, 20)
  await put(`events/${id}`, {
    title, category, city, venue: 'Main hall', startsAt: local(start), cancelUntil: inDays(days - 1, 20),
    description: `${title}: demo event for local testing.`, capacity: 200, price: Math.min(...types.map((t) => t[1])),
    posterUrl: null, posterPath: null, organizerId, organizerName: 'Demo organizer', organization: 'Demo Club', status: 'approved', createdAt: new Date(),
  })
  for (const [i, [name, price, quantity, sold]] of types.entries())
    await put(`ticketTypes/${id}-${i}`, { eventId: id, organizerId, name, price, quantity, sold, perOrderMax: 5, active: true, order: i, createdAt: new Date() })
}
// One ticket that is already sold, to try check-in with.
await put('tickets/TKT-DEM22-DEM22', {
  orderId: 'demo', userId: attendeeId, holderName: 'Demo attendee', holderEmail: 'attendee@example.test', eventId: 'jazz',
  eventTitle: 'Jazz Under the Stars', eventStartsAt: local(inDays(5, 20)), eventVenue: 'Main hall', eventPosterUrl: null, eventCategory: 'arts',
  organizerId, ticketTypeId: 'jazz-1', ticketTypeName: 'VIP', price: 35.5, paid: 35.5, status: 'valid', createdAt: new Date(),
})
await put('discountCodes/jazz_HALF', { eventId: 'jazz', organizerId, code: 'HALF', percent: 50, maxUses: 5, used: 0, active: true, expiresAt: inDays(30, 23), createdAt: new Date() })
console.log(`Seeded ${events.length} events and the accounts attendee@, organizer@ and admin@example.test (password in this file). Demo ticket: TKT-DEM22-DEM22`)
