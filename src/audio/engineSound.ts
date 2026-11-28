/**
 * A simple synthesised V8 hum that follows engine rpm. Muted until the
 * visitor turns it on: browsers only allow sound after a click, so start()
 * must be called from a click handler.
 *
 * A four-stroke V8 fires 4 times per crank revolution, so the main tone is
 * rpm ÷ 60 × 4 Hz (about 43 Hz at idle, 330 Hz at 5,000 rpm), with a tone an
 * octave lower for body. A low-pass filter opens up with throttle so a
 * working engine sounds harder.
 */

interface Nodes {
  ctx: AudioContext
  main: OscillatorNode
  sub: OscillatorNode
  filter: BiquadFilterNode
  gain: GainNode
}

let nodes: Nodes | null = null
let enabled = false

function build(): Nodes {
  const ctx = new AudioContext()
  const main = ctx.createOscillator()
  main.type = 'sawtooth'
  const sub = ctx.createOscillator()
  sub.type = 'triangle'
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.Q.value = 1.5
  const gain = ctx.createGain()
  gain.gain.value = 0
  main.connect(filter)
  sub.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)
  main.start()
  sub.start()
  return { ctx, main, sub, filter, gain }
}

/** Turn the hum on. Call from a click handler. */
export function startEngineSound(): void {
  enabled = true
  nodes ??= build()
  void nodes.ctx.resume()
}

/** Turn the hum off (fades out quickly). */
export function stopEngineSound(): void {
  enabled = false
  if (!nodes) return
  nodes.gain.gain.setTargetAtTime(0, nodes.ctx.currentTime, 0.05)
}

/** Follow the engine: call whenever rpm or throttle change. Does nothing while muted. */
export function updateEngineSound(rpm: number, throttle: number): void {
  if (!enabled || !nodes) return
  const t = nodes.ctx.currentTime
  const firing = Math.max(20, (rpm / 60) * 4)
  nodes.main.frequency.setTargetAtTime(firing, t, 0.06)
  nodes.sub.frequency.setTargetAtTime(firing / 2, t, 0.06)
  nodes.filter.frequency.setTargetAtTime(250 + throttle * 1400 + rpm * 0.12, t, 0.08)
  nodes.gain.gain.setTargetAtTime(0.035 + throttle * 0.05, t, 0.08)
}

/** Fade out without changing the on/off setting (e.g. when leaving the gearbox scene). */
export function silenceEngineSound(): void {
  if (nodes) nodes.gain.gain.setTargetAtTime(0, nodes.ctx.currentTime, 0.05)
}
