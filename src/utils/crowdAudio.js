// Stadium crowd for MuteTheStudio: loops public/sounds/crowd.mp3.
let ctx, master, swell
let volume = 0.25
let intensity = 0.5

const level = () => volume * (0.9 + intensity * 0.9)

export async function startCrowd() {
  if (ctx) return true
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) return false
  const context = new AudioCtx()
  ctx = context
  const resumed = context.resume() // must start inside the tap on iPhone
  const res = await fetch('/sounds/crowd.mp3')
  if (!res.ok) throw new Error('Crowd sound missing')
  const buffer = await context.decodeAudioData(await res.arrayBuffer())
  await resumed
  if (ctx !== context) return false
  master = context.createGain()
  swell = context.createGain()
  const source = context.createBufferSource()
  source.buffer = buffer
  source.loop = true
  source.connect(swell).connect(master).connect(context.destination)
  master.gain.setValueAtTime(0, context.currentTime)
  master.gain.linearRampToValueAtTime(level(), context.currentTime + 1.2)
  source.start()
  return true
}

export function stopCrowd() {
  if (!ctx) return
  ctx.close()
  ctx = master = swell = undefined
}

const apply = () => master?.gain.setTargetAtTime(level(), ctx.currentTime, 0.4)
export const setVolume = (v) => { volume = v; apply() }
export const setIntensity = (excitement) => { intensity = excitement / 100; apply() }

// Briefly louder for a four or six, quieter for a wicket, then back to normal.
export function reactTo(text) {
  if (!swell) return
  const target = /^(SIX|FOUR)/.test(text) ? 1.8 : /^(Bowled|Caught|Stumped)/.test(text) ? 0.3 : 1
  const now = ctx.currentTime
  swell.gain.cancelScheduledValues(now)
  swell.gain.setTargetAtTime(target, now, 0.2)
  if (target !== 1) swell.gain.setTargetAtTime(1, now + 3.5, 0.8)
}

export function whisper(text) {
  const synth = window.speechSynthesis
  if (!synth || !text) return
  synth.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  const voices = synth.getVoices()
  utterance.voice =
    voices.find((v) => /en[-_]IN/i.test(v.lang)) ||
    voices.find((v) => /Samantha|Daniel|Google UK English/i.test(v.name)) ||
    voices.find((v) => v.lang.startsWith('en')) ||
    null
  utterance.rate = 0.95
  utterance.volume = 0.9
  synth.speak(utterance)
}

export const hushWhisper = () => window.speechSynthesis?.cancel()
