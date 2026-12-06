import { useEffect, useRef } from 'react'
import { Trophy, X } from 'lucide-react'
import { POINTS, playable, questions, score } from '../utils/predictions.js'

export default function PlayPopup({ match, index, reached, picks, addPick, board, user, auto, setAuto, onRestart, onClose }) {
  const ref = useRef(null)
  useEffect(() => { if (!ref.current.open) ref.current.showModal() }, [])
  const { timeline } = match
  const { done, points, streak } = score(timeline, picks, reached)
  const open = index === reached && playable(timeline, index)
  const answered = open && questions.every((q) => `${index}:${q.id}` in picks)
  const last = done.slice(-2).reverse()

  return (
    <dialog ref={ref} aria-label="Predict and compete" onClose={onClose}
      className="anim-in mx-auto mb-0 mt-auto max-h-[85vh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-white/10 bg-[#111827] p-5 text-gray-200 backdrop:bg-black/70">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold">Call it before it happens</h2>
          <p className="text-xs text-gray-400">{points} points, {streak} in a row. No money involved.</p>
        </div>
        <button className="btn w-11 shrink-0" onClick={() => ref.current.close()} aria-label="Close"><X size={18} /></button>
      </div>

      {open ? questions.map((q) => {
        const key = `${index}:${q.id}`
        return (
          <fieldset key={key} className="mt-4">
            <legend className="mb-2 text-sm">{q.text}</legend>
            <div className="grid grid-cols-2 gap-2">
              {['Yes', 'No'].map((o) => (
                <button key={o} aria-pressed={picks[key] === o} onClick={() => addPick(key, o)}
                  className={`btn ${picks[key] === o ? '!bg-amber-500 text-black' : ''}`}>{o}</button>
              ))}
            </div>
          </fieldset>
        )
      }) : <p className="mt-4 text-sm text-gray-400">No open question right now. The next one arrives when play moves on.</p>}
      {open && <p className="mt-2 text-xs text-gray-500">You can change your answers until play moves on.</p>}
      {answered && <button className="btn mt-4 w-full !bg-emerald-600" onClick={() => ref.current.close()}>Save and back to the match</button>}

      {last.length > 0 && (
        <ul className="mt-4 space-y-1 text-sm" data-testid="results">
          {last.map((p) => (
            <li key={`${p.at}:${p.q.id}`} className="flex justify-between gap-3">
              <span className="text-gray-400">After {timeline[p.at].overs}, {p.q.id === 'wicket' ? 'wicket' : '10+ runs'}: you said {p.pick}</span>
              <span className={`shrink-0 font-bold ${p.right ? 'text-emerald-400' : 'text-rose-400'}`}>{p.right ? `+${POINTS}` : 'Missed'}</span>
            </li>
          ))}
        </ul>
      )}

      <section className="mt-5 rounded-xl bg-white/5 p-3" data-testid="board">
        <h3 className="flex items-center gap-2 text-sm font-bold"><Trophy size={16} className="text-amber-400" /> Leaderboard</h3>
        <ol className="mt-2 space-y-1 text-sm">
          {board.rows.map((r, i) => {
            const you = !user || r.uid === user.uid
            return (
              <li key={r.uid} className={`flex justify-between rounded-lg px-2 py-1 ${you ? 'bg-amber-500/15' : ''}`}>
                <span>{i + 1}. {r.name}{you && ' (you)'}</span><span className="font-bold tabular-nums">{r.points}</span>
              </li>
            )
          })}
        </ol>
        <p className="mt-2 text-xs text-gray-500">{board.error || (user ? 'Everyone signed in to this room, on this match.' : 'Sign in on the You tab to compete with others.')}</p>
      </section>

      <label className="mt-3 flex min-h-[44px] items-center justify-between text-sm">
        Pop up new questions
        <input type="checkbox" className="h-5 w-5 accent-emerald-500" checked={auto} onChange={(e) => setAuto(e.target.checked)} />
      </label>
      {reached > 0 && <button className="btn w-full" onClick={onRestart}>Restart this match</button>}
    </dialog>
  )
}
