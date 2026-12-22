import { runTransaction } from 'firebase/firestore'
import { db } from '../firebase'

/**
 * runTransaction, plus one more try after "permission-denied". When someone else changes the same document
 * first, the rules refuse our now outdated write before Firestore reports the conflict. Reading again gives
 * the real reason ("sold out", "already checked in"). A write that is truly forbidden is refused again.
 */
export async function transact(work) {
  try {
    return await runTransaction(db, work)
  } catch (err) {
    if (err?.code !== 'permission-denied') throw err
    return runTransaction(db, work)
  }
}
