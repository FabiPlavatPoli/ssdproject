// UC13: Cloud Functions that send the automatic emails. The work itself is in tasks.js.
import { initializeApp } from 'firebase-admin/app'
import { logger } from 'firebase-functions'
import { onDocumentCreated, onDocumentUpdated } from 'firebase-functions/v2/firestore'
import { onSchedule } from 'firebase-functions/v2/scheduler'
import { SMTP_URL } from './mailer.js'
import * as tasks from './tasks.js'

initializeApp()

const DAY = 86400000
const on = (document) => ({ document, secrets: [SMTP_URL], retry: true })

/** Failed runs are retried by Firebase; give up after a day so an email never arrives absurdly late. */
const fresh = (event) => {
  const ok = Date.now() - Date.parse(event.time) < DAY
  if (!ok) logger.error('Gave up on event', event.document)
  return ok
}

export const onUserCreated = onDocumentCreated(on('users/{id}'), async (e) => {
  if (fresh(e)) await tasks.sendWelcome(e.params.id, e.data.data())
})

export const onOrderCreated = onDocumentCreated(on('orders/{id}'), async (e) => {
  if (fresh(e)) await tasks.sendOrderConfirmation(e.params.id, e.data.data())
})

export const onEventUpdated = onDocumentUpdated(on('events/{id}'), async (e) => {
  const before = e.data.before.data()
  const event = { id: e.params.id, ...e.data.after.data() }
  if (before.status === event.status || !fresh(e)) return
  if (event.status === 'cancelled') await tasks.cancelTicketsAndNotify(event)
  else if (before.status === 'pending') await tasks.sendReview(event, e.data.after.updateTime.toMillis())
})

export const onTicketTypeUpdated = onDocumentUpdated(on('ticketTypes/{id}'), async (e) => {
  const places = (t) => (t.active ? t.quantity - t.sold : 0)
  if (places(e.data.after.data()) > places(e.data.before.data()) && fresh(e)) await tasks.offerFreePlaces(e.params.id)
})

export const hourly = onSchedule({ schedule: 'every 60 minutes', secrets: [SMTP_URL] }, async () => {
  const results = await Promise.allSettled([tasks.sendReminders(), tasks.expireOffers()])
  const failed = results.find((r) => r.status === 'rejected')
  if (failed) throw failed.reason
})
