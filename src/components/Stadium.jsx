// Original artwork: floodlights, crowd and a boundary splash.
export function StadiumBanner({ live }) {
  return (
    <svg viewBox="0 0 320 72" className="-mx-5 -mt-5 mb-3 block w-[calc(100%+2.5rem)] max-w-none rounded-t-[.875rem]" aria-hidden>
      <rect width="320" height="72" fill="#0B1226" />
      {[34, 286].map((x, i) => (
        <g key={x}>
          <polygon className="beam" style={{ transformOrigin: `${x}px 14px`, animationDelay: `${i * -3.5}s` }} points={`${x},14 ${x - 34},72 ${x + 34},72`} fill="#FDE68A" opacity=".13" />
          <rect x={x - 1.5} y="14" width="3" height="40" fill="#475569" />
          <rect x={x - 13} y="6" width="26" height="11" rx="2" fill="#334155" />
          {[-8, 0, 8].map((d) => <circle key={d} cx={x + d} cy="11.5" r="2.6" fill="#FEF3C7" />)}
        </g>
      ))}
      <path d="M0 52 Q160 30 320 52 V72 H0Z" fill="#1E293B" />
      {Array.from({ length: 60 }, (_, i) => (
        <circle key={i} cx={4 + i * 5.3} cy={53 - Math.sin((i / 59) * Math.PI) * 10 + (i % 3) * 2} r="1.5"
          fill={['#F59E0B', '#E11D48', '#38BDF8', '#E5E7EB'][i % 4]} className={live ? 'animate-pulse' : ''} style={{ animationDelay: `${(i % 7) * 0.2}s` }} />
      ))}
      <ellipse cx="160" cy="80" rx="190" ry="24" fill="#166534" />
      <rect x="146" y="59" width="28" height="13" fill="#D6B37A" />
      {[154, 160, 166].map((x) => <rect key={x} x={x} y="53" width="1.8" height="11" fill="#F8FAFC" />)}
    </svg>
  )
}

const calls = [['SIX', 'SIX!', '#F59E0B'], ['FOUR', 'FOUR!', '#10B981'], ['Bowled', 'WICKET!', '#E11D48'], ['Caught', 'WICKET!', '#E11D48'], ['Stumped', 'WICKET!', '#E11D48']]

export function MomentSplash({ text }) {
  const call = calls.find(([start]) => text.startsWith(start))
  if (!call) return null
  return (
    <div className="pointer-events-none absolute inset-x-0 top-24 z-10 grid h-28 place-items-center overflow-hidden" aria-hidden>
      <span className="anim-splash score text-7xl font-black italic" style={{ color: call[2], textShadow: '0 4px 24px #000, 0 0 2px #000' }}>{call[1]}</span>
      {call[1] !== 'WICKET!' && <span className="anim-fly absolute left-0 top-0 h-3 w-3 rounded-full bg-rose-500 ring-2 ring-white/70" />}
    </div>
  )
}
