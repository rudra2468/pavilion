// Deterministic offline answers, shared by the serverless function and the client.
// Historical references are fixed, hand-written facts so the AI never invents them.
export const historicalTwin = (step = 3) =>
  step >= 5
    ? 'IND vs PAK, MCG, T20 World Cup 2022: India needed 16 off the final over and won off the last ball.'
    : 'IND vs PAK, MCG, T20 World Cup 2022: India needed 48 off the last 3 overs chasing 160, and won off the last ball.'

const catchups = [
  [['India are chasing 186 with a steady third-wicket stand.', 'Singles and twos have kept wickets in hand.', 'The asking rate is stiff but within reach for set batters.'], 'Keep one set batter in until the 18th and attack the weakest bowler.'],
  [['A calm over 15 closed with India only two down.', '62 needed from 30 balls, just over 12 an over.', 'Eight wickets in hand means India can take risks.'], 'Two big overs out of the next five would flip the pressure onto Australia.'],
  [['India reached the break 124/2 after 15 overs.', '62 are needed from the last 30 balls.', 'Both batters are set.'], 'Find a boundary in the first two balls after the restart.'],
  [['India were cruising at two down.', 'A double strike has left them 131/4.', '55 off 21 now needs close to 16 an over.'], 'Take singles to get the set player on strike, then target one over for 20.'],
  [['Two wickets swung the match towards Australia.', 'India steadied with five from three balls.', '50 off 18 is the equation at the timeout.'], 'One 20-run over brings it down to 30 off 12, which is very much alive.'],
  [['A big six has dragged India back into it.', '24 are needed from 8 balls.', 'One more wicket fell along the way, so the strike matters.'], 'Two boundaries this over leaves a gettable final six balls.'],
  [['India have clawed back from 131/4.', 'A four has just kept hope alive.', '8 needed from the last 2 balls.'], 'A six and two, or a four and a four. Both are on.'],
  [['India recovered from 131/4.', 'The death overs went their way.', 'A last-ball six sealed a 4-wicket win.'], 'No comeback needed. Enjoy it, and be kind to the bowler.'],
]

const trivia = [
  { question: 'How many legal deliveries are in a standard over?', options: ['5', '6', '8'], answerIndex: 1, funFact: 'Eight-ball overs were used in Australia for decades before six became standard.' },
  { question: 'In a T20 innings, how many overs can one bowler bowl?', options: ['4', '5', '6'], answerIndex: 0, funFact: 'The cap is one fifth of the innings, so captains need at least five bowlers.' },
  { question: 'How many runs is a hit that clears the rope without bouncing?', options: ['4', '5', '6'], answerIndex: 2, funFact: 'Yuvraj Singh hit six sixes in an over against England at the 2007 T20 World Cup.' },
  { question: 'Who won the first men’s T20 World Cup in 2007?', options: ['Pakistan', 'India', 'Australia'], answerIndex: 1, funFact: 'India beat Pakistan by 5 runs in the Johannesburg final.' },
]

// Simple keyword answers from the match numbers, used when Gemini is unavailable.
function answerOffline(question = '', m = {}) {
  const t = question.toLowerCase()
  const team = m.chasing ?? 'The batting side'
  const bats = m.atCrease ?? []
  const named = [...bats, ...(m.outBatters ?? []), ...(m.bowlers ?? [])].find((x) => {
    const surname = (x.split(' ')[1] ?? '').toLowerCase()
    return surname.length > 3 && t.includes(surname)
  })
  if (named) return `${named.replace(/\s+\(on strike\)/, '')}. (For batters: runs and balls faced. For bowlers: overs-runs-wickets.)`
  if (/bowl|over\b|who.*bowling/.test(t) && m.currentBowler) return `${m.currentBowler.split(' ').slice(0, 2).join(' ')} is bowling. Figures so far: ${m.currentBowler.split(' ').pop()} (overs-runs-wickets).`
  if (/strike|batting|crease|batter|batsm/.test(t) && bats.length) return `At the crease: ${bats.join(' and ')}.`
  if (/required|rrr|asking|run rate|per over/.test(t) && m.balls > 0)
    return `${team} need ${m.need} from ${m.balls} balls, about ${((m.need / m.balls) * 6).toFixed(1)} an over. The higher that number, the more risks they must take.`
  if (/win|chance|favou?rite|ahead|probab|still/.test(t))
    return `Our illustrative win chance for ${team} is ${m.winProb}%, ${m.wpDelta < 0 ? 'down' : 'up'} ${Math.abs(m.wpDelta ?? 0)} points since the last moment.`
  if (/wicket|in hand|left/.test(t)) return `${team} have lost ${m.wickets}, so they have ${10 - m.wickets} wickets in hand.`
  if (/happen|last|just|why/.test(t)) return m.lastBallSummary ?? 'Nothing new yet.'
  if (/timeout|break|drinks/.test(t)) return 'A timeout is a short planned pause. Teams use it to talk tactics and rest. It also gives you time for chai.'
  return `${team} are ${m.score}. ${m.equation}. Try asking about the required rate, wickets in hand or what just happened.`
}

export function fallback(mode, matchState = {}, ritual = '', question = '') {
  if (mode === 'ask') return { answer: answerOffline(question, matchState) }
  const step = matchState.step ?? 0
  const delta = matchState.wpDelta ?? 0
  if (mode === 'catchup') {
    if (matchState.match && matchState.match !== 'ind-aus') {
      return {
        bullets: [`${matchState.chasing} are chasing ${matchState.target}.`, matchState.lastBallSummary, `${matchState.score}. ${matchState.equation}.`],
        comebackPath: 'Keep a set batter on strike and pick one bowler to attack.',
        dejaVuMatch: null,
      }
    }
    const [bullets, comebackPath] = catchups[step] ?? catchups[0]
    return { bullets, comebackPath, dejaVuMatch: historicalTwin(step) }
  }
  if (mode === 'superstition') {
    const jinx = delta < 0
    const r = ritual || 'that ritual'
    return {
      verdict: jinx ? 'JINX ALERT' : 'LUCKY CHARM',
      roast: jinx
        ? `"${r}" and the win chance just dipped ${Math.abs(delta)} points. The cricket gods suggest a gentle reset.`
        : `"${r}" is working. Nobody move, nobody breathe, nobody explain it to science.`,
      suggestSnackReset: jinx,
    }
  }
  return trivia[step % trivia.length]
}
