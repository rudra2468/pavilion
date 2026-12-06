import Flag from './Flag.jsx'

// Tug-of-war: how the room is split between the two teams.
export default function TeamSides({ match, pick, onPick, members }) {
  const count = (side) => members
    ? members.filter((m) => !m.you && m.side === `${match.id}:${side}`).length + (pick === side ? 1 : 0)
    : pick === side ? 1 : 0
  const bat = count('bat')
  const bowl = count('bowl')
  const total = bat + bowl
  const share = total ? Math.round((bat / total) * 100) : 50
  const teams = [['bat', match.chasing, bat, '!bg-emerald-600'], ['bowl', match.opponent, bowl, '!bg-sky-600']]

  return (
    <div className="mb-3 rounded-xl bg-white/5 p-3" data-testid="sides">
      <h3 className="mb-2 text-sm font-bold">Pick your side</h3>
      <div className="grid grid-cols-2 gap-2">
        {teams.map(([side, team, n, tone]) => (
          <button key={side} onClick={() => onPick(side)} aria-pressed={pick === side}
            className={`btn flex-col !gap-0 py-1 leading-tight ${pick === side ? tone : ''}`}>
            <span className="flex items-center gap-1.5 text-xs"><Flag team={team} className="h-3.5" />{team}</span>
            <span className="text-[11px] font-normal opacity-80">{n} {n === 1 ? 'fan' : 'fans'}</span>
          </button>
        ))}
      </div>
      <div className="relative mt-3 h-3" role="img" aria-label={`${match.chasing} ${bat}, ${match.opponent} ${bowl}`}>
        <div className="flex h-full overflow-hidden rounded-full bg-white/10">
          {total > 0 && <>
            <div className="bg-emerald-500 transition-all duration-700" style={{ width: `${share}%` }} />
            <div className="flex-1 bg-sky-500" />
          </>}
        </div>
        <span className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-amber-400 bg-[#111827] shadow transition-all duration-700" style={{ left: `${Math.min(95, Math.max(5, share))}%` }} aria-hidden />
      </div>
      <p className="mt-2 text-xs text-gray-500">
        {!total ? 'No one has picked yet.' : bat === bowl ? 'Dead even.' : `${bat > bowl ? match.chasing : match.opponent} has the pull.`}
        {!members && ' Sign in to see your room.'}
      </p>
    </div>
  )
}
