// Shared helpers for tests that run against the Firebase emulators.
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../src/firebase'

const REST = 'http://127.0.0.1:8080/v1/projects/demo-ssd/databases/(default)/documents'
const PASSWORD = 'test-only-password'

const encode = (v) =>
  v === null ? { nullValue: null }
  : typeof v === 'boolean' ? { booleanValue: v }
  : v instanceof Date ? { timestampValue: v.toISOString() }
  : Number.isInteger(v) ? { integerValue: v }
  : typeof v === 'number' ? { doubleValue: v }
  : { stringValue: v }

/** Write as the emulator's owner, bypassing the rules (test setup only). */
export async function seed(path, data) {
  const res = await fetch(`${REST}/${path}`, {
    method: 'PATCH',
    headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, encode(v)])) }),
  })
  if (!res.ok) throw new Error(await res.text())
}

/** Create accounts from { name: role } and return `as(name)`, which signs in and returns the user. */
export async function accounts(prefix, roles) {
  const people = {}
  for (const [name, role] of Object.entries(roles)) {
    const email = `${prefix}-${name}@example.test`
    const { user } = await createUserWithEmailAndPassword(auth, email, PASSWORD)
    people[name] = { uid: user.uid, name, email, role }
    await seed(`users/${user.uid}`, { name, email, role, organization: null, blocked: false })
  }
  const as = async (name) => {
    await signInWithEmailAndPassword(auth, people[name].email, PASSWORD)
    return people[name]
  }
  return { as, people }
}
