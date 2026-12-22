import { collection, deleteDoc, doc, onSnapshot, query, serverTimestamp, setDoc, where } from 'firebase/firestore'
import { db } from '../firebase'

/*
 * UC4: waiting list. The id is `${ticketTypeId}_${uid}`, so a user can only queue once per ticket type.
 * Queue order is `createdAt`. When a ticket is freed, the email function (UC13) should take the oldest
 * 'waiting' entry and set { status: 'notified', claimUntil: now + 24h }; My tickets already shows that state.
 */
const entryRef = (typeId, uid) => doc(db, 'waitlist', `${typeId}_${uid}`)

export const watchMyWaitlist = (uid, cb, onError) =>
  onSnapshot(
    query(collection(db, 'waitlist'), where('userId', '==', uid)),
    (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  )

export const joinWaitlist = (user, event, type) =>
  setDoc(entryRef(type.id, user.uid), {
    userId: user.uid,
    userName: user.name,
    userEmail: user.email,
    eventId: event.id,
    eventTitle: event.title,
    eventStartsAt: event.startsAt,
    eventVenue: event.venue,
    eventPosterUrl: event.posterUrl ?? null,
    eventCategory: event.category,
    organizerId: event.organizerId,
    ticketTypeId: type.id,
    ticketTypeName: type.name,
    status: 'waiting',
    createdAt: serverTimestamp(),
  })

export const leaveWaitlist = (typeId, uid) => deleteDoc(entryRef(typeId, uid))
