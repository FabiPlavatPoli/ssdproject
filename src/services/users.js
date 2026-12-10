import { collection, doc, onSnapshot, serverTimestamp, writeBatch } from 'firebase/firestore'
import { db } from '../firebase'
import { auditRef } from './audit'

export const watchUsers = (cb, onError) =>
  onSnapshot(collection(db, 'users'), (s) => cb(s.docs.map((d) => ({ uid: d.id, ...d.data() }))), onError)

function updateWithAudit(admin, target, patch, type, text) {
  const batch = writeBatch(db)
  batch.update(doc(db, 'users', target.uid), { ...patch, updatedAt: serverTimestamp() })
  batch.set(auditRef(), { type, text, actorId: admin.uid, actorName: admin.name, createdAt: serverTimestamp() })
  return batch.commit()
}

const ORDER = ['attendee', 'organizer', 'admin']

export function changeRole(admin, target, role) {
  const promoted = ORDER.indexOf(role) > ORDER.indexOf(target.role)
  return updateWithAudit(admin, target, { role }, 'role', `${promoted ? 'Promoted' : 'Changed'} ${target.name} to ${role}`)
}

export const setBlocked = (admin, target, blocked) =>
  updateWithAudit(admin, target, { blocked }, blocked ? 'block' : 'unblock', `${blocked ? 'Blocked' : 'Unblocked'} ${target.name}`)
