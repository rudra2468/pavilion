import { scorecard } from './scorecards.js'
// Simulated match. All scores, balls and commentary here are fictional.
const step = (id, phase, label, runs, wickets, overs, need, balls, excitement, wpDelta, winProb, lastBallSummary, whisper) => ({
  id, phase, label, runs, wickets, overs, need, balls, excitement, wpDelta, winProb, lastBallSummary, whisper,
})

const indAus = [
  step(0, 'CALM_PLAY', 'Over 14', 112, 2, '13.4', 74, 38, 46, 3, 54,
    'Worked off the pads for two. The partnership is ticking along.', null),
  step(1, 'CALM_PLAY', 'End of over 15', 124, 2, '15.0', 62, 30, 54, 2, 56,
    'Single to deep point to close the over. Both batters are set.', null),
  step(2, 'TV_AD_BREAK', 'Commercial break', 124, 2, '15.0', 62, 30, 58, 0, 56,
    'Single to deep point to close over 15.', null),
  step(3, 'TENSION_SPIKE', 'Double strike', 131, 4, '16.3', 55, 21, 88, -19, 31,
    'Bowled! Sharp off-cutter castles the middle stump. Two wickets in the over.',
    'Two quick wickets. Rotate strike for three balls, then target the shorter boundary.'),
  step(4, 'STRATEGIC_TIMEOUT', 'Strategic timeout', 136, 4, '17.0', 50, 18, 84, -4, 27,
    'Five from the last three balls, then the players head to the huddle.', null),
  step(5, 'TENSION_SPIKE', 'Counter-attack', 162, 5, '18.4', 24, 8, 94, 14, 41,
    'SIX! Launched high over long-on and deep into the stands!',
    'That six changes the maths. Three a ball now. The bowler will go wide and full.'),
  step(6, 'TENSION_SPIKE', 'Final over', 178, 6, '19.4', 8, 2, 99, 11, 52,
    'FOUR! Threaded past short third. Eight needed from two.',
    'Eight from two. One six keeps it alive. Breathe.'),
  step(7, 'TV_AD_BREAK', 'Post-match break', 186, 6, '20.0', 0, 0, 96, 48, 100,
    'SIX off the final ball! India win by 4 wickets!',
    'India have done it. Four wickets, last ball.'),
]

const engSa = [
  step(0, 'CALM_PLAY', 'Over 39', 196, 3, '38.2', 85, 70, 42, 2, 61, 'Tapped to long-on for one. England are in no hurry.', null),
  step(1, 'CALM_PLAY', 'End of over 40', 206, 3, '40.0', 75, 60, 52, 3, 64, 'Two to deep midwicket to finish the 40th.', null),
  step(2, 'TV_AD_BREAK', 'Commercial break', 206, 3, '40.0', 75, 60, 55, 0, 64, 'Two to deep midwicket to finish the 40th.', null),
  step(3, 'TENSION_SPIKE', 'Two wickets', 214, 5, '42.4', 67, 44, 83, -22, 42, 'Caught at point! A second wicket in eight balls.', 'Two new batters. See off this bowler and keep the rate under nine.'),
  step(4, 'STRATEGIC_TIMEOUT', 'Drinks break', 216, 5, '43.0', 65, 42, 78, -3, 39, 'A quiet end to the over, and the drinks come out.', null),
  step(5, 'TENSION_SPIKE', 'Fightback', 256, 6, '47.3', 25, 15, 92, 24, 63, 'SIX! Pulled flat over square leg.', 'Under two a ball now. Singles will do between boundaries.'),
  step(6, 'TENSION_SPIKE', 'Final over', 277, 7, '49.4', 4, 2, 98, 5, 68, 'Scrambled two, and the throw just misses.', 'Four from two. Pick the gap.'),
  step(7, 'TV_AD_BREAK', 'Post-match break', 281, 7, '50.0', 0, 0, 94, 32, 100, 'FOUR through cover! England win by 3 wickets!', 'England get there with three wickets left.'),
]

