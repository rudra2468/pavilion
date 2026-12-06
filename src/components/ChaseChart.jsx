const W = 320, H = 72
const balls = (overs) => { const [o, b] = overs.split('.').map(Number); return o * 6 + b }

// The chase so far: India's runs climbing towards the target line.
export default function ChaseChart({ match, index, color }) {
  const { timeline, target } = match
  const start = balls(timeline[0].overs)
  const low = timeline[0].runs - 8
  const x = (s) => 4 + ((balls(s.overs) - start) / (match.overs * 6 - start)) * (W - 8)
  const y = (runs) => H - 4 - ((runs - low) / (target - low)) * (H - 12)
  const seen = timeline.slice(0, index + 1)
  const now = seen.at(-1)
  return (
    <figure className="mt-4">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${match.chasing} ${now.runs}, target ${target}`}>
        <line x1="0" x2={W} y1={y(target)} y2={y(target)} stroke="#F59E0B" strokeDasharray="3 4" />
        <polyline points={seen.map((s) => `${x(s)},${y(s.runs)}`).join(' ')} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
        {seen.map((s, i) => s.wickets > (seen[i - 1]?.wickets ?? s.wickets) && (
          <circle key={s.id} cx={x(s)} cy={y(s.runs)} r="4" fill="#111827" stroke="#E11D48" strokeWidth="2" />
        ))}
        <circle cx={x(now)} cy={y(now.runs)} r="4" fill={color} />
      </svg>
      <figcaption className="flex justify-between text-xs text-gray-500">
        <span>Over {timeline[0].overs}</span><span className="text-amber-500">Dashed line: target {target}</span><span>Over {match.overs}</span>
      </figcaption>
    </figure>
  )
}
