// Original generated music: soft chords and bells, with a short lift for big moments.
const CHORDS = [[48, 55, 64, 71], [45, 52, 60, 67], [41, 48, 57, 64], [43, 50, 59, 62]] // Cmaj7, Am7, Fmaj7, G
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12)

let ctx, out, timer, nextAt, step, liftUntil
let volume = 0.3

// One note with a soft start and fade.
export function tone(context, dest, midi, at, length, peak, type = 'sine', attack = 0.02) {
  const osc = context.createOscillator()
  const gain = context.createGain()
  osc.type = type
  osc.frequency.value = hz(midi)
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(peak, at + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
  osc.connect(gain).connect(dest)
  osc.start(at)
  osc.stop(at + length + 0.05)
}

function drum(context, dest, at) {
  const osc = context.createOscillator()
  const gain = context.createGain()
  osc.frequency.setValueAtTime(130, at)
  osc.frequency.exponentialRampToValueAtTime(45, at + 0.14)
  gain.gain.setValueAtTime(0.35, at)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.22)
  osc.connect(gain).connect(dest)
  osc.start(at)
  osc.stop(at + 0.25)
}

// Schedules one eighth note and returns when the next one is due.
export function playStep(context, dest, n, at, upbeat) {
  const chord = CHORDS[Math.floor(n / 8) % CHORDS.length]
  const beat = upbeat ? 0.23 : 0.55
  if (n % 8 === 0) chord.forEach((m) => tone(context, dest, m, at, beat * 8.5, 0.07, 'sine', beat * 2))
  if (upbeat) {
    tone(context, dest, chord[n % 4] + 12, at, 0.3, 0.13, 'triangle')
    if (n % 2 === 0) drum(context, dest, at)
    if (n % 4 === 0) tone(context, dest, chord[0] - 12, at, 0.4, 0.16, 'triangle')
  } else if (n % 2 === 0) {
    tone(context, dest, chord[(n / 2) % 4] + 12, at, 1.8, 0.06)
  }
  return at + beat
}

export async function startMusic() {
  if (ctx) return true
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) return false
  ctx = new AudioCtx()
  const context = ctx
  out = context.createGain()
  out.gain.value = volume
  out.connect(context.destination)
  step = 0
  liftUntil = 0
  nextAt = context.currentTime + 0.1
  timer = setInterval(() => {
    // Don't pile up notes after the tab has been asleep.
    if (nextAt < context.currentTime) nextAt = context.currentTime + 0.05
    while (nextAt < context.currentTime + 0.4) nextAt = playStep(context, out, step++, nextAt, nextAt < liftUntil)
  }, 100)
  await context.resume()
  return true
}

export function stopMusic() {
  if (!ctx) return
  clearInterval(timer)
  ctx.close()
  ctx = out = undefined
}

export const setMusicVolume = (v) => {
  volume = v
  out?.gain.setTargetAtTime(v, ctx.currentTime, 0.3)
}

// Sixes, fours, wickets and the tightest moments get about eight upbeat seconds.
export function musicMoment(moment) {
  if (!ctx) return
  const big = /^(SIX|FOUR|Bowled|Caught|Stumped)/.test(moment.lastBallSummary) || moment.excitement >= 95
  liftUntil = big ? ctx.currentTime + 8 : 0
  if (big) nextAt = Math.min(nextAt, ctx.currentTime + 0.1)
}
