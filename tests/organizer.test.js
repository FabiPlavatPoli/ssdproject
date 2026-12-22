// UC7, UC8, UC10 and UC13 against the Firebase emulators (rules, services and Cloud Functions together).
import { beforeAll, expect, it, vi } from 'vitest'
import { collection, doc, getDoc, getDocs, query, serverTimestamp, updateDoc, where } from 'firebase/firestore'
import { getApps, initializeApp } from '../functions/node_modules/firebase-admin/lib/esm/app/index.js'
import { getFirestore } from '../functions/node_modules/firebase-admin/lib/esm/firestore/index.js'
import { db } from '../src/firebase'
import { accounts, seed } from './emulator'
import { eventStats } from '../src/lib/eventStats'
import { checkIn } from '../src/services/checkin'
import { cancelEvent, reviewEvent } from '../src/services/events'
import { placeOrder } from '../src/services/orders'
import { cancelTicket } from '../src/services/tickets'
import { joinWaitlist } from '../src/services/waitlist'
import { expireOffers, sendReminders, wallClock } from '../functions/tasks.js'

const HOUR = 3600000
const denied = { code: 'permission-denied' }
let as, people, admin

const addEvent = async (id, data = {}, type = {}) => {
  const event = {
    title: `Event ${id}`, category: 'music', startsAt: '2099-05-23T20:00', venue: 'Hall', city: 'Iași', description: '',
    capacity: 1000, price: 10, organizerId: people.olga.uid, organizerName: 'olga', status: 'approved', ...data,
  }
  await seed(`events/${id}`, event)
  await seed(`ticketTypes/${id}-t`, { eventId: id, organizerId: event.organizerId, name: 'Standard', price: 10, quantity: 1000, sold: 0, perOrderMax: 20, active: true, ...type })
  return { id, ...event }
}
const ticket = async (id) => (await admin.doc(`tickets/${id}`).get()).data()
/** Functions run in the background, so wait for their email to be recorded. */
const email = (start) =>
  vi.waitFor(
    async () => {
      const found = (await admin.collection('emails').get()).docs.find((d) => d.id.startsWith(start) && d.data().status !== 'sending')
      if (!found) throw new Error(`no email ${start}`)
      return found.data()
    },
    { timeout: 20000, interval: 200 },
  )

beforeAll(async () => {
  if (!getApps().length) initializeApp({ projectId: 'demo-ssd' })
  admin = getFirestore()
  ;({ as, people } = await accounts('org', { ana: 'attendee', bob: 'attendee', olga: 'organizer', oscar: 'organizer', root: 'admin' }))
})

it('checks a ticket in once, only at its own event and by its own organizer (UC10)', async () => {
  await addEvent('gate')
  await addEvent('other')
  const { ticketIds } = await placeOrder(await as('ana'), 'gate', { 'gate-t': 3 })
  await expect(updateDoc(doc(db, 'tickets', ticketIds[0]), { status: 'used', checkedInAt: serverTimestamp(), checkedInBy: people.ana.uid })).rejects.toMatchObject(denied)

  const oscar = await as('oscar')
  expect((await checkIn(oscar, 'gate', ticketIds[0])).kind).toBe('notfound')

  const olga = await as('olga')
  expect((await checkIn(olga, 'other', ticketIds[0])).kind).toBe('wrongevent')
  expect((await checkIn(olga, 'gate', 'TKT-AAAAA-AAAAA')).kind).toBe('notfound')
  expect((await checkIn(olga, 'gate', 'https://x/y')).kind).toBe('notfound')
  // Two gates at the same moment
  const race = await Promise.all([1, 2].map(() => checkIn(olga, 'gate', ` ${ticketIds[0].toLowerCase()} `)))
  expect(race.map((r) => r.kind).sort()).toEqual(['admitted', 'duplicate'])

  expect((await checkIn(await as('root'), 'gate', ticketIds[1])).kind).toBe('admitted')

  await as('ana')
  await expect(cancelTicket(ticketIds[0])).rejects.toThrow('no longer be cancelled')
  await cancelTicket(ticketIds[2])
  expect((await checkIn(await as('olga'), 'gate', ticketIds[2])).kind).toBe('cancelled')
})

it('adds up the dashboard without cancelled tickets (UC7)', () => {
  const t = (ticketTypeId, status, paid) => ({ ticketTypeId, status, paid })
  const stats = eventStats(
    [{ id: 'a', name: 'A', quantity: 10 }, { id: 'b', name: 'B', quantity: 5 }],
    [t('a', 'valid', 9.99), t('a', 'used', 9.99), t('b', 'valid', 0), t('b', 'cancelled', 50)],
  )
  expect(stats).toMatchObject({ sold: 3, capacity: 15, remaining: 12, revenue: 19.98, checkedIn: 1 })
  expect(stats.byType.map((x) => x.sold)).toEqual([2, 1])
})

