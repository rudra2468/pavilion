import { useState } from 'react'
import { ChevronRight, FlaskConical, Pause, Play, SkipBack, SkipForward } from 'lucide-react'

export default function DemoDirector({ timeline, index, playing, onPrev, onNext, onToggle, onJump }) {
  const [open, setOpen] = useState(false)
  const total = timeline.length
  const jumps = [
    [`Calm Over (${timeline[0].excitement})`, 0],
    [`Crunch Time (${timeline[5].excitement})`, 5],
    ['TV Ad Break', 2],
    [timeline[4].label === 'Drinks break' ? 'Drinks Break' : 'Strategic Timeout', 4],
  ]
  return (
    <>
      {!open && (
        <button onClick={() => setOpen(true)} aria-label="Open test controls" aria-expanded="false"
          className="fixed right-0 bottom-40 z-20 flex min-h-[44px] items-center gap-1 rounded-l-full border border-r-0 border-amber-500/60 bg-[#0B1120] py-2 pl-3 pr-2 text-xs font-semibold text-amber-400 shadow-lg">
          <FlaskConical size={16} /> Test
        </button>
      )}
      {open && (
        <nav aria-label="Test controls" className="anim-side fixed right-2 bottom-20 z-20 w-[min(18rem,calc(100%-1rem))] rounded-2xl border border-amber-500/60 bg-[#0B1120] p-3 shadow-2xl">
          <div className="mb-2 flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-bold text-amber-400">For testing only</p>
              <p className="text-xs text-gray-400">Moves the simulated match. Not part of the real app.</p>
            </div>
            <button className="btn w-11 shrink-0" onClick={() => setOpen(false)} aria-label="Hide test controls"><ChevronRight size={18} /></button>
          </div>
          <div className="grid grid-cols-3 gap-1 whitespace-nowrap">
            <button className="btn !px-1 !text-xs" onClick={onPrev} disabled={index === 0}><SkipBack size={14} /> Prev</button>
            <button className="btn !bg-rose-600 !px-1 !text-xs" onClick={onToggle}>{playing ? <Pause size={14} /> : <Play size={14} />}{playing ? 'Pause' : 'Auto'}</button>
            <button className="btn !px-1 !text-xs" onClick={onNext} disabled={index === total - 1}>Next <SkipForward size={14} /></button>
          </div>
          <div className="mt-1 grid grid-cols-2 gap-1">
            {jumps.map(([label, to]) => (
              <button key={label} onClick={() => onJump(to)} aria-pressed={index === to}
                className={`btn !px-1 text-center !text-[11px] leading-tight ${index === to ? 'ring-1 ring-amber-400' : ''}`}>{label}</button>
            ))}
          </div>
          <p className="mt-2 text-center text-[11px] text-gray-500">Moment {index + 1} of {total}</p>
        </nav>
      )}
    </>
  )
}
