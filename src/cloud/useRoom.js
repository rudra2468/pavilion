import { useEffect, useRef, useState } from 'react'
import { addDoc, collection, doc, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from './firebase.js'

const BEAT = 20_000
const newId = () => Math.random().toString(36).slice(2, 12)
// One id per tab, so two tabs or two phones on the same account both show up.
const deviceId = (() => {
  try {
    const id = sessionStorage.getItem('pavilion:device') || newId()
    sessionStorage.setItem('pavilion:device', id)
    return id
  } catch { return newId() }
})()

export const roomId = () => (new URLSearchParams(location.search).get('room') || 'couch').replace(/[^a-z0-9-]/gi, '').slice(0, 30) || 'couch'

export function useRoom(user, name, onReaction, side) {
  const uid = user?.uid
  const [members, setMembers] = useState([])
  const [error, setError] = useState('')
  const handler = useRef(onReaction)
  handler.current = onReaction
  const room = roomId()
  const label = (name.trim() || 'Fan').slice(0, 20)
  // `side` is "<matchId>:bat" or "<matchId>:bowl", or empty before a pick.
  const mySide = useRef(side)
  mySide.current = side
  const write = useRef(null)

  useEffect(() => {
    if (!uid) return
    const fail = () => setError('Room is unavailable. Check your connection.')
    const me = doc(db, 'rooms', room, 'members', deviceId)
    const beat = () => setDoc(me, { uid, name: label, seen: serverTimestamp(), ...(mySide.current && { side: mySide.current }) }).catch(fail)
    write.current = beat
    beat()
    let all = []
    const show = () => setMembers(all.filter((m) => Date.now() - m.at < BEAT * 3))
    const timer = setInterval(() => { beat(); show() }, BEAT)
    const stopMembers = onSnapshot(collection(db, 'rooms', room, 'members'), (snap) => {
      all = snap.docs.map((d) => {
        const m = d.data({ serverTimestamps: 'estimate' })
        return { id: d.id, name: m.name, side: m.side, you: d.id === deviceId, at: m.seen?.toMillis() ?? 0 }
      })
      show()
    }, fail)
    let first = true
    const latest = query(collection(db, 'rooms', room, 'reactions'), orderBy('at', 'desc'), limit(5))
    const stopReactions = onSnapshot(latest, (snap) => {
      // Skip history on join and our own taps, which already animated.
      if (!first) snap.docChanges().filter((c) => c.type === 'added').forEach((c) => {
        const r = c.doc.data()
        if (r.device !== deviceId) handler.current(r.type, r.from)
      })
      if (!snap.metadata.fromCache) first = false
    }, fail)
    return () => { clearInterval(timer); stopMembers(); stopReactions() }
  }, [uid, room, label])

  useEffect(() => { if (side) write.current?.() }, [side])

  const send = (type) => uid && addDoc(collection(db, 'rooms', room, 'reactions'),
    { uid, device: deviceId, type, from: label, at: serverTimestamp() }).catch(() => setError('Reaction not sent.'))

  return { members, send, error, room }
}
