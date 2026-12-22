// UC13: what each trigger does. Every task can safely run twice.
import { getFirestore, Timestamp, FieldValue } from 'firebase-admin/firestore'
import QRCode from 'qrcode'
import { sendOnce } from './mailer.js'
import * as templates from './templates.js'

const HOUR = 3600000
const CLAIM_MS = 24 * HOUR
const TIME_ZONE = 'Europe/Bucharest'

/** Event start times are stored as local time without a zone ("2026-05-23T20:00"). Same format, for comparing. */
export const wallClock = (date) => new Intl.DateTimeFormat('sv-SE', { timeZone: TIME_ZONE, dateStyle: 'short', timeStyle: 'short' }).format(date).replace(' ', 'T')

const rows = (snap) => snap.docs.map((d) => ({ id: d.id, ref: d.ref, ...d.data() }))

/** Try every email, then fail if any failed, so one bad address doesn't stop the rest. */
async function sendAll(jobs) {
  const results = await Promise.allSettled(jobs)
  const failed = results.filter((r) => r.status === 'rejected')
  if (failed.length) throw new Error(`${failed.length} of ${results.length} emails failed: ${failed[0].reason.message}`)
}

const byHolder = (tickets) => Object.values(Object.groupBy(tickets, (t) => t.userId))

export const sendWelcome = (uid, user) => sendOnce(`welcome_${uid}`, user.email, templates.welcome(user))

export async function sendOrderConfirmation(orderId, order) {
  const db = getFirestore()
  const [event, ticketSnap] = await Promise.all([db.doc(`events/${order.eventId}`).get(), db.collection('tickets').where('orderId', '==', orderId).get()])
  const tickets = rows(ticketSnap)
  const attachments = await Promise.all(
    tickets.map(async (t) => ({ filename: `${t.id}.png`, cid: `${t.id}@eventpulse`, content: await QRCode.toBuffer(t.id, { width: 360 }) })),
  )
  const details = event.data() ?? { title: order.eventTitle, startsAt: tickets[0].eventStartsAt, venue: tickets[0].eventVenue }
  await sendOnce(`order_${orderId}`, order.userEmail, templates.orderConfirmation(order, details, tickets), attachments)
}

/** `version` tells separate reviews of one event apart (rejected, edited, approved). */
export async function sendReview(event, version) {
  const organizer = (await getFirestore().doc(`users/${event.organizerId}`).get()).data()
  if (organizer) await sendOnce(`review_${event.id}_${version}`, organizer.email, templates.eventReviewed(organizer.name, event))
}

/** UC8: cancel tickets the organizer's browser didn't get to, then tell every holder. */
export async function cancelTicketsAndNotify(event) {
  const db = getFirestore()
  const tickets = db.collection('tickets').where('eventId', '==', event.id)
  for (;;) {
    const { docs } = await tickets.where('status', '==', 'valid').limit(200).get()
    if (docs.length === 0) break
    const batch = db.batch()
    docs.forEach((d) => batch.update(d.ref, { status: 'cancelled', cancelledBy: 'event', cancelledAt: FieldValue.serverTimestamp() }))
    await batch.commit()
  }
  // Leaves out people who had already cancelled their own ticket.
  const affected = rows(await tickets.where('cancelledBy', '==', 'event').get())
  await sendAll(byHolder(affected).map((own) => sendOnce(`cancelled_${event.id}_${own[0].userId}`, own[0].holderEmail, templates.eventCancelled(own[0].holderName, event, own.length))))
}

/** Remind ticket holders once, when the event is less than 24 hours away. */
export async function sendReminders(now = new Date()) {
  const db = getFirestore()
  const events = rows(
    await db
      .collection('events')
      .where('status', '==', 'approved')
      .where('startsAt', '>', wallClock(now))
      .where('startsAt', '<=', wallClock(new Date(now.getTime() + 24 * HOUR)))
      .get(),
  ).filter((e) => !e.remindedAt)
  for (const event of events) {
    const tickets = rows(await db.collection('tickets').where('eventId', '==', event.id).where('status', '==', 'valid').get())
    await sendAll(byHolder(tickets).map(([t]) => sendOnce(`reminder_${event.id}_${t.userId}`, t.holderEmail, templates.reminder(t.holderName, event))))
    await event.ref.update({ remindedAt: FieldValue.serverTimestamp() })
  }
}

/**
 * Waiting list: for every free place that isn't already offered, notify the next person in line and
 * give them 24 hours. The place is on sale to everyone meanwhile; being notified is not a reservation.
 */
export async function offerFreePlaces(typeId, now = new Date()) {
  const db = getFirestore()
  const queue = db.collection('waitlist').where('ticketTypeId', '==', typeId)
  const claimUntil = Timestamp.fromMillis(now.getTime() + CLAIM_MS)

  const offers = await db.runTransaction(async (tx) => {
    const type = (await tx.get(db.doc(`ticketTypes/${typeId}`))).data()
    if (!type?.active) return []
    const event = (await tx.get(db.doc(`events/${type.eventId}`))).data()
    if (event?.status !== 'approved' || event.startsAt <= wallClock(now)) return []

    const open = rows(await tx.get(queue.where('status', '==', 'notified'))).filter((e) => e.claimUntil > Timestamp.fromDate(now))
    const free = type.quantity - type.sold - open.length
    if (free <= 0) return open
    const next = rows(await tx.get(queue.where('status', '==', 'waiting').orderBy('createdAt').limit(free)))
    next.forEach((e) => tx.update(e.ref, { status: 'notified', claimUntil }))
    return [...open, ...next.map((e) => ({ ...e, claimUntil }))]
  })

  // Includes offers made earlier, in case their email failed; sendOnce skips the ones already sent.
  await sendAll(
    offers.map((e) => sendOnce(`waitlist_${e.id}_${e.claimUntil.toMillis()}`, e.userEmail, templates.placeAvailable(e, templates.formatStart(wallClock(e.claimUntil.toDate()))))),
  )
}

/** Close offers nobody used within 24 hours, then move on to the next person. */
export async function expireOffers(now = new Date()) {
  const expired = rows(await getFirestore().collection('waitlist').where('status', '==', 'notified').where('claimUntil', '<=', Timestamp.fromDate(now)).get())
  for (const e of expired) await e.ref.update({ status: 'expired' })
  for (const typeId of new Set(expired.map((e) => e.ticketTypeId))) await offerFreePlaces(typeId, now)
}
