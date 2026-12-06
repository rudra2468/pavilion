import { useEffect, useState } from 'react'
import { Music, Volume2, VolumeX } from 'lucide-react'
import * as audio from '../utils/crowdAudio.js'
import { musicMoment, setMusicVolume, startMusic, stopMusic } from '../utils/musicAudio.js'

export default function MuteTheStudioCard({ step }) {
  const [on, setOn] = useState(false)
  const [volume, setVolume] = useState(0.25)
  const [whispers, setWhispers] = useState(false)
  const [error, setError] = useState('')
  const [music, setMusic] = useState(false)
  const [musicVolume, setMusicLevel] = useState(0.3)

  useEffect(() => () => { audio.stopCrowd(); audio.hushWhisper(); stopMusic() }, [])
  useEffect(() => { audio.setIntensity(step.excitement) }, [step.excitement])
  useEffect(() => {
    audio.reactTo(step.lastBallSummary)
    musicMoment(step)
    audio.hushWhisper()
    if (whispers) audio.whisper(step.whisper)
  }, [step.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = async () => {
    if (on) { audio.stopCrowd(); setOn(false); return }
    try {
      if (await audio.startCrowd()) { setOn(true); setError('') }
      else setError('This browser has no Web Audio support.')
    } catch {
      audio.stopCrowd()
      setError('Audio could not start. Tap again.')
    }
  }

  const toggleMusic = async () => {
    if (music) { stopMusic(); setMusic(false); return }
    try {
      setMusicVolume(musicVolume)
      if (await startMusic()) { setMusic(true); setError(''); musicMoment(step) }
      else setError('This browser has no Web Audio support.')
    } catch {
      stopMusic()
      setError('Music could not start. Tap again.')
    }
  }

  const toggleWhispers = (checked) => {
    setWhispers(checked)
    if (checked) audio.whisper(step.whisper || 'Tactical whispers on. I will speak only on big moments.')
    else audio.hushWhisper()
  }

  return (
    <section className="card">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-bold">MuteTheStudio</h2>
          <p className="text-xs text-gray-400">Mute the TV. Keep the stadium.</p>
        </div>
        <button className={`btn ${on ? '!bg-emerald-600' : ''}`} onClick={toggle} aria-pressed={on}>
          {on ? <Volume2 size={18} /> : <VolumeX size={18} />}{on ? 'Crowd on' : 'Play crowd'}
        </button>
      </div>
      <label className="mt-2 flex min-h-[44px] items-center gap-3 text-sm">
        Crowd
        <input type="range" min="0" max="1" step="0.05" value={volume} className="h-11 flex-1 accent-emerald-500"
          onChange={(e) => { const v = Number(e.target.value); setVolume(v); audio.setVolume(v) }} />
      </label>
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold">Soothing music</p>
          <p className="text-xs text-gray-400">Lifts for sixes and big moments.</p>
        </div>
        <button className={`btn ${music ? '!bg-emerald-600' : ''}`} onClick={toggleMusic} aria-pressed={music}>
          <Music size={18} />{music ? 'Music on' : 'Play music'}
        </button>
      </div>
      <label className="mt-1 flex min-h-[44px] items-center gap-3 text-sm">
        Music
        <input type="range" min="0" max="1" step="0.05" value={musicVolume} className="h-11 flex-1 accent-emerald-500"
          onChange={(e) => { const v = Number(e.target.value); setMusicLevel(v); setMusicVolume(v) }} />
      </label>
      <label className="flex min-h-[44px] items-center justify-between text-sm">
        AI Tactical Whisper
        <input type="checkbox" className="h-5 w-5 accent-emerald-500" checked={whispers} onChange={(e) => toggleWhispers(e.target.checked)} />
      </label>
      {whispers && step.whisper && <p className="text-xs italic text-gray-400">“{step.whisper}”</p>}
      {on && <p className="mt-1 text-[11px] text-gray-500">Sponsor slot: ChaiCo, a sample brand.</p>}
      {error && <p className="text-xs text-rose-400" role="alert">{error}</p>}
    </section>
  )
}
