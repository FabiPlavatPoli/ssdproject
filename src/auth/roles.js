export const ROLES = ['attendee', 'organizer', 'admin']

/** Where each role lands after signing in. */
export const ROLE_HOME = { attendee: '/', organizer: '/organizer', admin: '/admin' }

/** Friendly messages for Firebase Auth error codes. */
export function authErrorMessage(err) {
  switch (err?.code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-login-credentials':
      return 'Incorrect email or password.'
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.'
    case 'auth/weak-password':
      return 'Choose a stronger password (at least 8 characters).'
    case 'auth/invalid-email':
      return 'Enter a valid email address.'
    case 'auth/too-many-requests':
      return 'Too many attempts. Wait a moment and try again.'
    case 'auth/network-request-failed':
      return 'Network error. Check your connection and try again.'
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Google sign-in was cancelled.'
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google sign-in window. Allow pop-ups and try again.'
    case 'auth/operation-not-allowed':
      return 'This sign-in method isn’t enabled yet for this site.'
    case 'auth/account-blocked':
      return 'This account has been blocked by an administrator.'
    case 'permission-denied':
      return 'You don’t have permission to do that.'
    default:
      return err?.message || 'Something went wrong. Please try again.'
  }
}
