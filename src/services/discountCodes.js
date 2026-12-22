import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../firebase'

// UC6 — discount codes live in a top-level `discountCodes` collection.
// The document id is `${eventId}_${CODE}`, which makes each code unique per event.
const col = collection(db, 'discountCodes')

export const CODE_PATTERN = /^[A-Z0-9_-]{3,20}$/
export const normalizeCode = (code) => code.trim().toUpperCase()

export const watchDiscountCodes = (user, eventId, cb, onError) =>
  onSnapshot(
    // organizerId filter is required: security rules only let owners read their own codes.
    query(col, where('eventId', '==', eventId), where('organizerId', '==', user.uid)),
    (s) =>
      cb(
        s.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0)),
      ),
    onError,
  )

export function addDiscountCode(user, event, { code, percent, maxUses, expires }) {
  const normalized = normalizeCode(code)
  return setDoc(doc(db, 'discountCodes', `${event.id}_${normalized}`), {
    eventId: event.id,
    organizerId: user.uid,
    code: normalized,
    percent: Math.round(Number(percent)),
    maxUses: maxUses ? Math.round(Number(maxUses)) : null,
    // Valid through the end of the chosen day.
    expiresAt: expires ? Timestamp.fromDate(new Date(`${expires}T23:59:59`)) : null,
    used: 0,
    active: true,
    createdAt: serverTimestamp(),
  })
}

export const setDiscountCodeActive = (id, active) =>
  updateDoc(doc(db, 'discountCodes', id), { active, updatedAt: serverTimestamp() })

export const deleteDiscountCode = (id) => deleteDoc(doc(db, 'discountCodes', id))
