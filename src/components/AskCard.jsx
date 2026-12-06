import { useEffect, useRef, useState } from 'react'
import { Mic, Send } from 'lucide-react'
import { askAI } from '../utils/askAI.js'
import { toMatchState } from '../data/matchTimeline.js'

const chips = ['What just happened?', 'Why does the required rate matter?', 'Can they still win?', 'Who is bowling?']
// Speech-to-text uses the browser's own recogniser (Chrome, Edge, Safari). Firefox has none, so the mic hides there.
const Recognition = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)
const voiceErrors = {
  'not-allowed': 'Microphone is blocked. Allow it in your browser settings, or type instead.',
  'service-not-allowed': 'Microphone is blocked. Allow it in your browser settings, or type instead.',
  'no-speech': "Didn't catch that. Tap the mic and try again.",
  'audio-capture': 'No microphone found.',
  network: 'Voice input needs an internet connection.',
  aborted: '',
}
const CHECK_MS = 1100 // long enough to read as a replay check, even when the answer is instant

// Top-down pitch with a bounce-and-hit ball path, like a ball-tracking graphic.
function Pitch({ mode }) {
  return (
    <svg viewBox="0 0 150 44" className="h-11 w-36 shrink-0" aria-hidden>
      <rect x="2" y="6" width="146" height="32" rx="4" fill="#14532D" stroke="#22C55E" strokeOpacity=".5" />
      <path d="M26 6v32M124 6v32" stroke="#fff" strokeOpacity=".5" />
      {[[10, 'M'], [140, 'S']].map(([x]) => [18, 22, 26].map((y) => <rect key={`${x}-${y}`} x={x - 1.5} y={y} width="3" height="2.2" fill="#F8FAFC" />))}
      <path d="M18 14 L82 31 L132 21" fill="none" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" strokeOpacity={mode === 'idle' ? 0.35 : 1}
        strokeDasharray={mode === 'idle' ? '3 4' : undefined} className={mode === 'busy' ? 'anim-trace' : ''} />
      <circle cx="82" cy="31" r="2.6" fill="#fff" opacity={mode === 'idle' ? 0.3 : 1} />
      <circle cx="132" cy="21" r="3.6" fill="#E11D48" stroke="#fff" strokeWidth="1" opacity={mode === 'idle' ? 0.5 : 1} />
    </svg>
  )
}

export default function AskCard({ match, index, step }) {
  const [draft, setDraft] = useState('')
  const [asked, setAsked] = useState('')
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const request = useRef(0)
  const [listening, setListening] = useState(false)
  const [voiceMsg, setVoiceMsg] = useState('')
  const recogniser = useRef(null)
  const heard = useRef('')

  const stopVoice = () => {
    const r = recogniser.current
    if (r) { r.onend = r.onerror = r.onresult = null; r.abort() }
    recogniser.current = null
    setListening(false)
  }
  useEffect(() => stopVoice, [])

  // An answer belongs to one moment of the match.
  useEffect(() => { request.current++; stopVoice(); setAsked(''); setResult(null); setBusy(false) }, [step.id])

  const ask = async (text) => {
    const question = text.trim()
    if (!question) return
    const id = ++request.current
    setAsked(question); setDraft(''); setResult(null); setBusy(true)
    // 1. the current situation, 2. what has already happened, 3. the fan's question.
    const history = match.timeline.slice(0, index + 1).filter((s) => s.id !== 2).map((s) => `${s.overs} ov: ${s.lastBallSummary}`)
    const [data] = await Promise.all([
      askAI('ask', toMatchState(match, step), '', { question, history }),
      new Promise((r) => setTimeout(r, CHECK_MS)),
    ])
    if (id !== request.current) return
    setResult(data); setBusy(false)
  }

  const listen = () => {
    if (listening) { recogniser.current?.stop(); return }
    setVoiceMsg(''); heard.current = ''
    const r = new Recognition()
    r.lang = 'en-IN'
    r.interimResults = true
    r.onresult = (e) => {
      heard.current = [...e.results].map((x) => x[0].transcript).join(' ').trim()
      setDraft(heard.current)
    }
    r.onerror = (e) => { heard.current = ''; setDraft(''); setVoiceMsg(voiceErrors[e.error] ?? 'Voice input failed. Try typing instead.') }
    r.onend = () => {
      const text = heard.current
      recogniser.current = null; heard.current = ''; setListening(false)
      if (text) ask(text)
    }
    recogniser.current = r
    setListening(true)
    try { r.start() } catch { recogniser.current = null; setListening(false); setVoiceMsg('Voice input failed. Try typing instead.') }
  }

  const mode = busy ? 'busy' : result ? 'done' : 'idle'
  return (
    <section className="card overflow-hidden !p-0" data-testid="ask">
      <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-sky-900/50 to-transparent px-4 py-3">
        <div>
          <h2 className="text-lg font-extrabold leading-tight">Ask Pavilion</h2>
          <p className="text-xs text-gray-400">Request a review of this moment.</p>
        </div>
        <Pitch mode={mode} />
      </div>

      <div className="px-4 pb-4 pt-3">
        <div className="flex flex-wrap gap-2">
          {chips.map((c) => (
            <button key={c} onClick={() => ask(c)} disabled={busy}
              className="btn !min-h-[38px] !rounded-full border border-sky-400/30 !bg-sky-500/10 !text-xs hover:!bg-sky-500/20">{c}</button>
          ))}
        </div>
        <form className="mt-3 flex overflow-hidden rounded-xl border border-white/10 bg-black/30" onSubmit={(e) => { e.preventDefault(); ask(draft) }}>
          <input value={draft} disabled={listening} onChange={(e) => setDraft(e.target.value)} maxLength={200} aria-label="Your question"
            placeholder={listening ? 'Listening…' : 'Or ask your own question'} className="min-h-[46px] min-w-0 flex-1 bg-transparent px-3 text-base outline-offset-[-2px]" />
          {Recognition && (
            <button type="button" onClick={listen} disabled={busy} aria-pressed={listening} aria-label={listening ? 'Stop listening' : 'Ask by voice'}
              className={`grid w-12 place-items-center transition-colors disabled:opacity-40 ${listening ? 'animate-pulse bg-amber-500 text-black' : 'bg-white/10 text-white'}`}><Mic size={18} /></button>
          )}
          <button disabled={busy || !draft.trim()} aria-label="Send question"
            className="grid w-12 place-items-center bg-rose-600 text-white transition-opacity disabled:opacity-40"><Send size={18} /></button>
        </form>

        <div aria-live="polite">
          {voiceMsg && <p className="mt-2 text-sm text-amber-400" role="alert">{voiceMsg}</p>}
          {busy && (
            <p className="anim-blink mt-3 flex items-center gap-2 text-sm font-bold text-amber-400">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Checking the replay…
            </p>
          )}
          {result && (
            <div className="anim-wipe mt-3 flex overflow-hidden rounded-lg shadow-lg" data-testid="answer">
              <div className="grid shrink-0 place-items-center bg-rose-600 py-3 pl-2.5 pr-6 text-xs font-black italic text-white"
                style={{ clipPath: 'polygon(0 0, 100% 0, 80% 100%, 0 100%)' }}>Verdict</div>
              <div className="-ml-2.5 min-w-0 flex-1 bg-white px-4 py-3 text-gray-900">
                <p className="truncate text-xs text-gray-500">Your review: {asked}</p>
                <p className="mt-1 text-[15px] font-semibold leading-snug">{result.answer}</p>
                <p className="mt-1 text-[11px] text-gray-400">{result.source === 'gemini' ? 'Answered by Gemini' : 'Offline answer'}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
