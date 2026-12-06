import { useEffect, useState } from 'react'

// The browser may fire this before React mounts, so capture it at module level.
let deferred = null
const listeners = new Set()
const notify = () => listeners.forEach((f) => f())
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; notify() })
window.addEventListener('appinstalled', () => { deferred = null; notify() })

export function useInstall() {
  const [, rerender] = useState(0)
  useEffect(() => {
    const f = () => rerender((n) => n + 1)
    listeners.add(f)
    f()
    return () => listeners.delete(f)
  }, [])
  return {
    installed: window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true,
    ios: /iphone|ipad|ipod/i.test(navigator.userAgent),
    canPrompt: !!deferred,
    install: async () => {
      if (!deferred) return
      await deferred.prompt()
      deferred = null
      notify()
    },
  }
}
