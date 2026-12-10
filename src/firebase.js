// Firebase setup. These web config values are not secrets: they identify the project and are
// always shipped to the browser. Access is controlled by Firebase Security Rules, not by hiding them.
import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: 'AIzaSyBLZID0fDNtC9_1jeBYwmA6Mj2ra5A55lE',
  authDomain: 'proiectssd.firebaseapp.com',
  projectId: 'proiectssd',
  storageBucket: 'proiectssd.firebasestorage.app',
  messagingSenderId: '56140022396',
  appId: '1:56140022396:web:5e7a1d4d0b5823f3a2bff9',
  measurementId: 'G-0S9VPH0P2S',
}

export const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
export const storage = getStorage(app)
export const googleProvider = new GoogleAuthProvider()
googleProvider.setCustomParameters({ prompt: 'select_account' })

// Analytics is loaded lazily (separate chunk) so it doesn't slow down the first page load,
// and only where the browser supports it.
export const analyticsPromise = import('firebase/analytics')
  .then(({ getAnalytics, isSupported }) => isSupported().then((ok) => (ok ? getAnalytics(app) : null)))
  .catch(() => null)
