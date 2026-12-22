// UC2 + UC4 against the Firebase emulators, using the app's own services and firestore.rules. Run: npm test
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth'
import { collection, doc, getDoc, getDocs, query, setDoc, Timestamp, updateDoc, where, writeBatch } from 'firebase/firestore'
import { auth, db } from '../src/firebase'
import { findDiscount, placeOrder } from '../src/services/orders'
import { cancelTicket } from '../src/services/tickets'
import { addDiscountCode } from '../src/services/discountCodes'
import { submitEvent, updateEvent } from '../src/services/events'
import { joinWaitlist, leaveWaitlist } from '../src/services/waitlist'

const REST = 'http://127.0.0.1:8080/v1/projects/demo-ssd/databases/(default)/documents'
const PASSWORD = 'test-only-password'
const people = {}

/** Write as the emulator's owner, bypassing the rules (test setup only). */
async function seed(path, data) {
  const encode = (v) =>
    v === null ? { nullValue: null }
    : typeof v === 'boolean' ? { booleanValue: v }
    : v instanceof Date ? { timestampValue: v.toISOString() }
    : Number.isInteger(v) ? { integerValue: v }
    : typeof v === 'number' ? { doubleValue: v }
    : { stringValue: v }
  const res = await fetch(`${REST}/${path}`, {
    method: 'PATCH',
    headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, encode(v)])) }),
  })
  if (!res.ok) throw new Error(await res.text())
}

async function as(name) {
  await signInWithEmailAndPassword(auth, `${name}@example.test`, PASSWORD)
  return people[name]
}

const day = 86400000
const sold = async (id) => (await getDoc(doc(db, 'ticketTypes', id))).data().sold
const denied = { code: 'permission-denied' }

const event = {
  title: 'Test night', category: 'music', startsAt: '2099-05-23T20:00', venue: 'Hall', city: 'Timișoara', description: '',
  capacity: 100, price: 10, organizerId: 'org', status: 'approved',
}
const type = { eventId: 'e1', organizerId: 'org', name: 'Standard', price: 9.99, quantity: 10, sold: 0, perOrderMax: 10, active: true }
const code = { eventId: 'e1', organizerId: 'org', code: 'HALF', percent: 50, maxUses: 1, used: 0, active: true, expiresAt: null }

beforeAll(async () => {
  for (const name of ['ana', 'bob', 'olga']) {
    const email = `${name}@example.test`
    const { user } = await createUserWithEmailAndPassword(auth, email, PASSWORD)
    people[name] = { uid: user.uid, name, email }
    await seed(`users/${user.uid}`, { name, email, role: name === 'olga' ? 'organizer' : 'attendee', organization: null, blocked: false })
  }
})

beforeEach(async () => {
  await seed('events/e1', event)
  await seed('events/closed', { ...event, cancelUntil: new Date(Date.now() - day) })
  await seed('events/pending', { ...event, status: 'pending' })
  await seed('ticketTypes/std', type)
  await seed('ticketTypes/vip', { ...type, name: 'VIP', price: 50, quantity: 1 })
  await seed('ticketTypes/full', { ...type, name: 'Student', quantity: 5, sold: 5 })
  await seed('ticketTypes/closedType', { ...type, eventId: 'closed' })
  await seed('discountCodes/e1_HALF', code)
  await seed('discountCodes/e1_OLD', { ...code, code: 'OLD', maxUses: null, expiresAt: new Date(Date.now() - day) })
})

describe('buying (UC2)', () => {
  it('creates an order, one ticket per place, and updates the counters', async () => {
    const ana = await as('ana')
    const order = await placeOrder(ana, 'e1', { std: 3, vip: 1 }, 'HALF')
    expect(order).toMatchObject({ count: 4, total: 39.99 })
    expect(new Set(order.ticketIds).size).toBe(4)
    expect((await getDoc(doc(db, 'tickets', order.ticketIds[0]))).data()).toMatchObject({ status: 'valid', userId: ana.uid, price: 9.99 })
    expect([await sold('std'), await sold('vip')]).toEqual([3, 1])
    await expect(findDiscount('e1', 'half')).rejects.toThrow('usage limit')
  })

  it('accepts the largest allowed order', async () => {
    const ana = await as('ana')
    const all = {}
    for (let i = 0; i < 5; i++) {
      await seed(`ticketTypes/t${i}`, { ...type, name: `T${i}` })
      all[`t${i}`] = 4
    }
    expect((await placeOrder(ana, 'e1', all, 'HALF')).count).toBe(20)
  })

  it('never oversells when buyers race for the last ticket', async () => {
    const ana = await as('ana')
    const results = await Promise.allSettled([1, 2, 3].map(() => placeOrder(ana, 'e1', { vip: 1 })))
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1)
    expect(await sold('vip')).toBe(1)
  })

  it('refuses expired codes, unknown codes, sold-out types and unapproved events', async () => {
    const ana = await as('ana')
    await expect(placeOrder(ana, 'e1', { std: 1 }, 'OLD')).rejects.toThrow('expired')
    await expect(placeOrder(ana, 'e1', { std: 1 }, 'NOPE')).rejects.toThrow("isn't a valid")
    await expect(placeOrder(ana, 'e1', { full: 1 })).rejects.toThrow('sold out')
    await expect(placeOrder(ana, 'pending', { std: 1 })).rejects.toThrow()
  })
})

