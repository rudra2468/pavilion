export const POINTS = 10
export const questions = [
  { id: 'wicket', text: 'Will a wicket fall before the next update?', test: (a, b) => b.wickets > a.wickets },
  { id: 'runs', text: 'Will the batting side add 10 or more runs before the next update?', test: (a, b) => b.runs - a.runs >= 10 },
]
const answer = (timeline, q, at) => (q.test(timeline[at], timeline[at + 1]) ? 'Yes' : 'No')
// No question when nothing is bowled before the next update.
export const playable = (timeline, at) => at < timeline.length - 1 && timeline[at + 1].overs !== timeline[at].overs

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

