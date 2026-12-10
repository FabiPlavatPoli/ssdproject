// Short scanner beeps via the Web Audio API (no audio files needed).
let ctx = null

function getContext() {
  if (typeof window === 'undefined') return null
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) return null
  ctx ??= new AudioCtx()
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function tone(freq, start, duration, type = 'sine') {
  const ac = getContext()
  if (!ac) return
  const osc = ac.createOscillator()
  const gain = ac.createGain()
  osc.type = type
  osc.frequency.value = freq
  const t = ac.currentTime + start
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(0.25, t + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  osc.connect(gain).connect(ac.destination)
  osc.start(t)
  osc.stop(t + duration + 0.02)
}

export function playSuccess() {
  tone(880, 0, 0.12)
  tone(1320, 0.12, 0.16)
}

export function playWarning() {
  tone(520, 0, 0.14, 'triangle')
  tone(520, 0.2, 0.14, 'triangle')
}

export function playError() {
  tone(220, 0, 0.35, 'square')
}

/** Call from a click handler so browsers allow audio later. */
export function unlockAudio() {
  getContext()
}
