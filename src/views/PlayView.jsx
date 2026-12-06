const POINTS = 10
const questions = [
  { id: 'wicket', text: 'Will a wicket fall before the next update?', test: (a, b) => b.wickets > a.wickets },
  { id: 'runs', text: 'Will the batting side add 10 or more runs before the next update?', test: (a, b) => b.runs - a.runs >= 10 },
]
const answer = (timeline, q, at) => (q.test(timeline[at], timeline[at + 1]) ? 'Yes' : 'No')
// No question when nothing is bowled before the next update.
const playable = (timeline, at) => at < timeline.length - 1 && timeline[at + 1].overs !== timeline[at].overs

export function score(timeline, picks, reached) {
  const done = Object.entries(picks).map(([key, pick]) => {
    const [at, id] = key.split(':')
    return { at: Number(at), q: questions.find((q) => q.id === id), pick }
  }).filter((p) => p.q && p.at < reached).sort((a, b) => a.at - b.at)
  let correct = 0, streak = 0
  for (const p of done) {
    p.right = answer(timeline, p.q, p.at) === p.pick
    if (p.right) { correct++; streak++ } else streak = 0
  }
  return { done, correct, streak, points: correct * POINTS }
}

export default function PlayView({ match, index, reached, picks, addPick, onGoLive, onRestart }) {
  const { timeline } = match
  const { done, streak, points } = score(timeline, picks, reached)
  const open = index === reached && playable(timeline, index)
  return (
    <>
      <section className="card flex justify-around text-center" data-testid="points">
        <p><span className="score block text-5xl font-extrabold text-amber-400">{points}</span><span className="text-xs text-gray-500">Points</span></p>
        <p><span className="score block text-5xl font-extrabold">{streak}</span><span className="text-xs text-gray-500">In a row</span></p>
      </section>
      <section className="card">
        <h2 className="font-bold">Call the next passage</h2>
        <p className="text-sm text-gray-300">{match.title}</p>
        <p className="text-xs text-gray-500">Just for fun. Points have no money value.</p>
        {open ? questions.map((q) => {
          const key = `${index}:${q.id}`
          return (
            <fieldset key={key} className="mt-4">
              <legend className="mb-2 text-sm">{q.text}</legend>
              <div className="grid grid-cols-2 gap-2">
                {['Yes', 'No'].map((o) => (
                  <button key={o} disabled={key in picks} aria-pressed={picks[key] === o}
                    onClick={() => addPick(key, o)}
                    className={`btn ${picks[key] === o ? '!bg-amber-500 text-black' : ''}`}>{o}</button>
                ))}
              </div>
            </fieldset>
          )
        }) : <p className="mt-3 text-sm text-gray-400">No open question right now. The next one arrives when play moves on.</p>}
        <button className="btn mt-4 w-full" onClick={onGoLive}>Back to live to see what happens</button>
        {reached > 0 && <button className="btn mt-2 w-full" onClick={onRestart}>Restart this match</button>}
      </section>
      {done.length > 0 && (
        <section className="card" data-testid="results">
          <h2 className="mb-2 font-bold">Your calls</h2>
          <ul className="space-y-2 text-sm">
            {[...done].reverse().map((p) => (
              <li key={`${p.at}:${p.q.id}`} className="flex justify-between gap-3">
                <span className="text-gray-300">After {timeline[p.at].overs}: {p.q.text} You said {p.pick}.</span>
                <span className={`shrink-0 font-bold ${p.right ? 'text-emerald-400' : 'text-rose-400'}`}>{p.right ? `+${POINTS}` : 'Missed'}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
