import { scorecard } from '../data/scorecards.js'

// Small "at the crease" strip inside the live scoreboard.
export default function MiniScorecard({ match, step }) {
  const sc = scorecard(match, step)
  if (!sc) return null
  const crease = sc.batters.filter((b) => !b.out)
  const bw = sc.bowling
  if (sc.final) return <p className="mt-3 rounded-lg bg-white/5 px-3 py-2 text-xs text-gray-400">Innings over. Open Scorecard in the Match tab.</p>
  return (
    <div className="mt-3 rounded-lg bg-white/5 px-3 py-2 text-sm" data-testid="mini-scorecard">
      {crease.map((b) => (
        <p key={b.name} className="flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-1.5 font-semibold">
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${b.strike ? 'bg-emerald-400' : 'bg-transparent'}`} aria-label={b.strike ? 'on strike' : undefined} />
            <span className="truncate">{b.short}</span>
          </span>
          <span className="score shrink-0 tabular-nums"><b>{b.runs}</b> <span className="text-gray-400">({b.balls})</span></span>
        </p>
      ))}
      {bw && (
        <p className="mt-1 flex items-center justify-between gap-2 border-t border-white/10 pt-1 text-sky-200">
          <span className="truncate">{bw.short} <span className="text-xs text-gray-400">bowling</span></span>
          <span className="score shrink-0 tabular-nums">{bw.overs}-{bw.runs}-{bw.wkts}</span>
        </p>
      )}
    </div>
  )
}
