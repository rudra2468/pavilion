import { useCallback, useEffect, useRef, useState } from 'react'
import { Info, Trophy, Zap } from 'lucide-react'
import { MomentSplash, StadiumBanner } from './components/Stadium.jsx'
import { scrollTop } from './utils/scrollTop.js'
import AskCard from './components/AskCard.jsx'
import Flag from './components/Flag.jsx'
import { usePreloader } from './utils/preloader.js'
import TabBar from './components/TabBar.jsx'
import MatchView from './views/MatchView.jsx'
import PlayPopup from './components/PlayPopup.jsx'
import { playable, questions, score } from './utils/predictions.js'
import { useLeaderboard } from './cloud/useLeaderboard.js'
import YouView from './views/YouView.jsx'
import { useStored } from './utils/store.js'
import { useAccount } from './cloud/useAccount.js'
import { useUserData } from './cloud/useUserData.js'
import ChaseChart from './components/ChaseChart.jsx'
import MiniScorecard from './components/MiniScorecard.jsx'
import { About, Welcome } from './components/Sheets.jsx'
import { equation, matches } from './data/matchTimeline.js'
import CatchUpDrawer from './components/CatchUpDrawer.jsx'
import CouchSyncCard from './components/CouchSyncCard.jsx'
import DemoDirector from './components/DemoDirector.jsx'
import MuteTheStudioCard from './components/MuteTheStudioCard.jsx'
import OverBreakCard from './components/OverBreakCard.jsx'
import SuperstitionCard from './components/SuperstitionCard.jsx'

const AUTO_MS = 6000
const SEEN = 'pavilion:welcomed'
const firstVisit = () => { try { return !localStorage.getItem(SEEN) } catch { return true } }

const meter = (score) =>
  score >= 80 ? ['Crunch Time', '#E11D48'] : score >= 60 ? ['Heating Up', '#F59E0B'] : ['Calm', '#10B981']

export default function App() {
  const account = useAccount()
  const store = useUserData(account.user, account.isDemo)
  const [matchId, setMatchId] = useStored('match', 'ind-aus')
  const [tab, setTab] = useState('match')
  const [chosen, setChosen] = useState(false)
  const [run, setRun] = useState(0)
  const match = matches.find((m) => m.id === matchId) ?? matches[0]

  const ready = account.ready && store.loaded
  const shown = usePreloader(ready)

  // Nothing mounts behind the preloader, so pop-ups can't appear on top of it.
  if (!ready || !shown) return <p className="p-10 text-center text-sm text-gray-400">Loading Pavilion…</p>
  return (
    <Screen key={`${account.user?.uid}:${match.id}:${run}`} match={match} account={account} store={store} tab={tab} setTab={setTab} chosen={chosen} setChosen={setChosen}
      onSelect={(id) => { setMatchId(id); setChosen(true); setTab('live') }}
      onRestart={() => { store.restart(match.id); setRun((n) => n + 1) }} />
  )
}

