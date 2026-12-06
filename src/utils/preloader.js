import { useEffect, useState } from 'react'

const MIN_MS = 1600

// Keeps the index.html preloader up until the app is ready (and long enough to be seen).
export function usePreloader(ready) {
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!ready) return
    const wait = setTimeout(() => {
      const el = document.getElementById('preloader')
      el?.classList.add('done')
      setTimeout(() => el?.remove(), 400)
      setDone(true)
    }, Math.max(0, MIN_MS - performance.now()))
    return () => clearTimeout(wait)
  }, [ready])
  // If sign-in or sync hangs, don't trap the user behind the animation.
  useEffect(() => {
    const giveUp = setTimeout(() => document.getElementById('preloader')?.remove(), 8000)
    return () => clearTimeout(giveUp)
  }, [])
  return done
}
