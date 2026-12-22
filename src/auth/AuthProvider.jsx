import { useCallback, useEffect, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth'
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db, googleProvider } from '../firebase'
import { AuthContext } from './context'

/*
 * Authentication with Firebase Auth (email/password + Google).
 * Each account has a profile document at users/{uid} holding its role:
 *   { name, email, role: 'attendee' | 'organizer' | 'admin', organization, phone, blocked, createdAt }
 * The profile is watched live, so role changes and blocks by an admin apply immediately.
 */

const blockedError = () => Object.assign(new Error('blocked'), { code: 'auth/account-blocked' })

async function createProfile(firebaseUser, { name, role, organization, phone }) {
  const profile = {
    name: name || firebaseUser.displayName || firebaseUser.email.split('@')[0],
    email: firebaseUser.email,
    role: role === 'organizer' ? 'organizer' : 'attendee', // admins are promoted by another admin
    organization: role === 'organizer' ? organization?.trim() || null : null,
    phone: role === 'organizer' ? phone?.trim() || null : null,
    blocked: false,
    createdAt: serverTimestamp(),
  }
  await setDoc(doc(db, 'users', firebaseUser.uid), profile)
  return profile
}

export default function AuthProvider({ children }) {
  const [authUser, setAuthUser] = useState(undefined) // undefined = not resolved yet
  const [profile, setProfile] = useState(null)
  const [profileLoading, setProfileLoading] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(
    () =>
      onAuthStateChanged(auth, (fu) => {
        setAuthUser(fu)
        if (fu) setProfileLoading(true)
        else {
          setProfile(null)
          setProfileLoading(false)
        }
      }),
    [],
  )

  // Live profile (role / blocked) for the signed-in account.
  useEffect(() => {
    if (!authUser) return
    return onSnapshot(
      doc(db, 'users', authUser.uid),
      (snap) => {
        if (!snap.exists()) {
          // Profile is being created (first sign-up) — wait for it.
          setProfile(null)
          return
        }
        const data = snap.data()
        if (data.blocked) {
          setNotice('This account has been blocked by an administrator.')
          setProfile(null)
          setProfileLoading(false)
          firebaseSignOut(auth)
          return
        }
        setProfile({ uid: authUser.uid, ...data })
        setProfileLoading(false)
      },
      () => {
        setProfile(null)
        setProfileLoading(false)
      },
    )
  }, [authUser])

  const ensureNotBlocked = useCallback(async (uid) => {
    const snap = await getDoc(doc(db, 'users', uid))
    if (snap.exists() && snap.data().blocked) {
      await firebaseSignOut(auth)
      throw blockedError()
    }
    return snap
  }, [])

  const register = useCallback(async ({ name, email, password, role, organization, phone }) => {
    setNotice('')
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password)
    try {
      await updateProfile(cred.user, { displayName: name.trim() })
      return await createProfile(cred.user, { name: name.trim(), role, organization, phone })
    } catch (err) {
      await firebaseSignOut(auth) // don't leave a half-created session behind
      throw err
    }
  }, [])

  const signIn = useCallback(
    async ({ email, password }) => {
      setNotice('')
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password)
      const snap = await ensureNotBlocked(cred.user.uid)
      return snap.exists() ? snap.data() : createProfile(cred.user, { role: 'attendee' })
    },
    [ensureNotBlocked],
  )

  /** Google sign-in. A first-time Google user gets a profile with the chosen role. */
  const signInWithGoogle = useCallback(
    async ({ role = 'attendee', organization, phone } = {}) => {
      setNotice('')
      const cred = await signInWithPopup(auth, googleProvider)
      const snap = await ensureNotBlocked(cred.user.uid)
      return snap.exists() ? snap.data() : createProfile(cred.user, { role, organization, phone })
    },
    [ensureNotBlocked],
  )

  const signOut = useCallback(() => firebaseSignOut(auth), [])

  const loading = authUser === undefined || profileLoading
  const user = authUser && profile ? { ...profile, uid: authUser.uid, email: authUser.email } : null

  const value = { user, loading, notice, clearNotice: () => setNotice(''), register, signIn, signInWithGoogle, signOut }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
