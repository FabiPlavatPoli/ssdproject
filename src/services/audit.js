import { collection, doc, limit, onSnapshot, orderBy, query } from 'firebase/firestore'
import { db } from '../firebase'

const auditCol = collection(db, 'auditLogs')

/** A new, empty audit-log document reference (used inside batched writes). */
export const auditRef = () => doc(auditCol)

export const watchAuditLog = (cb, onError) =>
  onSnapshot(
    query(auditCol, orderBy('createdAt', 'desc'), limit(50)),
    (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  )
