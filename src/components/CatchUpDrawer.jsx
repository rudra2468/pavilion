import { useEffect, useState } from 'react'
import { History, Sunrise, X } from 'lucide-react'
import { askAI } from '../utils/askAI.js'
import { toMatchState } from '../data/matchTimeline.js'

export default function CatchUpDrawer({ match, step, onClose }) {
  const [result, setResult] = useState(null)

  useEffect(() => {
    let live = true
    setResult(null)
    askAI('catchup', toMatchState(match, step)).then((d) => live && setResult(d))
    return () => { live = false }
  }, [match, step])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/70" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="30-second catch-up" onClick={(e) => e.stopPropagation()}
        className="anim-in max-h-[85vh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-white/10 bg-[#111827] p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">30-second catch-up</h2>
          <button autoFocus className="btn w-11" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        {!result ? (
          <div className="space-y-3" aria-live="polite" aria-label="Loading">
            {[1, 2, 3].map((i) => <div key={i} className="h-10 animate-pulse rounded-lg bg-white/5" />)}
          </div>
        ) : (
          <div className="anim-in space-y-3">
            <ul className="space-y-2">
              {result.bullets.map((b, i) => (
                <li key={i} className="flex gap-3 text-sm"><span className="font-bold text-[#E11D48]">{i + 1}</span>{b}</li>
              ))}
            </ul>
            {result.dejaVuMatch && <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
              <p className="mb-1 flex items-center gap-2 text-sm font-bold text-amber-400"><History size={16} /> DejaVu: a famous chase</p>
              <p className="text-sm">{result.dejaVuMatch}</p>
            </div>}
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
              <p className="mb-1 flex items-center gap-2 text-sm font-bold text-emerald-400"><Sunrise size={16} /> Comeback path</p>
              <p className="text-sm">{result.comebackPath}</p>
            </div>
            <p className="text-xs text-gray-500">{result.source === 'gemini' ? 'Written by Gemini' : 'Offline summary'}</p>
          </div>
        )}
      </div>
    </div>
  )
}
