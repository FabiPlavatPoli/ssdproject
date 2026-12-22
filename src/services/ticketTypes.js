import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../firebase'

// UC6 — ticket types live in a top-level `ticketTypes` collection, linked to their event by eventId.
const col = collection(db, 'ticketTypes')

const fromSnap = (snap) =>
  snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.price - b.price)

export const watchTicketTypes = (eventId, cb, onError) =>
  onSnapshot(query(col, where('eventId', '==', eventId)), (s) => cb(fromSnap(s)), onError)

const clean = (form) => ({
  name: form.name.trim(),
  price: Math.max(0, Math.round(Number(form.price) * 100) / 100 || 0),
  quantity: Math.round(Number(form.quantity)),
  perOrderMax: Math.round(Number(form.perOrderMax)),
  active: !!form.active,
})

export function addTicketType(user, event, form, order) {
  return addDoc(col, {
    ...clean(form),
    eventId: event.id,
    organizerId: user.uid,
    sold: 0,
    order,
    createdAt: serverTimestamp(),
  })
}

export const updateTicketType = (id, form) => updateDoc(doc(db, 'ticketTypes', id), { ...clean(form), updatedAt: serverTimestamp() })

export const setTicketTypeActive = (id, active) => updateDoc(doc(db, 'ticketTypes', id), { active, updatedAt: serverTimestamp() })

export const deleteTicketType = (id) => deleteDoc(doc(db, 'ticketTypes', id))

/** Every ticket type, for sold-out badges on Discover. */
export const watchAllTicketTypes = (cb, onError) => onSnapshot(col, (s) => cb(fromSnap(s)), onError)

/** Public event page: ticket types → the tier shape the ticket picker uses. */
export const toTiers = (types) =>
  types
    .filter((t) => t.active)
    .map((t) => ({
      id: t.id,
      name: t.name,
      price: t.price,
      max: Math.max(1, Math.min(t.perOrderMax, t.quantity - (t.sold ?? 0))),
      left: Math.max(0, t.quantity - (t.sold ?? 0)),
      soldOut: (t.sold ?? 0) >= t.quantity,
    }))
