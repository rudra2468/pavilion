import { useEffect, useState } from 'react'
import { collection, doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from './firebase.js'
import { roomId } from './useRoom.js'

// One score per account per match, shared with everyone in the room.
export function useLeaderboard(user, matchId, name, points, answered) {
  const uid = user?.uid
  const [rows, setRows] = useState([])
  const [error, setError] = useState('')
  const room = roomId()
  const label = (name.trim() || 'Fan').slice(0, 20)

  useEffect(() => {
    if (!uid || !answered) return
    setDoc(doc(db, 'rooms', room, 'scores', `${matchId}_${uid}`), { uid, match: matchId, name: label, points, at: serverTimestamp() })
      .catch(() => setError('Your score could not be shared. Check the Firestore rules.'))
  }, [uid, room, matchId, label, points, answered])

  useEffect(() => {
    if (!uid) return
    return onSnapshot(collection(db, 'rooms', room, 'scores'), (snap) => {
      setRows(snap.docs.map((d) => d.data()).filter((r) => r.match === matchId).sort((a, b) => b.points - a.points))
    }, () => setError('Leaderboard unavailable. Check the Firestore rules.'))
  }, [uid, room, matchId])

  return { rows: uid ? rows : [{ uid: 'you', name: label, points }], error }
}
