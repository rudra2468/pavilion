import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { scorecard } from '../data/scorecards.js'

const th = 'py-1 text-right font-medium'

// Full scorecard. Collapsed by default so it only takes space when the fan asks for it.
export default function Scorecard({ match, step }) {
  const [open, setOpen] = useState(false)
  const sc = scorecard(match, step)
  if (!sc) return null
  const crease = sc.batters.filter((b) => !b.out)
  return (
    <section className="card" data-testid="scorecard">
      <button className="flex w-full items-center justify-between gap-3 text-left" aria-expanded={open}
        onClick={() => setOpen(!open)} data-testid="scorecard-toggle">
        <span>
          <span className="block font-bold">Scorecard</span>
          <span className="score block text-sm text-gray-400">
            {sc.team} {sc.total}/{sc.wickets} ({sc.overs} ov){crease.length > 0 && !sc.final ? `, ${crease.map((b) => b.short + (b.strike ? '*' : '')).join(' & ')}` : ''}
          </span>
        </span>
        <ChevronDown size={20} className={`shrink-0 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="mt-3 space-y-4 text-sm" data-testid="scorecard-body">
          <div>
            <h3 className="mb-1 text-xs font-semibold text-emerald-300">{sc.team} batting</h3>
            <table className="w-full table-fixed tabular-nums">
              <thead className="text-xs text-gray-500">
                <tr><th className="w-[46%] py-1 text-left font-medium">Batter</th><th className={th}>R</th><th className={th}>B</th><th className={th}>4s</th><th className={th}>6s</th><th className={th}>SR</th></tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {sc.batters.map((b) => (
                  <tr key={b.name}>
                    <td className="py-1.5 pr-1 align-top">
                      <span className="block truncate font-semibold">{b.short}{b.strike ? ' *' : ''}</span>
                      <span className="block truncate text-xs text-gray-500">{b.out ?? 'not out'}</span>
                    </td>
                    <td className="score py-1.5 text-right align-top font-bold">{b.runs}</td>
                    <td className="py-1.5 text-right align-top text-gray-400">{b.balls}</td>
                    <td className="py-1.5 text-right align-top text-gray-400">{b.fours}</td>
                    <td className="py-1.5 text-right align-top text-gray-400">{b.sixes}</td>
                    <td className="py-1.5 text-right align-top text-gray-400">{b.sr}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 flex justify-between text-xs text-gray-400"><span>Extras</span><span className="tabular-nums">{sc.extras}</span></p>
            <p className="mt-1 flex justify-between font-semibold"><span>Total</span><span className="score tabular-nums">{sc.total}/{sc.wickets} ({sc.overs} ov)</span></p>
            {sc.toBat.length > 0 && <p className="mt-2 text-xs text-gray-500">Yet to bat: {sc.toBat.join(', ')}</p>}
          </div>
          <div>
            <h3 className="mb-1 text-xs font-semibold text-sky-300">{match.opponent} bowling</h3>
            <table className="w-full table-fixed tabular-nums">
              <thead className="text-xs text-gray-500">
                <tr><th className="w-[46%] py-1 text-left font-medium">Bowler</th><th className={th}>O</th><th className={th}>R</th><th className={th}>W</th><th className={th}>Econ</th></tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {sc.bowlers.filter((b) => b.balls > 0).map((b) => (
                  <tr key={b.name}>
                    <td className="truncate py-1.5 font-semibold">{b.short}{b.current && !sc.final ? ' •' : ''}</td>
                    <td className="py-1.5 text-right text-gray-400">{b.overs}</td>
                    <td className="py-1.5 text-right text-gray-400">{b.runs}</td>
                    <td className="score py-1.5 text-right font-bold">{b.wkts}</td>
                    <td className="py-1.5 text-right text-gray-400">{b.econ}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {sc.fow.length > 0 && (
            <p className="text-xs text-gray-400"><b className="text-gray-300">Fall of wickets:</b> {sc.fow.map((f) => `${f.text} (${f.name}, ${f.over} ov)`).join(', ')}</p>
          )}
          <p className="text-xs text-gray-500">Simulated match with fictional players. Updates as the match moves on.</p>
        </div>
      )}
    </section>
  )
}
