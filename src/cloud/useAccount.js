import { useCallback, useEffect, useState } from 'react'
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth'
import { auth, cloud } from './firebase.js'

// A dedicated, shared demo account. These values are visible to anyone who opens the site.
const demo = { email: import.meta.env.VITE_DEMO_EMAIL, password: import.meta.env.VITE_DEMO_PASSWORD }
const OPT_OUT = 'pavilion:signed-out'
const store = (fn) => { try { return fn() } catch { return null } }

const messages = {
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/wrong-password': 'Wrong email or password.',
  'auth/user-not-found': 'Wrong email or password.',
  'auth/email-already-in-use': 'That email already has an account. Sign in instead.',
  'auth/weak-password': 'Use at least 6 characters for the password.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/network-request-failed': 'No connection. Check your internet and try again.',
}
const explain = (e) => messages[e.code] ?? `Sign-in failed (${e.code ?? e.message}).`

export function useAccount() {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(!cloud)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!cloud) return
    let tried = false
    return onAuthStateChanged(auth, async (u) => {
      if (!u && !tried && demo.email && demo.password && !store(() => localStorage.getItem(OPT_OUT))) {
        tried = true
        try { await signInWithEmailAndPassword(auth, demo.email, demo.password); return } catch (e) { setError(explain(e)) }
      }
      setUser(u)
      setReady(true)
    })
  }, [])

  const run = useCallback(async (fn) => {
    setError('')
    try { await fn(); return true } catch (e) { setError(explain(e)); return false }
  }, [])

  return {
    user, ready, error,
    isDemo: Boolean(user && demo.email && user.email === demo.email.toLowerCase()),
    demoName: import.meta.env.VITE_DEMO_NAME || '',
    signIn: (email, password) => run(() => signInWithEmailAndPassword(auth, email, password)),
    signUp: (email, password, name) => run(async () => {
      const { user: u } = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(u, { displayName: name })
    }),
    signOut: () => run(async () => {
      store(() => localStorage.setItem(OPT_OUT, '1'))
      await signOut(auth)
    }),
  }
}