describe('rules stop a tampered client', () => {
  const forge = (ana, { order = {}, ticket = {}, soldTo = 1 } = {}) => {
    const now = Timestamp.now()
    const batch = writeBatch(db)
    const orderRef = doc(collection(db, 'orders'))
    batch.set(orderRef, {
      userId: ana.uid, userName: ana.name, userEmail: ana.email, eventId: 'e1', eventTitle: 'x', organizerId: 'org',
      typeIds: ['std'], tickets: { std: ['TKT-FAKE'] }, quantity: 1, subtotal: 9.99, discountCode: null, discountPercent: 0,
      total: 9.99, status: 'paid', createdAt: now, ...order,
    })
    batch.set(doc(db, 'tickets', 'TKT-FAKE'), {
      orderId: orderRef.id, userId: ana.uid, holderName: ana.name, holderEmail: ana.email, eventId: 'e1', organizerId: 'org',
      ticketTypeId: 'std', ticketTypeName: 'Standard', price: 9.99, paid: 9.99, status: 'valid', createdAt: now, ...ticket,
    })
    batch.update(doc(db, 'ticketTypes', 'std'), { sold: soldTo, lastOrderId: orderRef.id })
    return batch.commit()
  }

  it('wrong price, unpaid discount, or a sold count that does not match', async () => {
    const ana = await as('ana')
    await expect(forge(ana, { order: { subtotal: 0, total: 0 } })).rejects.toMatchObject(denied)
    await expect(forge(ana, { order: { discountPercent: 100, total: 0 } })).rejects.toMatchObject(denied)
    await expect(forge(ana, { ticket: { ticketTypeName: 'VIP' } })).rejects.toMatchObject(denied)
    await expect(forge(ana, { soldTo: 0 })).rejects.toMatchObject(denied)
  })

  it('a ticket without an order, or changing counters directly', async () => {
    const ana = await as('ana')
    const { ticketIds } = await placeOrder(ana, 'e1', { std: 1 })
    const real = (await getDoc(doc(db, 'tickets', ticketIds[0]))).data()
    await expect(setDoc(doc(db, 'tickets', 'TKT-EXTRA'), real)).rejects.toMatchObject(denied)
    await expect(updateDoc(doc(db, 'ticketTypes', 'std'), { sold: 0 })).rejects.toMatchObject(denied)
    await expect(updateDoc(doc(db, 'ticketTypes', 'std'), { price: 0 })).rejects.toMatchObject(denied)
    await expect(updateDoc(doc(db, 'tickets', ticketIds[0]), { status: 'cancelled' })).rejects.toMatchObject(denied)
  })

  it("reading someone else's tickets or listing discount codes", async () => {
    const ana = await as('ana')
    const { ticketIds } = await placeOrder(ana, 'e1', { std: 1 })
    await as('bob')
    await expect(getDoc(doc(db, 'tickets', ticketIds[0]))).rejects.toMatchObject(denied)
    await expect(getDocs(query(collection(db, 'discountCodes'), where('eventId', '==', 'e1')))).rejects.toMatchObject(denied)
  })
})

describe('cancelling and waiting list (UC4)', () => {
  it('frees the place once', async () => {
    const ana = await as('ana')
    const { ticketIds } = await placeOrder(ana, 'e1', { std: 2 })
    await cancelTicket(ticketIds[0])
    expect(await sold('std')).toBe(1)
    await expect(cancelTicket(ticketIds[0])).rejects.toThrow('no longer be cancelled')
  })

  it("refuses after the deadline, in the app and in the rules, and for someone else's ticket", async () => {
    const ana = await as('ana')
    const late = (await placeOrder(ana, 'closed', { closedType: 1 })).ticketIds[0]
    await expect(cancelTicket(late)).rejects.toThrow('deadline')
    const batch = writeBatch(db)
    batch.update(doc(db, 'tickets', late), { status: 'cancelled', cancelledAt: Timestamp.now() })
    batch.update(doc(db, 'ticketTypes', 'closedType'), { sold: 0, lastCancelledTicketId: late })
    await expect(batch.commit()).rejects.toMatchObject(denied)

    const mine = (await placeOrder(ana, 'e1', { std: 1 })).ticketIds[0]
    await as('bob')
    await expect(cancelTicket(mine)).rejects.toMatchObject(denied)
  })

  it('can only be joined when sold out, and left again', async () => {
    const ana = await as('ana')
    const e = { ...event, id: 'e1' }
    await expect(joinWaitlist(ana, e, { id: 'std', name: 'Standard' })).rejects.toMatchObject(denied)
    await joinWaitlist(ana, e, { id: 'full', name: 'Student' })
    expect((await getDoc(doc(db, 'waitlist', `full_${ana.uid}`))).data().status).toBe('waiting')
    // Joining again must not be able to reset or change the place in the queue.
    await expect(joinWaitlist(ana, e, { id: 'full', name: 'Student' })).rejects.toMatchObject(denied)
    await leaveWaitlist('full', ana.uid)
  })
})

it('organizers can save a city, a cancellation deadline and a code expiry date', async () => {
  const olga = await as('olga')
  const form = { title: 'New', category: 'music', datetime: '2099-01-02T20:00', venue: 'Hall', city: ' Iași ', cancelUntil: '2099-01-01T12:00', description: '', capacity: '10', price: '5' }
  const { id } = await submitEvent(olga, form)
  const read = async () => (await getDoc(doc(db, 'events', id))).data()
  expect(await read()).toMatchObject({ city: 'Iași', status: 'pending' })
  expect((await read()).cancelUntil.toDate()).toEqual(new Date('2099-01-01T12:00'))
  await updateEvent(olga, { id, ...(await read()) }, { ...form, cancelUntil: '' })
  expect((await read()).cancelUntil.toDate()).toEqual(new Date('2099-01-02T20:00'))
  await addDiscountCode(olga, { id }, { code: 'soon', percent: '10', maxUses: '', expires: '2099-01-01' })
  expect((await getDoc(doc(db, 'discountCodes', `${id}_SOON`))).data().expiresAt.toDate().getDate()).toBe(1)
})
