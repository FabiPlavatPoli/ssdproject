import { doc, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase'
import { transact } from './transaction'

const TICKET_ID = /^TKT-[A-Z0-9]{5}-[A-Z0-9]{5}$/

/**
 * UC10: check one ticket in. The read and the write share a transaction, so when two gates scan
 * the same ticket only one of them admits it.
 * Resolves to { kind, code, ticket? }, kind: admitted | duplicate | cancelled | wrongevent | notfound.
 */
export async function checkIn(user, eventId, input) {
  const code = input.trim().toUpperCase()
  if (!TICKET_ID.test(code)) return { kind: 'notfound', code }

  return transact(async (tx) => {
    const ref = doc(db, 'tickets', code)
    let snap
    try {
      snap = await tx.get(ref)
    } catch (err) {
      // The rules hide other organizers' tickets.
      if (err?.code === 'permission-denied') return { kind: 'notfound', code }
      throw err
    }
    if (!snap.exists()) return { kind: 'notfound', code }

    const ticket = { id: code, ...snap.data() }
    if (ticket.eventId !== eventId) return { kind: 'wrongevent', code, ticket }
    if (ticket.status === 'cancelled') return { kind: 'cancelled', code, ticket }
    if (ticket.status !== 'valid') return { kind: 'duplicate', code, ticket }

    tx.update(ref, { status: 'used', checkedInAt: serverTimestamp(), checkedInBy: user.uid })
    return { kind: 'admitted', code, ticket }
  })
}
