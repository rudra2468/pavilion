import { useEffect, useState } from 'react'

// useState that survives reloads. Falls back to memory if storage is blocked.
export function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem(`pavilion:${key}`)) ?? initial } catch { return initial }
  })
  useEffect(() => {
    try { localStorage.setItem(`pavilion:${key}`, JSON.stringify(value)) } catch { /* private mode */ }
  }, [key, value])
  return [value, setValue]
}
