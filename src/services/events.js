import {
  addDoc,
  collection,
  doc,
  limit,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase'
import { EVENTS } from '../data/events'
import { auditRef } from './audit'
import { deletePoster, uploadPoster } from './posters'

const eventsCol = collection(db, 'events')

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "2026-05-23T20:00" → "May 23 · 20:00" */
export function formatStart(startsAt) {
  const d = new Date(startsAt)
  if (Number.isNaN(d.getTime())) return startsAt || ''
  return `${MONTHS[d.getMonth()]} ${d.getDate()} · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

/** Fallback picture when an event has no poster: a sample photo from the same category. */
export function categoryImage(category) {
  return (EVENTS.find((e) => e.category === category) ?? EVENTS[0]).image
}

export const eventImage = (e) => e.posterUrl || categoryImage(e.category)

const toMillis = (ts) => (ts?.toMillis ? ts.toMillis() : 0)
const fromSnap = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }))
const newestFirst = (list) => list.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))

/** Shape a Firestore event like the sample events so Discover/details can render it. */
export function toPublicEvent(e) {
  return {
    id: e.id,
    title: e.title,
    category: e.category,
    date: formatStart(e.startsAt),
    startsAt: e.startsAt,
    city: e.city || null,
    location: e.city ? `${e.venue}, ${e.city}` : e.venue,
    price: e.price,
    image: eventImage(e),
    details: {
      venue: e.venue,
      venueFull: e.city ? `${e.venue}, ${e.city}` : e.venue,
      organizer: e.organization || e.organizerName ? { initials: initials(e.organization || e.organizerName), name: e.organization || e.organizerName } : null,
      description: e.description,
    },
  }
}

export const initials = (name = '') =>
  name
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase()

// ---- Queries (live) ----
export const watchApprovedEvents = (cb, onError) =>
  onSnapshot(query(eventsCol, where('status', '==', 'approved')), (s) => cb(newestFirst(fromSnap(s))), onError)

export const watchPendingEvents = (cb, onError) =>
  onSnapshot(query(eventsCol, where('status', '==', 'pending')), (s) => cb(newestFirst(fromSnap(s))), onError)

export const watchMyEvents = (uid, cb, onError) =>
  onSnapshot(query(eventsCol, where('organizerId', '==', uid)), (s) => cb(newestFirst(fromSnap(s))), onError)

export const watchEvent = (id, cb, onError) =>
  onSnapshot(doc(db, 'events', id), (snap) => cb(snap.exists() ? { id: snap.id, ...snap.data() } : null), onError)

// ---- Organizer: create / edit / delete (UC5) ----
const eventFields = (form) => ({
  title: form.title.trim(),
  category: form.category,
  startsAt: form.datetime,
  venue: form.venue.trim(),
  city: form.city.trim(),
  // Without a deadline, tickets can be cancelled until the event starts.
  cancelUntil: Timestamp.fromDate(new Date(form.cancelUntil || form.datetime)),
  description: form.description.trim(),
  capacity: Math.round(Number(form.capacity)),
  price: Math.max(0, Math.round(Number(form.price) * 100) / 100 || 0),
})

/** Create an event (status "pending" until an admin approves it — UC9). */
export async function submitEvent(user, form) {
  const poster = form.posterFile ? await uploadPoster(user.uid, form.posterFile) : { posterUrl: null, posterPath: null }
  try {
    return await addDoc(eventsCol, {
      ...eventFields(form),
      ...poster,
      organizerId: user.uid,
      organizerName: user.name,
      organization: user.organization || null,
      status: 'pending',
      createdAt: serverTimestamp(),
    })
  } catch (err) {
    await deletePoster(poster.posterPath) // don't leave an orphaned upload behind
    throw err
  }
}

/**
 * Edit an event. A new poster replaces the old one; `removePoster` clears it.
 * Editing a rejected event sends it back to review.
 */
export async function updateEvent(user, event, form) {
  let poster = {}
  if (form.posterFile) poster = await uploadPoster(user.uid, form.posterFile)
  else if (form.removePoster) poster = { posterUrl: null, posterPath: null }

  const resubmit = event.status === 'rejected'
  try {
    await updateDoc(doc(db, 'events', event.id), {
      ...eventFields(form),
      ...poster,
      ...(resubmit ? { status: 'pending', rejectionReason: null } : {}),
      updatedAt: serverTimestamp(),
    })
  } catch (err) {
    if (poster.posterPath) await deletePoster(poster.posterPath)
    throw err
  }
  if ('posterPath' in poster && event.posterPath && event.posterPath !== poster.posterPath) await deletePoster(event.posterPath)
  return { resubmitted: resubmit }
}

/** Delete an event together with its ticket types, discount codes and poster. */
export async function deleteEvent(user, event) {
  const [types, codes] = await Promise.all([
    getDocs(query(collection(db, 'ticketTypes'), where('eventId', '==', event.id))),
    getDocs(
      query(collection(db, 'discountCodes'), where('eventId', '==', event.id), where('organizerId', '==', event.organizerId ?? user.uid)),
    ),
  ])
  // Buyers still need the event for their tickets, so it can only be cancelled.
  if (types.docs.some((d) => d.data().sold > 0)) throw new Error('People have tickets for this event. Cancel it instead of deleting it.')
  const batch = writeBatch(db)
  types.docs.forEach((d) => batch.delete(d.ref))
  codes.docs.forEach((d) => batch.delete(d.ref))
  batch.delete(doc(db, 'events', event.id))
  await batch.commit()
  await deletePoster(event.posterPath)
}

// ---- Cancel a live event (UC8), or remove it as an admin ----
const CHUNK = 200

/** Cancel every valid ticket of a cancelled event, in batches. Safe to run again if it was interrupted. */
export async function cancelEventTickets(event) {
  const valid = query(
    collection(db, 'tickets'),
    where('eventId', '==', event.id),
    where('organizerId', '==', event.organizerId),
    where('status', '==', 'valid'),
    limit(CHUNK),
  )
  let failures = 0
  for (;;) {
    const { docs } = await getDocs(valid)
    if (docs.length === 0) return
    const batch = writeBatch(db)
    docs.forEach((d) => batch.update(d.ref, { status: 'cancelled', cancelledBy: 'event', cancelledAt: serverTimestamp() }))
    try {
      await batch.commit()
    } catch (err) {
      // The email function cancels tickets too; if it got to one of these first, look again.
      if (++failures === 3) throw err
    }
  }
}

/** Close the event first, so nobody can buy while its tickets are being cancelled. */
export async function cancelEvent(user, event, reason) {
  const batch = writeBatch(db)
  batch.update(doc(db, 'events', event.id), {
    status: 'cancelled',
    cancelReason: reason,
    cancelledBy: user.uid,
    cancelledAt: serverTimestamp(),
  })
  if (user.role === 'admin')
    batch.set(auditRef(), {
      type: 'remove',
      text: `Removed “${event.title}”: ${reason}`,
      actorId: user.uid,
      actorName: user.name,
      createdAt: serverTimestamp(),
    })
  await batch.commit()
  await cancelEventTickets(event)
}

/** Keep the event's "from" price (shown on Discover) in step with its cheapest ticket type on sale. */
export function syncEventPrice(eventId, types) {
  const onSale = types.filter((t) => t.active)
  if (onSale.length === 0) return Promise.resolve()
  return updateDoc(doc(db, 'events', eventId), {
    price: Math.min(...onSale.map((t) => t.price)),
    updatedAt: serverTimestamp(),
  })
}

// ---- Admin (UC9 review) ----
export function reviewEvent(admin, event, decision, reason) {
  const batch = writeBatch(db)
  batch.update(doc(db, 'events', event.id), {
    status: decision,
    reviewedAt: serverTimestamp(),
    reviewedBy: admin.uid,
    ...(decision === 'rejected' ? { rejectionReason: reason } : {}),
  })
  batch.set(auditRef(), {
    type: decision === 'approved' ? 'approve' : 'reject',
    text:
      decision === 'approved'
        ? `Approved “${event.title}” (${event.organization || event.organizerName})`
        : `Rejected “${event.title}”: ${reason}`,
    actorId: admin.uid,
    actorName: admin.name,
    createdAt: serverTimestamp(),
  })
  return batch.commit()
}
