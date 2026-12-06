import { useCallback, useEffect, useState } from 'react'
import { deleteField, doc, FieldPath, onSnapshot, setDoc, updateDoc } from 'firebase/firestore'
import { db } from './firebase.js'

const EMPTY = { name: '', picks: {}, reached: {} }
const KEY = 'pavilion:data'
const readLocal = () => { try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY)) } } catch { return EMPTY } }
const isMap = (v) => v && typeof v === 'object' && !Array.isArray(v)
const merge = (a, b) => Object.fromEntries(
  [...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, !(k in b) ? a[k] : isMap(a[k]) && isMap(b[k]) ? merge(a[k], b[k]) : b[k]]),
)

// Signed in: Firestore users/{uid}. Signed out: this browser only.
// With `isolate` (the shared demo login) progress lives only in this page load, so every reviewer starts fresh.
export function useUserData(user, isolate = false) {
  const uid = user?.uid
  const [state, setState] = useState({ owner: undefined, data: EMPTY })
  const [syncError, setSyncError] = useState('')
  const ref = uid && !isolate ? doc(db, 'users', uid) : null
  const failed = () => setSyncError('Could not sync. Check your connection and Firestore rules.')

  useEffect(() => {
    setSyncError('')
    if (!uid) { setState({ owner: null, data: readLocal() }); return }
    if (isolate) { setState({ owner: uid, data: EMPTY }); return }
    return onSnapshot(doc(db, 'users', uid),
      (snap) => setState({ owner: uid, data: { ...EMPTY, ...snap.data() } }),
      () => { failed(); setState({ owner: uid, data: EMPTY }) })
  }, [uid, isolate])

  const change = useCallback((fn) => {
    setState((s) => {
      const data = fn(s.data)
      if (!s.owner) { try { localStorage.setItem(KEY, JSON.stringify(data)) } catch { /* private mode */ } }
      return { ...s, data }
    })
  }, [])

  return {
    data: state.data,
    loaded: state.owner === (uid ?? null),
    syncError,
    update: (patch) => {
      change((d) => merge(d, patch))
      if (ref) setDoc(ref, patch, { merge: true }).catch(failed)
    },
    restart: (id) => {
      change((d) => {
        const { [id]: _p, ...picks } = d.picks
        const { [id]: _r, ...reached } = d.reached
        return { ...d, picks, reached }
      })
      if (ref) updateDoc(ref, new FieldPath('picks', id), deleteField(), new FieldPath('reached', id), deleteField()).catch(failed)
    },
    erase: async () => {
      change(() => EMPTY)
      try { localStorage.removeItem(KEY) } catch { /* private mode */ }
      if (ref) await setDoc(ref, EMPTY).catch(failed)
    },
  }
}
