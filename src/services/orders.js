import { collection, doc, getDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase'
import { transact } from './transaction'
import { priceOrder } from '../lib/pricing'
import { buildTicket, newTicketId } from '../lib/ticketFactory'
import { normalizeCode } from './discountCodes'

// UC2. These limits are also enforced in firestore.rules.
export const MAX_TICKETS_PER_ORDER = 20
export const MAX_TYPES_PER_ORDER = 5

/** An error whose message can be shown to the buyer as is. */
const fail = (message) => Object.assign(new Error(message), { code: 'order/invalid' })

const codeRef = (eventId, code) => doc(db, 'discountCodes', `${eventId}_${code}`)

function checkDiscount(snap, code) {
  const d = snap.exists() ? snap.data() : null
  if (!d || !d.active) throw fail(`“${code}” isn't a valid discount code.`)
  if (d.expiresAt && d.expiresAt.toMillis() <= Date.now()) throw fail(`“${code}” has expired.`)
  if (d.maxUses != null && d.used >= d.maxUses) throw fail(`“${code}” has reached its usage limit.`)
  return { code, percent: d.percent }
}

/** Look up a code for the ticket picker. It is checked again when the order is placed. */
export async function findDiscount(eventId, input) {
  const code = normalizeCode(input)
  if (!/^[A-Z0-9_-]+$/.test(code)) throw fail(`“${code}” isn't a valid discount code.`)
  return checkDiscount(await getDoc(codeRef(eventId, code)), code)
}

/**
 * Place an order (mock payment: it is marked paid at once).
 * Everything is re-read and written in one transaction, so two buyers can never both get the last ticket.
 * `quantities` is { [ticketTypeId]: number }.
 */
export function placeOrder(user, eventId, quantities, discountCode = null) {
  const wanted = Object.entries(quantities).filter(([, n]) => n > 0)
  const count = wanted.reduce((n, [, q]) => n + q, 0)
  if (count === 0) return Promise.reject(fail('Select at least 1 ticket.'))
  if (count > MAX_TICKETS_PER_ORDER) return Promise.reject(fail(`You can buy up to ${MAX_TICKETS_PER_ORDER} tickets per order.`))
  if (wanted.length > MAX_TYPES_PER_ORDER)
    return Promise.reject(fail(`You can mix up to ${MAX_TYPES_PER_ORDER} ticket types per order.`))

  return transact(async (tx) => {
    // Firestore transactions need every read before the first write.
    const eventSnap = await tx.get(doc(db, 'events', eventId))
    const event = eventSnap.exists() ? { id: eventId, ...eventSnap.data() } : null
    if (!event || event.status !== 'approved') throw fail('This event is no longer available.')
    if (new Date(event.startsAt) <= new Date()) throw fail('This event has already started.')

    const lines = []
    for (const [typeId, quantity] of wanted) {
      const snap = await tx.get(doc(db, 'ticketTypes', typeId))
      const type = snap.exists() ? { id: typeId, ...snap.data() } : null
      if (!type || !type.active || type.eventId !== eventId) throw fail('One of these ticket types is no longer on sale.')
      const left = type.quantity - type.sold
      if (left <= 0) throw fail(`${type.name} has just sold out.`)
      if (quantity > left) throw fail(`Only ${left} ${type.name} ${left === 1 ? 'ticket is' : 'tickets are'} left.`)
      if (quantity > type.perOrderMax) throw fail(`You can buy up to ${type.perOrderMax} ${type.name} tickets per order.`)
      lines.push({ type, quantity, price: type.price, ticketIds: Array.from({ length: quantity }, newTicketId) })
    }

    let discount = null
    let discountSnap = null
    if (discountCode) {
      discountSnap = await tx.get(codeRef(eventId, discountCode))
      discount = checkDiscount(discountSnap, discountCode)
    }

    const orderRef = doc(collection(db, 'orders'))
    const { subtotal, total } = priceOrder(lines, discount)
    const createdAt = serverTimestamp()

    tx.set(orderRef, {
      userId: user.uid,
      userName: user.name,
      userEmail: user.email,
      eventId,
      eventTitle: event.title,
      organizerId: event.organizerId,
      typeIds: lines.map((l) => l.type.id),
      tickets: Object.fromEntries(lines.map((l) => [l.type.id, l.ticketIds])),
      quantity: count,
      subtotal,
      discountCode: discount?.code ?? null,
      discountPercent: discount?.percent ?? 0,
      total,
      status: 'paid',
      createdAt,
    })
    for (const { type, quantity, ticketIds } of lines) {
      // lastOrderId lets the security rules tie this counter change to the order that caused it.
      tx.update(doc(db, 'ticketTypes', type.id), { sold: type.sold + quantity, lastOrderId: orderRef.id })
      for (const id of ticketIds)
        tx.set(doc(db, 'tickets', id), buildTicket({ orderId: orderRef.id, user, event, type, discount, createdAt }))
    }
    if (discount) tx.update(discountSnap.ref, { used: discountSnap.data().used + 1, lastOrderId: orderRef.id })

    return { id: orderRef.id, count, total, ticketIds: lines.flatMap((l) => l.ticketIds) }
  })
}
