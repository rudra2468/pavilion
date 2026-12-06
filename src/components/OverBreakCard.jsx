import { useEffect, useState } from 'react'
import { Eye } from 'lucide-react'
import { askAI } from '../utils/askAI.js'
import { toMatchState } from '../data/matchTimeline.js'

const SECONDS = 40
const R = 26
const C = 2 * Math.PI * R

export default function OverBreakCard({ match, step, onDone }) {
  const [endsAt] = useState(() => Date.now() + SECONDS * 1000)
  const [left, setLeft] = useState(SECONDS)
  const [quiz, setQuiz] = useState(null)
  const [pick, setPick] = useState(null)

  useEffect(() => {
    // Wall-clock based, so a backgrounded tab doesn't stretch the 40 seconds.
    const timer = setInterval(() => setLeft(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))), 250)
    return () => clearInterval(timer)
  }, [endsAt])

  useEffect(() => { if (left === 0) onDone() }, [left, onDone])

  useEffect(() => {
    let live = true
    askAI('overbreak', toMatchState(match, step)).then((d) => live && setQuiz(d))
    return () => { live = false }
  }, [match, step])

  return (
    <section className="card anim-in !border-amber-500/50" data-testid="overbreak">
      <div className="flex items-center gap-3">
        <div className="relative h-16 w-16 shrink-0" role="timer" aria-label={`${left} seconds left`}>
          <svg viewBox="0 0 64 64" className="-rotate-90">
            <circle cx="32" cy="32" r={R} fill="none" stroke="#ffffff18" strokeWidth="6" />
            <circle cx="32" cy="32" r={R} fill="none" stroke="#F59E0B" strokeWidth="6" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - left / SECONDS)} style={{ transition: 'stroke-dashoffset 1s linear' }} />
          </svg>
          <span className="absolute inset-0 grid place-items-center font-bold tabular-nums">{left}</span>
        </div>
        <div>
          <h2 className="font-bold text-amber-400">OverBreak</h2>
          <p className="text-sm text-gray-400">Stay here. We bring you back when time's up.</p>
        </div>
      </div>

      <p className="mt-3 flex items-start gap-2 rounded-xl bg-emerald-500/10 p-3 text-sm">
        <Eye size={18} className="mt-0.5 shrink-0 text-emerald-400" />
        {left > SECONDS - 10 ? 'Look 20 feet away from screens & roll your shoulders.' : 'Nice reset. Now a quick question.'}
      </p>

      <div className="mt-3">
        <p className="mb-2 text-xs font-medium text-amber-400">Trivia sponsored by ChaiCo, a sample brand</p>
        {!quiz ? (
          <div className="h-32 animate-pulse rounded-xl bg-white/5" aria-label="Loading trivia" />
        ) : (
          <>
            <p className="mb-2 text-sm font-semibold">{quiz.question}</p>
            <div className="space-y-2">
              {quiz.options.map((option, i) => {
                const tone = pick === null ? '' : i === quiz.answerIndex ? '!bg-emerald-600' : i === pick ? '!bg-rose-700' : 'opacity-50'
                return <button key={i} disabled={pick !== null} onClick={() => setPick(i)} className={`btn w-full !justify-start ${tone}`}>{option}</button>
              })}
            </div>
            {pick !== null && (
              <div className="anim-in mt-3 text-sm" aria-live="polite">
                <p className="font-bold">{pick === quiz.answerIndex ? '✅ Spot on!' : '❌ Not this time.'}</p>
                <p className="text-gray-300">{quiz.funFact}</p>
                {pick === quiz.answerIndex && <p className="mt-2 inline-block rounded-full bg-amber-500 px-3 py-1 text-xs font-bold text-black">ChaiCo sample reward badge</p>}
              </div>
            )}
          </>
        )}
      </div>
      <button className="btn mt-3 w-full" onClick={onDone}>Back to the match</button>
    </section>
  )
}
