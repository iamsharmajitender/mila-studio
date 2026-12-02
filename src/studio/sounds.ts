let shared: AudioContext | null = null

function audio() {
  if (typeof window === 'undefined' || !window.AudioContext) return null
  shared ??= new window.AudioContext()
  if (shared.state === 'suspended') void shared.resume()
  return shared
}

function tone(frequency: number, when: number, duration: number, peak: number) {
  const ctx = audio()
  if (!ctx) return
  const start = ctx.currentTime + when
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(frequency, start)
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(start)
  osc.stop(start + duration + 0.02)
}

export function unlockSound() {
  audio()
}

export function playPop() {
  tone(520, 0, 0.09, 0.05)
  tone(780, 0.045, 0.11, 0.04)
}

export function playCheer() {
  tone(523, 0, 0.14, 0.06)
  tone(659, 0.11, 0.14, 0.06)
  tone(784, 0.22, 0.2, 0.07)
}