function Screen({ match, account, store, tab, setTab, chosen, setChosen, onSelect, onRestart }) {
  const { timeline, target } = match
  const { data, update } = store
  const saved = Math.min(timeline.length - 1, data.reached[match.id] ?? 0)
  const [index, setIndex] = useState(saved)
  const [playing, setPlaying] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [play, setPlay] = useState(false)
  const [breakOver, setBreakOver] = useState(false)

  const [welcome, setWelcome] = useState(firstVisit)
  const [about, setAbout] = useState(false)
  const closeWelcome = () => {
    setWelcome(false)
    try { localStorage.setItem(SEEN, '1') } catch { /* private mode */ }
  }

  const reached = Math.max(index, saved)
  const picks = data.picks[match.id] ?? {}
  const name = data.name || (account.isDemo ? account.demoName : account.user?.displayName) || ''
  const [demo, setDemo] = useStored('demo', true)
  useEffect(() => {
    if (index > saved) update({ reached: { [match.id]: index } })
  }, [index]) // eslint-disable-line react-hooks/exhaustive-deps
  const openTab = (id) => { setTab(id); if (id === 'live') setChosen(true); scrollTop() }
  const reset = async () => { await store.erase(); onRestart() }

  const step = timeline[index]
  const [mood, color] = meter(step.excitement)
  const calm = step.phase === 'CALM_PLAY'
  const tense = step.phase === 'TENSION_SPIKE'
  const inBreak = step.phase === 'TV_AD_BREAK' && !breakOver

  const go = useCallback((i) => {
    setIndex(Math.max(0, Math.min(timeline.length - 1, i)))
    setBreakOver(false)
    scrollTop('smooth')
  }, [])
  const closeDrawer = useCallback(() => setDrawer(false), [])
  const endBreak = useCallback(() => setBreakOver(true), [])

  useEffect(() => {
    if (!playing || drawer || about || welcome || play) return
    if (index === timeline.length - 1) { setPlaying(false); return }
    const t = setTimeout(() => go(index + 1), AUTO_MS)
    return () => clearTimeout(t)
  }, [playing, drawer, about, welcome, play, index, go])

  const [autoPop, setAutoPop] = useStored('autopop', true)
  const mine = score(timeline, picks, reached)
  const board = useLeaderboard(account.isDemo ? null : account.user, match.id, name, mine.points, Object.keys(picks).length > 0)
  const unanswered = index === reached && playable(timeline, index) && questions.some((q) => !(`${index}:${q.id}` in picks))
  // Offer each new question once, never over another sheet or during an ad break.
  const offered = useRef(-1)
  useEffect(() => {
    if (!autoPop || !unanswered || offered.current === index || tab !== 'live' || welcome || about || drawer || inBreak) return
    const t = setTimeout(() => { offered.current = index; setPlay(true) }, 1500)
    return () => clearTimeout(t)
  }, [autoPop, unanswered, index, tab, welcome, about, drawer, inBreak])
  // Timeouts lead with food; every other phase leads with the crowd audio.
  const superstition = <SuperstitionCard key="superstition" match={match} step={step} />
  const mute = <MuteTheStudioCard key="mute" step={step} />
  const ask = <AskCard key="ask" match={match} index={index} step={step} />
  const couch = <CouchSyncCard key="couch" match={match} surge={step.excitement >= 95 && tense} name={name} user={account.user} />
  const cards =
    step.phase === 'STRATEGIC_TIMEOUT' ? [superstition, ask, couch, mute]
    : tense ? [ask, couch, superstition, mute]
    : [ask, mute, couch, superstition]

  return (
    <div className="flex h-dvh flex-col">
      <div id="scroller" className="min-h-0 flex-1 overflow-y-auto">
      <div className={`mx-auto max-w-md space-y-3 px-4 pt-4 ${tab === 'live' ? 'pb-24' : 'pb-6'}`}>
      <header className="flex items-center justify-between">
        <h1 className="flex items-center gap-2 text-xl font-extrabold">
          <img src="/icon.svg" alt="" className="h-8 w-8" />Pavilion
        </h1>
        <div className="flex items-center gap-1">
          <span className="rounded-md border border-white/15 px-2 py-1 text-xs text-gray-400">Preview</span>
          <button className="btn w-11 !bg-transparent" onClick={() => setAbout(true)} aria-label="About and privacy"><Info size={18} /></button>
        </div>
      </header>

      {/* Live stays mounted so crowd audio keeps playing on other tabs. */}
      <div className={tab === 'live' ? 'space-y-3' : 'hidden'}>
      {inBreak && !welcome && chosen && <OverBreakCard key={step.id} match={match} step={step} onDone={endBreak} />}

      <section className={`card relative !p-5 ${tense ? '!border-rose-500/50' : ''}`} data-testid="scoreboard"
        style={{ backgroundImage: `linear-gradient(180deg, ${color}${calm ? '0A' : '1F'}, transparent 45%)` }}>
        <StadiumBanner live={tense} />
        {tab === 'live' && <MomentSplash key={step.id} text={step.lastBallSummary} />}
        <div className="flex items-center justify-between gap-2 text-xs text-gray-400">
          <span>{match.league}</span><span className="shrink-0">{step.label}</span>
        </div>
        <h2 className="mt-3 flex flex-wrap items-center gap-2 text-lg font-bold">
          <Flag team={match.chasing} className="h-5" />{match.chasing} <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 text-xs font-semibold text-emerald-300">Batting</span>
        </h2>
        <div className="mt-2 flex items-end justify-between gap-3">
          <p key={`${step.runs}-${step.wickets}`} className="anim-bump score text-8xl font-extrabold leading-none">{step.runs}<span className="text-gray-500">/{step.wickets}</span></p>
          <div className={`rounded-xl px-3 py-2 text-right ${tense ? 'anim-crunch' : ''}`} style={{ background: `${color}1F`, color }}>
            <p className="score text-4xl font-bold leading-none">{step.excitement}</p>
            <p className="text-xs font-semibold">{mood}</p>
          </div>
        </div>
        <p className="mt-2 text-sm text-gray-400 tabular-nums">{step.overs} of {match.overs} overs, {step.wickets} wickets down</p>
        <div className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-white/5 px-3 py-2">
          <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
            <Flag team={match.opponent} />{match.opponent} <span className="rounded-md bg-sky-500/20 px-2 py-0.5 text-xs text-sky-300">Bowling</span>
          </p>
          <p className="shrink-0 text-right text-xs text-gray-400">Scored <b className="text-sm text-gray-200">{target - 1}</b><br />Target {target}</p>
        </div>
        <p className="mt-3 text-xl font-bold">{equation(match, step)}</p>
        <p className="mt-1 text-sm text-gray-300" aria-live="polite">{step.lastBallSummary}</p>
        <MiniScorecard match={match} step={index} />
        {index > 0 && <ChaseChart match={match} index={index} color={color} />}
        <p className="mt-3 text-xs text-gray-500">
          Win chance {step.winProb}% <span className={step.wpDelta < 0 ? 'text-rose-400' : 'text-emerald-400'}>({step.wpDelta > 0 ? '+' : ''}{step.wpDelta})</span>, illustrative
        </p>
        <button onClick={() => setDrawer(true)}
          className={`btn mt-3 w-full ${step.excitement >= 80 ? 'anim-crunch !bg-rose-600' : ''}`}>
          <Zap size={16} /> 30-Sec Catch-Me-Up{tense ? ' + DejaVu' : ''}
        </button>
      </section>

      {step.phase === 'TV_AD_BREAK' && breakOver && (
        <p className="card anim-in text-center text-sm text-emerald-400">Break done. Eyes back to the TV.</p>
      )}

      <main className={`space-y-3 transition-opacity duration-500 ${inBreak ? 'opacity-60' : ''}`}>{cards}</main>

      </div>

      {tab === 'match' && <MatchView match={match} reached={reached} chosen={chosen} onSelect={(id) => (id === match.id ? openTab('live') : onSelect(id))} />}
      {tab === 'you' && <YouView account={account} syncError={store.syncError} match={match} name={name} setName={(v) => update({ name: v })} demo={demo} setDemo={setDemo} picks={picks} reached={reached} onAbout={() => setAbout(true)} onReset={reset} />}

      {welcome && <Welcome onClose={closeWelcome} />}
      {about && <About onClose={() => setAbout(false)} />}
      {drawer && <CatchUpDrawer match={match} step={step} onClose={closeDrawer} />}
      {tab === 'live' && (
        <button onClick={() => setPlay(true)}
          className="fixed bottom-20 right-3 z-10 flex min-h-[48px] items-center gap-2 rounded-full bg-amber-500 px-4 text-sm font-bold text-black shadow-lg">
          <Trophy size={18} /> Predict{unanswered && <span className="h-2 w-2 rounded-full bg-rose-600" aria-label="New question" />}
          <span className="tabular-nums">{mine.points}</span>
        </button>
      )}
      {play && <PlayPopup match={match} index={index} reached={reached} picks={picks} user={account.isDemo ? null : account.user} board={board}
        addPick={(key, v) => update({ picks: { [match.id]: { [key]: v } } })} auto={autoPop} setAuto={setAutoPop}
        onRestart={onRestart} onClose={() => setPlay(false)} />}
      {tab === 'live' && demo && <DemoDirector timeline={timeline} index={index} playing={playing}
        onPrev={() => { setPlaying(false); go(index - 1) }}
        onNext={() => { setPlaying(false); go(index + 1) }}
        onToggle={() => { if (!playing && index === timeline.length - 1) go(0); setPlaying(!playing) }}
        onJump={(i) => { setPlaying(false); go(i) }} />}
      </div>
      </div>
      <TabBar tab={tab} onChange={openTab} />
    </div>
  )
}
