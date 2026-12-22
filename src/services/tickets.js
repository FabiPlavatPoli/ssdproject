import { collection, doc, onSnapshot, query, runTransaction, serverTimestamp, where } from 'firebase/firestore'
import { db } from '../firebase'

const fail = (message) => Object.assign(new Error(message), { code: 'ticket/invalid' })

/** UC3: the signed-in user's tickets, live. */
export const watchMyTickets = (uid, cb, onError) =>
  onSnapshot(
    query(collection(db, 'tickets'), where('userId', '==', uid)),
    (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  )

/** Last moment a ticket can be cancelled: the organizer's deadline, or the start of the event. */
export const cancelDeadline = (event) => (event.cancelUntil ? event.cancelUntil.toDate() : new Date(event.startsAt))

/** UC4: cancel a ticket and put its place back on sale, in one transaction. */
export function cancelTicket(ticketId) {
  return runTransaction(db, async (tx) => {
    const ticketRef = doc(db, 'tickets', ticketId)
    const ticket = (await tx.get(ticketRef)).data()
    if (!ticket || ticket.status !== 'valid') throw fail('This ticket can no longer be cancelled.')

    const typeRef = doc(db, 'ticketTypes', ticket.ticketTypeId)
    const event = (await tx.get(doc(db, 'events', ticket.eventId))).data()
    const type = (await tx.get(typeRef)).data()
    if (!event || !type) throw fail('This event is no longer available.')
    if (cancelDeadline(event) <= new Date()) throw fail('The cancellation deadline has passed.')

    tx.update(ticketRef, { status: 'cancelled', cancelledAt: serverTimestamp() })
    tx.update(typeRef, { sold: type.sold - 1, lastCancelledTicketId: ticketId })
  })
}
