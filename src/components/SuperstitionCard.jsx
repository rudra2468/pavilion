import { useEffect, useRef, useState } from 'react'
import { Coffee, Sparkles } from 'lucide-react'
import AdBanner from './AdBanner.jsx'
import PartnerButton from './PartnerButton.jsx'
import { askAI } from '../utils/askAI.js'
import { presetRituals, toMatchState } from '../data/matchTimeline.js'

// Search links only: no partner API, no cart pre-fill.
const orderLinks = [
  ['Swiggy', 'https://www.swiggy.com/search?query=chai'],
  ['Zomato', 'https://www.zomato.com/mumbai/delivery/dish-chai'],
]

export default function SuperstitionCard({ match, step }) {
  const [ritual, setRitual] = useState('')
  const [custom, setCustom] = useState('')
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const request = useRef(0)

  // A verdict belongs to one moment in the match.
  useEffect(() => {
    request.current++
    setResult(null)
    setBusy(false)
  }, [step.id])

  const judge = async (value) => {
    if (!value.trim()) return
    const id = ++request.current
    setRitual(value)
    setBusy(true)
    setResult(null)
    const data = await askAI('superstition', toMatchState(match, step), value.trim())
    if (id !== request.current) return
    setResult(data)
    setBusy(false)
  }

  const showSnack = step.phase === 'STRATEGIC_TIMEOUT' || result?.suggestSnackReset
  const jinx = result?.verdict === 'JINX ALERT'

  return (
    <>
      {showSnack && (
        <section className="card anim-in !border-amber-500/50 !bg-amber-950/40" data-testid="snack">
          <h2 className="flex items-center gap-2 font-bold text-amber-400"><Coffee size={18} /> Timeout Chai & Snack Reset</h2>
          <p className="mt-1 text-sm">Couch combo: 2 cutting chai + 1 plate samosa. Stretch while it's on the way.</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {orderLinks.map(([name, href]) => <PartnerButton key={name} id={name.toLowerCase()} name={name} href={href} />)}
          </div>
          <a className="btn mt-2 w-full" href={orderLinks[0][1]} target="_blank" rel="noreferrer">🎁 Send chai to Dad in Mumbai</a>
          <p className="mt-2 text-xs text-gray-400">Opens the delivery app's search. Pick the shop and address there.</p>
          <AdBanner />
        </section>
      )}
      <section className="card">
        <h2 className="mb-3 flex items-center gap-2 font-bold"><Sparkles size={18} className="text-amber-400" /> SuperstitionLab</h2>
        <div className="grid grid-cols-2 gap-2">
          {presetRituals.map((r) => (
            <button key={r} onClick={() => judge(r)} aria-pressed={ritual === r}
              className={`btn py-1 !text-xs ${ritual === r ? 'ring-1 ring-amber-400' : ''}`}>{r}</button>
          ))}
        </div>
        <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); judge(custom) }}>
          <input value={custom} onChange={(e) => setCustom(e.target.value)} maxLength={80} aria-label="Your ritual"
            placeholder="Or your own ritual…" className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-white/10 bg-black/30 px-3 text-base" />
          <button className="btn">Judge</button>
        </form>
        <div aria-live="polite">
          {busy && <p className="mt-3 animate-pulse text-sm text-gray-400">Consulting the cricket gods…</p>}
          {result && (
            <div className={`anim-in mt-3 rounded-xl p-3 ${jinx ? 'bg-rose-500/15' : 'bg-emerald-500/15'}`} data-testid="verdict">
              <p className={`font-black ${jinx ? 'text-rose-400' : 'text-emerald-400'}`}>{jinx ? '🧿' : '🍀'} {result.verdict}</p>
              <p className="mt-1 text-sm">{result.roast}</p>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