it('cancels an event with all its tickets and emails each holder once (UC8)', async () => {
  const event = await addEvent('gone')
  const ana = await as('ana')
  await placeOrder(ana, 'gone', { 'gone-t': 20 })
  const { ticketIds: anas } = await placeOrder(ana, 'gone', { 'gone-t': 20 })
  await cancelTicket(anas[0])
  const { ticketIds: bobs } = await placeOrder(await as('bob'), 'gone', { 'gone-t': 1 })
  await cancelTicket(bobs[0]) // bob is out before the event is cancelled

  await expect(cancelEvent(await as('oscar'), event, 'x')).rejects.toMatchObject(denied)
  await cancelEvent(await as('olga'), event, 'Venue <flooded>')
  const left = await getDocs(query(collection(db, 'tickets'), where('eventId', '==', 'gone'), where('organizerId', '==', people.olga.uid), where('status', '==', 'valid')))
  expect(left.size).toBe(0)
  expect(await ticket(anas[0])).not.toHaveProperty('cancelledBy')
  await expect(updateDoc(doc(db, 'events', 'gone'), { status: 'approved' })).rejects.toMatchObject(denied)

  const sent = await email(`cancelled_gone_${ana.uid}`)
  expect(sent).toMatchObject({ to: ana.email, status: 'not sent (emulator)' })
  expect(sent.html).toContain('39 tickets')
  expect(sent.html).toContain('Venue &lt;flooded&gt;')
  expect((await admin.doc(`emails/cancelled_gone_${people.bob.uid}`).get()).exists).toBe(false)
  await expect(placeOrder(await as('ana'), 'gone', { 'gone-t': 1 })).rejects.toThrow('no longer available')
})

it('an admin can remove a live event', async () => {
  const event = await addEvent('bad')
  await cancelEvent(await as('root'), event, 'Breaks the rules')
  expect((await getDoc(doc(db, 'events', 'bad'))).data().status).toBe('cancelled')
})

it('emails on sign-up, order, approval and rejection (UC13)', async () => {
  expect((await email(`welcome_${people.ana.uid}`)).subject).toBe('Welcome to EventPulse')

  await addEvent('mail')
  const { id, ticketIds } = await placeOrder(await as('ana'), 'mail', { 'mail-t': 2 })
  const order = await email(`order_${id}`)
  for (const t of ticketIds) expect(order.html).toContain(`cid:${t}@eventpulse`)

  const [yes, no] = [await addEvent('yes', { status: 'pending' }), await addEvent('no', { status: 'pending' })]
  const root = await as('root')
  await reviewEvent(root, yes, 'approved')
  await reviewEvent(root, no, 'rejected', 'Missing details')
  expect(await email('review_yes_')).toMatchObject({ to: people.olga.email, subject: 'Approved: Event yes' })
  expect((await email('review_no_')).html).toContain('Missing details')
})

it('reminds holders once, only within 24 hours of the start (UC13)', async () => {
  const now = new Date()
  await addEvent('soon', { startsAt: wallClock(new Date(now.getTime() + 20 * HOUR)) })
  await addEvent('far', { startsAt: wallClock(new Date(now.getTime() + 30 * HOUR)) })
  const ana = await as('ana')
  await placeOrder(ana, 'soon', { 'soon-t': 2 })
  await placeOrder(ana, 'far', { 'far-t': 1 })
  await sendReminders(now)
  await sendReminders(now)
  const ids = (await admin.collection('emails').get()).docs.map((d) => d.id).filter((i) => i.startsWith('reminder_'))
  expect(ids).toEqual([`reminder_soon_${ana.uid}`])
})

it('offers a freed ticket in queue order, and moves on after 24 hours (UC4, UC13)', async () => {
  const event = await addEvent('queue', {}, { quantity: 1 })
  const { ticketIds } = await placeOrder(await as('ana'), 'queue', { 'queue-t': 1 })
  const type = { id: 'queue-t', name: 'Standard' }
  await joinWaitlist(await as('bob'), event, type)
  await joinWaitlist(await as('oscar'), event, type)
  const status = async (who) => (await admin.doc(`waitlist/queue-t_${people[who].uid}`).get()).data().status

  await as('ana')
  await cancelTicket(ticketIds[0])
  expect((await email(`waitlist_queue-t_${people.bob.uid}`)).to).toBe(people.bob.email)
  expect([await status('bob'), await status('oscar')]).toEqual(['notified', 'waiting'])

  await expireOffers(new Date(Date.now() + 25 * HOUR))
  expect([await status('bob'), await status('oscar')]).toEqual(['expired', 'notified'])
})
