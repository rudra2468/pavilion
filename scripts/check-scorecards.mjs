// Run: node scripts/check-scorecards.mjs  -- fails if any scorecard doesn't add up.
import { matches } from '../src/data/matchTimeline.js'
import { scorecard } from '../src/data/scorecards.js'
let problems = 0
const fail = (m) => { problems++; console.log('  FAIL', m) }
for (const m of matches) {
  console.log(m.title)
  let prevExtras = 0
  m.timeline.forEach((s, k) => {
    const c = scorecard(m, k)
    const tag = `step ${k} (${s.overs})`
    const bRuns = c.batters.reduce((a, b) => a + b.runs, 0)
    const bBalls = c.batters.reduce((a, b) => a + b.balls, 0)
    const wk = c.batters.filter((b) => b.out).length
    const crease = c.batters.filter((b) => !b.out)
    if (c.extras < 0 || c.extras > 15 || c.extras < prevExtras) fail(`${tag}: extras ${c.extras} (prev ${prevExtras})`)
    prevExtras = c.extras
    if (bBalls !== c._balls) fail(`${tag}: batter balls ${bBalls} vs ${c._balls}`)
    if (wk !== s.wickets) fail(`${tag}: wickets out ${wk} vs ${s.wickets}`)
    if (crease.length !== 2) fail(`${tag}: ${crease.length} batters at the crease`)
    if (crease.filter((b) => b.strike).length !== 1) fail(`${tag}: ${crease.filter((b) => b.strike).length} on strike`)
    if (c.bowlers.reduce((a, b) => a + b.balls, 0) !== c._balls) fail(`${tag}: bowler balls`)
    if (c.bowlers.reduce((a, b) => a + b.runs, 0) !== s.runs) fail(`${tag}: bowler runs`)
    if (c.bowlers.reduce((a, b) => a + b.wkts, 0) !== s.wickets) fail(`${tag}: bowler wickets`)
    if (c.bowlers.some((b) => b.balls > c.maxBalls)) fail(`${tag}: a bowler exceeded the over limit`)
    if (c.batters.some((b) => b.fours * 4 + b.sixes * 6 > b.runs)) fail(`${tag}: boundaries exceed runs`)
    if (c.fow.length !== s.wickets) fail(`${tag}: fall of wickets`)
    if (c.total !== s.runs) fail(`${tag}: total`)
    console.log(`  ok ${tag} ${s.runs}/${s.wickets} extras ${c.extras} | ${crease.map((b) => `${b.short}${b.strike ? '*' : ''} ${b.runs}(${b.balls})`).join(', ')} | ${c.bowling ? `${c.bowling.short} ${c.bowling.overs}-${c.bowling.runs}-${c.bowling.wkts}` : '-'}`)
  })
}
console.log(problems ? `\n${problems} problem(s)` : '\nAll scorecards add up.')
process.exit(problems ? 1 : 0)
