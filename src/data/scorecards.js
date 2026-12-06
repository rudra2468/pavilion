// Simulated scorecards. Every player is fictional. The numbers are written to add up at each moment of the
// match (batters + extras = team total, bowler balls = overs bowled); scripts/check-scorecards.mjs checks this.
const ballsOf = (overs) => { const [o, b] = overs.split('.').map(Number); return o * 6 + b }
export const oversText = (balls) => `${Math.floor(balls / 6)}.${balls % 6}`
const surname = (n) => n.split(' ').slice(1).join(' ')
const initial = (n) => `${n[0]}. ${surname(n)}`

// A batter's figures [runs, balls, fours, sixes] from the moment they reach the crease (carried forward).
const bat = (name, at, out) => ({ name, at, out })
const alternate = (over) => over % 5 // five bowlers share the overs in turn
const spells = (over) => Math.floor(over / 5) % 5 // five-over spells

const cards = {
  'ind-aus': {
    team: 'India', keeper: 'Ben Lawson', plan: alternate, econ: [0.8, 1.0, 1.1, 1.35, 1.05], maxBalls: 24,
    bowlers: ['Jack Holloway', 'Noah Fenwick', 'Tom Hargreaves', 'Liam Corbett', 'Lachlan Pryce'],
    strike: ['Vihaan Desai', 'Dev Malhotra', 'Dev Malhotra', 'Rohan Kulkarni', 'Ishaan Nair', 'Rohan Kulkarni', 'Neel Joshi', 'Neel Joshi'],
    batters: [
      bat('Aarav Mehta', { 0: [31, 28, 3, 1] }, { ball: 44, kind: 'c', by: 'Oliver Tate', score: 50 }),
      bat('Kabir Rao', { 0: [18, 20, 2, 0] }, { ball: 52, kind: 'b', score: 64 }),
      bat('Vihaan Desai', { 0: [38, 22, 3, 2], 1: [44, 26, 4, 2], 3: [47, 30, 4, 2] }, { ball: 99, kind: 'b', score: 131 }),
      bat('Dev Malhotra', { 0: [17, 12, 2, 0], 1: [22, 16, 2, 0], 3: [26, 20, 2, 0] }, { ball: 97, kind: 'c', by: 'Lawson', score: 131 }),
      bat('Ishaan Nair', { 3: [0, 1, 0, 0], 4: [3, 3, 0, 0], 5: [8, 6, 1, 0] }, { ball: 105, kind: 'c', by: 'Holloway', score: 141 }),
      bat('Rohan Kulkarni', { 3: [0, 0, 0, 0], 4: [2, 1, 0, 0], 5: [17, 6, 0, 2], 6: [27, 9, 1, 3] }),
      bat('Yash Bhatt', { 5: [5, 2, 1, 0], 6: [6, 4, 1, 0] }, { ball: 116, kind: 'b', score: 174 }),
      bat('Neel Joshi', { 6: [4, 1, 1, 0], 7: [12, 3, 1, 1] }),
      bat('Arjun Pillai', {}), bat('Sameer Iyer', {}), bat('Tanay Shah', {}),
    ],
  },
  'eng-sa': {
    team: 'England', keeper: 'Basson', plan: spells, econ: [1.0, 1.0, 1.15, 0.9, 1.1], maxBalls: 60,
    bowlers: ['Thabo Mokoena', 'Sipho Ndlovu', 'Pieter van Rooyen', 'Kagiso Dlamini', 'Johan Brandt'],
    strike: ['Sam Beaumont', 'Will Pemberton', 'Will Pemberton', 'Ben Calloway', 'George Hartley', 'Ben Calloway', 'Charlie Fenn', 'Charlie Fenn'],
    batters: [
      bat('Oliver Whitcombe', { 0: [42, 51, 5, 0] }, { ball: 85, kind: 'c', by: 'Khumalo', score: 70 }),
      bat('Jack Ashworth', { 0: [31, 40, 3, 1] }, { ball: 120, kind: 'lbw', score: 97 }),
      bat('Tom Rutherford', { 0: [28, 35, 2, 0] }, { ball: 148, kind: 'c', by: 'Basson', score: 124 }),
      bat('Sam Beaumont', { 0: [52, 61, 4, 1], 1: [57, 66, 4, 1], 3: [59, 70, 4, 1] }, { ball: 248, kind: 'b', score: 209 }),
      bat('Will Pemberton', { 0: [36, 43, 3, 1], 1: [41, 48, 3, 1], 3: [44, 55, 3, 1] }, { ball: 256, kind: 'c', by: 'Khumalo', score: 214 }),
      bat('George Hartley', { 3: [3, 5, 0, 0], 4: [5, 6, 0, 0], 5: [8, 9, 0, 0] }, { ball: 266, kind: 'c', by: 'Basson', score: 230 }),
      bat('Ben Calloway', { 3: [0, 0, 0, 0], 4: [0, 1, 0, 0], 5: [21, 14, 2, 2], 6: [33, 19, 3, 2] }, { ball: 290, kind: 'c', by: 'Mokoena', score: 269 }),
      bat('Charlie Fenn', { 5: [14, 11, 2, 0], 6: [20, 16, 3, 0], 7: [24, 17, 4, 0] }),
      bat('Ryan Atwood', { 6: [2, 3, 0, 0], 7: [2, 4, 0, 0] }),
      bat('Luke Danvers', {}), bat('Alfie Thorne', {}),
    ],
  },
  'ind-sl-u19': {
    team: 'India U19', keeper: 'Gunasekara', plan: alternate, econ: [0.9, 1.1, 1.0, 1.15, 0.95], maxBalls: 24,
    bowlers: ['Dineth Wijesekera', 'Kavindu Madushan', 'Nimsara Weerakoon', 'Isuru Fonseka', 'Ravindu Hettiarachchi'],
    strike: ['Veer Chauhan', 'Manav Trivedi', 'Manav Trivedi', 'Krish Menon', 'Tanmay Rathod', 'Harsh Vyas', 'Harsh Vyas', 'Nikhil Bose'],
    batters: [
      bat('Reyansh Kapoor', { 0: [34, 28, 5, 1] }, { ball: 40, kind: 'c', by: 'Abeywickrama', score: 42 }),
      bat('Aditya Sen', { 0: [12, 15, 2, 0] }, { ball: 52, kind: 'b', score: 58 }),
      bat('Veer Chauhan', { 0: [22, 17, 2, 1], 1: [27, 21, 3, 1] }, { ball: 76, kind: 'lbw', score: 91 }),
      bat('Manav Trivedi', { 0: [9, 12, 1, 0], 1: [15, 18, 2, 0], 3: [18, 22, 2, 0] }, { ball: 88, kind: 'c', by: 'Gunasekara', score: 103 }),
      bat('Pranav Hegde', { 1: [2, 2, 0, 0], 3: [4, 5, 0, 0] }, { ball: 91, kind: 'b', score: 105 }),
      bat('Shaurya Dubey', { 3: [1, 3, 0, 0] }, { ball: 95, kind: 'st', score: 106 }),
      bat('Tanmay Rathod', { 3: [0, 1, 0, 0], 4: [1, 2, 0, 0], 5: [11, 8, 1, 1] }, { ball: 103, kind: 'c', by: 'Abeywickrama', score: 118 }),
      bat('Krish Menon', { 3: [0, 0, 0, 0], 5: [8, 6, 2, 0], 6: [17, 10, 2, 1] }, { ball: 114, kind: 'c', by: 'Gunasekara', score: 140 }),
      bat('Harsh Vyas', { 5: [4, 2, 1, 0], 6: [7, 5, 1, 0], 7: [7, 6, 1, 0] }),
      bat('Nikhil Bose', { 6: [0, 1, 0, 0], 7: [2, 2, 0, 0] }),
      bat('Dhruv Kamat', {}),
    ],
  },
}

