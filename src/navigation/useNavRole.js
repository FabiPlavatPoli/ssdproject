import { useAuth } from '../auth/useAuth'

/** Navigation follows the signed-in account's role (signed-out visitors see the attendee nav). */
export function useNavRole() {
  const { user } = useAuth()
  return { role: user?.role ?? 'attendee' }
}
