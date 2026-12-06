import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, Link, Users } from 'lucide-react'
import { roomId, useRoom } from '../cloud/useRoom.js'
import { useStored } from '../utils/store.js'
import TeamSides from './TeamSides.jsx'

const KEY = 'pavilion:couchsync'
const members = ['Dad • Mumbai', 'Aarav • Bengaluru', 'Rohan • Pune']
const taps = {
  clap: { emoji: '👏', label: 'Stadium Clap', color: '#10B981', buzz: [30] },
  squeeze: { emoji: '😬', label: 'Nail Biter', color: '#F59E0B', buzz: [80, 40, 80] },
  hype: { emoji: '🔥', label: 'Hype Wave', color: '#E11D48', buzz: [40, 30, 40, 30, 40] },
}

export default function CouchSyncCard({ match, surge, name, user }) {
  const [bursts, setBursts] = useState([])
  const [last, setLast] = useState('')
  const [copied, setCopied] = useState('')
  const timers = useRef(new Set())

  const burst = useCallback((type, from) => {
    if (!Object.hasOwn(taps, type)) return
    const id = `${Date.now()}-${Math.random()}`
    setBursts((b) => [...b.slice(-7), { id, type, x: 15 + Math.random() * 70 }])
    setLast(`${from} sent ${taps[type].label}`)
    navigator.vibrate?.(taps[type].buzz)
    const t = setTimeout(() => {
      setBursts((b) => b.filter((x) => x.id !== id))
      timers.current.delete(t)
    }, 1800)
    timers.current.add(t)
  }, [])

  const [sides, setSides] = useStored('sides', {})
  const pick = sides[match.id]
  const room = useRoom(user, name, burst, pick ? `${match.id}:${pick}` : '')

  useEffect(() => {
    if (user) return
    const onStorage = (e) => {
      if (e.key !== KEY || !e.newValue) return
      try {
        const { type, from } = JSON.parse(e.newValue)
        burst(type, String(from || 'Your other tab').slice(0, 20))
      } catch { /* ignore bad data */ }
    }
    window.addEventListener('storage', onStorage)
    const pending = timers.current
    return () => {
      window.removeEventListener('storage', onStorage)
      pending.forEach(clearTimeout)
    }
  }, [burst, user])

  const send = (type) => {
    burst(type, 'You')
    if (user) { room.send(type); return }
    try { localStorage.setItem(KEY, JSON.stringify({ type, from: name.trim(), at: Date.now(), n: Math.random() })) } catch { /* private mode */ }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${location.origin}${location.pathname}?room=${roomId()}`)
      setCopied('Link copied')
    } catch {
      setCopied('Copy the address bar instead')
    }
  }

  return (
    <section className="card">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-bold"><Users size={18} className="text-emerald-400" /> CouchSync</h2>
        <button className="btn" onClick={copy}>{copied === 'Link copied' ? <Check size={16} /> : <Link size={16} />}{copied || 'Copy Invite Link'}</button>
      </div>
      <ul className="mb-3 flex flex-wrap gap-2">
        {(user ? room.members.map((m) => ({ id: m.id, label: m.you ? `${m.name} (you)` : m.name })) : members.map((m) => ({ id: m, label: m }))).map((m) => (
          <li key={m.id} className="flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-xs">
            <span className={`h-2 w-2 rounded-full bg-emerald-400 ${surge ? 'animate-ping' : 'animate-pulse'}`} />{m.label}
          </li>
        ))}
      </ul>
      <TeamSides match={match} pick={pick} members={user ? room.members : null} onPick={(side) => setSides({ ...sides, [match.id]: side })} />
      <div className="grid grid-cols-3 gap-2">
        {Object.entries(taps).map(([type, t]) => (
          <button key={type} onClick={() => send(type)} className={`btn h-20 flex-col ${surge ? 'anim-crunch' : ''}`}>
            <span className="text-2xl" aria-hidden>{t.emoji}</span>
            <span className="text-xs">{t.label}</span>
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-gray-500" aria-live="polite">{room.error || last || (user ? 'Live room. Anyone signed in with this link can join.' : 'Sample room. Taps sync between tabs in this browser.')}</p>
      <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden>
        {bursts.map((b) => (
          <div key={b.id} className="absolute bottom-32" style={{ left: `${b.x}%` }}>
            <span className="anim-ripple absolute h-16 w-16 rounded-full" style={{ background: taps[b.type].color }} />
            <span className="anim-float relative block text-5xl">{taps[b.type].emoji}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