const cache = new Map()

function build(match) {
  const spec = cards[match.id]
  if (!spec) return null
  const tl = match.timeline
  const balls = tl.map((s) => ballsOf(s.overs))
  const n = spec.bowlers.length
  const bowlerAt = (ball) => spec.plan(Math.floor(ball / 6)) // 0-based ball index -> bowler index

  const bowled = balls.map((total) => {
    const a = Array(n).fill(0)
    for (let i = 0; i < total; i++) a[bowlerAt(i)]++
    return a
  })
  // Runs: each stretch of play is shared between the bowlers who bowled it, weighted by their economy.
  const runs = []
  let acc = Array(n).fill(0)
  tl.forEach((s, k) => {
    const delta = s.runs - (k ? tl[k - 1].runs : 0)
    const before = k ? bowled[k - 1] : Array(n).fill(0)
    const w = bowled[k].map((b, i) => (b - before[i]) * spec.econ[i])
    const sum = w.reduce((a, b) => a + b, 0)
    const add = Array(n).fill(0)
    if (sum > 0) {
      const raw = w.map((x) => (delta * x) / sum)
      raw.forEach((x, i) => { add[i] = Math.floor(x) })
      const left = delta - add.reduce((a, b) => a + b, 0)
      raw.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]).slice(0, left).forEach(([, i]) => { add[i]++ })
    }
    acc = acc.map((r, i) => r + add[i])
    runs.push(acc)
  })

  const outs = spec.batters.filter((b) => b.out).map((b) => ({ ...b.out, name: b.name, bowler: b.out.kind === 'ro' ? null : bowlerAt(b.out.ball - 1) }))
    .sort((a, b) => a.ball - b.ball)
  const how = (d) => {
    const bw = surname(spec.bowlers[d.bowler])
    return d.kind === 'b' ? `b ${bw}` : d.kind === 'lbw' ? `lbw b ${bw}` : d.kind === 'st' ? `st ${spec.keeper} b ${bw}` : `c ${d.by} b ${bw}`
  }
  const outOf = Object.fromEntries(outs.map((d) => [d.name, d]))

  return tl.map((s, k) => {
    const gone = (b) => outOf[b.name] && outOf[b.name].ball <= balls[k]
    const batters = []
    const toBat = []
    for (const b of spec.batters) {
      const keys = Object.keys(b.at).map(Number).filter((x) => x <= k)
      if (!keys.length) { toBat.push(b.name); continue }
      const [r, bl, f, sx] = b.at[Math.max(...keys)]
      const out = gone(b) ? how(outOf[b.name]) : null
      batters.push({ name: b.name, short: initial(b.name), runs: r, balls: bl, fours: f, sixes: sx, out, strike: !out && spec.strike[k] === b.name,
        sr: bl ? Math.round((r / bl) * 100) : null })
    }
    const extras = s.runs - batters.reduce((a, b) => a + b.runs, 0)
    const last = balls[k] ? bowlerAt(balls[k] - 1) : null
    const bowlers = spec.bowlers.map((name, i) => {
      const wk = outs.filter((d) => d.bowler === i && d.ball <= balls[k]).length
      return { name, short: initial(name), balls: bowled[k][i], overs: oversText(bowled[k][i]), runs: runs[k][i], wkts: wk,
        econ: bowled[k][i] ? (runs[k][i] / (bowled[k][i] / 6)).toFixed(1) : '-', current: i === last }
    }).filter((b) => b.balls > 0)
    const fow = outs.filter((d) => d.ball <= balls[k]).map((d, i) => ({ text: `${d.score}-${i + 1}`, name: d.name, over: oversText(d.ball) }))
    return { team: spec.team, total: s.runs, wickets: s.wickets, overs: s.overs, batters, toBat, extras, bowlers, fow,
      bowling: bowlers.find((b) => b.current) ?? null, final: k === tl.length - 1 && s.balls === 0, maxBalls: spec.maxBalls,
      _bowled: bowled[k], _balls: balls[k] }
  })
}

export function scorecard(match, step) {
  if (!cache.has(match.id)) cache.set(match.id, build(match))
  const all = cache.get(match.id)
  return all ? all[Math.max(0, Math.min(all.length - 1, step))] : null
}
