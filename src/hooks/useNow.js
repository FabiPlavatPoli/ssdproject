import { useEffect, useState } from 'react'

/** The current time, refreshed every 30 s, so deadlines take effect while a page stays open. */
export function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(timer)
  }, [])
  return now
}
