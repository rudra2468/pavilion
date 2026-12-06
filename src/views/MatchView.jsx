import Flag from '../components/Flag.jsx'
import Scorecard from '../components/Scorecard.jsx'
import ChaseChart from '../components/ChaseChart.jsx'
import { equation, matches } from '../data/matchTimeline.js'

export default function MatchView({ match, reached, chosen, onSelect }) {
  const { timeline } = match
  const now = timeline[reached]
  const rate = now.balls ? ((now.need / now.balls) * 6).toFixed(1) : null
  const [over, ball] = now.overs.split('.').map(Number)
  const current = ((now.runs / (over * 6 + ball)) * 6).toFixed(1)
  const feed = timeline.slice(0, reached + 1).filter((s) => s.id !== 2).reverse()
  return (
    <>
      <section className="card">
        <h2 className="text-xl font-extrabold">Choose a match</h2>
        <p className="mb-3 text-sm text-gray-400">Pick one to open its live screen.</p>
        <div className="space-y-2">
          {matches.map((m) => {
            const on = chosen && m.id === match.id
            const tint = { 'ind-aus': 'from-sky-600/30', 'eng-sa': 'from-rose-600/30', 'ind-sl-u19': 'from-emerald-600/30' }[m.id]
            return (
              <button key={m.id} onClick={() => onSelect(m.id)} aria-pressed={on}
                className={`btn w-full !justify-between bg-gradient-to-r to-transparent py-4 text-left ${tint} ${on ? 'ring-1 ring-emerald-400' : ''}`}>
                <span className="flex shrink-0 flex-col gap-1" aria-hidden><Flag team={m.chasing} className="h-5" /><Flag team={m.opponent} className="h-5" /></span>
                <span className="flex-1"><span className="block">{m.title}</span><span className="block text-xs font-normal text-gray-400">{m.league}</span></span>
                <span className={`shrink-0 text-xs ${on ? 'text-emerald-400' : 'text-gray-400'}`}>{on ? 'Following' : 'Watch'}</span>
              </button>
            )
          })}
        </div>
      </section>
      {chosen && <>
      <section className="card">
        <h2 className="font-bold">{match.title}</h2>
        <p className="text-sm text-gray-400">{match.chasing} chasing {match.target}. Simulated match.</p>
        <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
          {[[`${now.runs}/${now.wickets}`, 'Score'], [current, 'Run rate'], [rate ?? 'Done', 'Required rate']].map(([v, k]) => (
            <div key={k} className="flex flex-col-reverse rounded-lg bg-white/5 py-2">
              <dt className="text-xs text-gray-500">{k}</dt><dd className="score text-3xl font-bold">{v}</dd>
            </div>
          ))}
        </dl>
        <ChaseChart match={match} index={reached} color="#10B981" />
      </section>
      <Scorecard match={match} step={reached} />
      <section className="card" data-testid="feed">
        <h2 className="mb-2 font-bold">Key moments</h2>
        <ol className="divide-y divide-white/10">
          {feed.map((s) => (
            <li key={s.id} className="flex gap-3 py-3">
              <span className="score w-12 shrink-0 text-xl font-bold text-gray-400">{s.overs}</span>
              <div>
                <p className="text-sm">{s.lastBallSummary}</p>
                <p className="text-xs text-gray-500">{s.runs}/{s.wickets}. {equation(match, s)}.</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      </>}
    </>
  )
}