const indSlU19 = [
  step(0, 'CALM_PLAY', 'Over 12', 86, 2, '12.0', 62, 48, 48, 1, 58, 'Worked away for a single to end the 12th.', null),
  step(1, 'CALM_PLAY', 'End of over 14', 100, 3, '14.0', 48, 36, 57, -2, 56, 'A hundred comes up with a push into the covers.', null),
  step(2, 'TV_AD_BREAK', 'Commercial break', 100, 3, '14.0', 48, 36, 60, 0, 56, 'A hundred comes up with a push into the covers.', null),
  step(3, 'TENSION_SPIKE', 'Collapse', 106, 6, '15.5', 42, 25, 86, -31, 25, 'Stumped! Three wickets have fallen in under two overs.', 'Six down. Bat out the spinner and back yourself against pace.'),
  step(4, 'STRATEGIC_TIMEOUT', 'Timeout', 107, 6, '16.0', 41, 24, 82, -2, 23, 'One more run, then both sides regroup.', null),
  step(5, 'TENSION_SPIKE', 'Fightback', 130, 7, '18.2', 18, 10, 93, 15, 38, 'FOUR! Driven hard past the bowler.', 'Eighteen from ten. Two boundaries changes everything.'),
  step(6, 'TENSION_SPIKE', 'Final over', 143, 8, '19.4', 5, 2, 99, 2, 40, 'Two runs, with a dive at the keeper end.', 'Five from two. Stay still and watch the ball.'),
  step(7, 'TV_AD_BREAK', 'Post-match break', 145, 8, '20.0', 3, 0, 90, -40, 0, 'Two off the last ball. Sri Lanka U19 hold on!', 'So close. A brave chase by India under nineteen.'),
]

export const matches = [
  { id: 'ind-aus', league: 'T20 International', title: 'India v Australia', chasing: 'India', opponent: 'Australia', target: 186, overs: 20, result: 'India won by 4 wickets', timeline: indAus },
  { id: 'eng-sa', league: 'One Day International', title: 'England v South Africa', chasing: 'England', opponent: 'South Africa', target: 281, overs: 50, result: 'England won by 3 wickets', timeline: engSa },
  { id: 'ind-sl-u19', league: 'Under-19 T20', title: 'India U19 v Sri Lanka U19', chasing: 'India U19', opponent: 'Sri Lanka U19', target: 148, overs: 20, result: 'Sri Lanka U19 won by 2 runs', timeline: indSlU19 },
]

export const equation = (match, s) => (s.balls === 0 ? match.result : `Need ${s.need} off ${s.balls} balls`)

export const toMatchState = (match, s) => {
  const sc = scorecard(match, match.timeline.indexOf(s))
  return {
  match: match.id,
  format: match.league,
  teams: match.title,
  chasing: match.chasing,
  opponent: match.opponent,
  runs: s.runs,
  wickets: s.wickets,
  need: s.need,
  balls: s.balls,
  winProb: s.winProb,
  totalOvers: match.overs,
  target: match.target,
  score: `${s.runs}/${s.wickets} (${s.overs} Ov)`,
  equation: equation(match, s),
  lastBallSummary: s.lastBallSummary,
  wpDelta: s.wpDelta,
  phase: s.phase,
  step: s.id,
  ...(sc && {
    battingTeam: sc.team,
    atCrease: sc.batters.filter((b) => !b.out).map((b) => `${b.name}${b.strike ? ' (on strike)' : ''} ${b.runs}(${b.balls})`),
    outBatters: sc.batters.filter((b) => b.out).map((b) => `${b.name} ${b.runs}(${b.balls}) ${b.out}`),
    yetToBat: sc.toBat,
    currentBowler: sc.bowling ? `${sc.bowling.name} ${sc.bowling.overs}-${sc.bowling.runs}-${sc.bowling.wkts}` : null,
    bowlers: sc.bowlers.filter((b) => b.balls > 0).map((b) => `${b.name} ${b.overs}-${b.runs}-${b.wkts}`),
    fallOfWickets: sc.fow.map((f) => `${f.text} ${f.name}`),
  }),
  }
}

export const presetRituals = [
  'Holding lucky chai mug',
  'Left corner of the sofa',
  "Nobody say 'fifty' out loud",
  'Switched seats after wicket',
]
