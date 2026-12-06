import { useState } from 'react'
import AccountPanel from '../components/AccountPanel.jsx'
import InstallPanel from '../components/InstallPanel.jsx'
import { score } from '../utils/predictions.js'

export default function YouView({ account, syncError, match, name, setName, demo, setDemo, picks, reached, onAbout, onReset }) {
  const { done, correct, points } = score(match.timeline, picks, reached)
  const [draft, setDraft] = useState(null)
  const save = () => { if (draft !== null) setName(draft.trim()); setDraft(null) }
  const [confirming, setConfirming] = useState(false)
  return (
    <>
      <AccountPanel account={account} syncError={syncError} />
      <section className="card">
        <label className="block font-bold" htmlFor="name">Your name</label>
        <p className="text-xs text-gray-500">Shown to others in your CouchSync room.</p>
        <input id="name" value={draft ?? name} maxLength={20} onChange={(e) => setDraft(e.target.value)} onBlur={save}
          onKeyDown={(e) => e.key === 'Enter' && save()} placeholder="Add a name"
          className="mt-2 min-h-[44px] w-full rounded-xl border border-white/10 bg-black/30 px-3" />
        <p className="mt-3 text-sm text-gray-300">{match.title}: {points} points, {correct} of {done.length} calls right.</p>
      </section>
      <InstallPanel />
      <section className="card space-y-2">
        <h2 className="font-bold">Settings</h2>
        <label className="flex min-h-[44px] items-center justify-between text-sm">
          Show demo controls
          <input type="checkbox" className="h-5 w-5 accent-emerald-500" checked={demo} onChange={(e) => setDemo(e.target.checked)} />
        </label>
        <button className="btn w-full" onClick={onAbout}>About and privacy</button>
        <button className="btn w-full text-rose-400" onClick={() => { if (confirming) onReset(); setConfirming(!confirming) }}>
          {confirming ? 'Tap again to erase everything' : 'Erase my data'}
        </button>
      </section>
    </>
  )
}
