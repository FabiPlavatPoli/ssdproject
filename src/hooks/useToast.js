import { useCallback, useEffect, useRef, useState } from 'react'

export function useToast(duration = 3500) {
  const [toast, setToast] = useState({ message: '', visible: false, tone: 'success' })
  const timer = useRef(null)

  const showToast = useCallback(
    (message, tone = 'success') => {
      setToast({ message, visible: true, tone })
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setToast((t) => ({ ...t, visible: false })), duration)
    },
    [duration],
  )

  useEffect(() => () => clearTimeout(timer.current), [])

  return [toast, showToast]
}
