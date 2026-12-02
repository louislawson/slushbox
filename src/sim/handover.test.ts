import { describe, expect, it } from 'vitest'
import { initialState } from './drivetrain'
import type { DriveInputs, DriveState } from './drivetrain'
import { findHandover, HANDOVER_S, SLOW_MOTION, stepWithSlowMotion } from './handover'
import { gm4l60e } from './transmissions/gm4l60e'
import { th350 } from './transmissions/th350'
import { zf6hp26 } from './transmissions/zf6hp26'
import { zf8hp70 } from './transmissions/zf8hp'
import { c1500 } from './trucks/c1500'
import type { TransmissionConfig } from './types'

/** Expected upshifts from the application charts: [from, to, releasing, applying, self-timed]. */
const UPSHIFTS: Array<[TransmissionConfig, Array<[string, string, string[], string[], boolean]>]> = [
  [
    th350,
    [
      ['1', '2', ['lowRoller'], ['intermediate'], true],
      ['2', '3', ['intermediate'], ['direct'], true],
    ],
  ],
  [
    gm4l60e,
    [
      ['1', '2', ['loRoller'], ['band24'], true],
      ['2', '3', ['band24'], ['clutch34'], false],
      ['3', '4', ['forward'], ['band24'], true],
    ],
  ],
  [
    zf6hp26,
    [
      ['1', '2', ['D'], ['C'], false],
      ['2', '3', ['C'], ['B'], false],
      ['3', '4', ['B'], ['E'], false],
      ['4', '5', ['A'], ['B'], false],
      ['5', '6', ['B'], ['C'], false],
    ],
  ],
  [
    zf8hp70,
    [
      ['1', '2', ['C'], ['E'], false],
      ['2', '3', ['A'], ['C'], false],
      ['3', '4', ['C'], ['D'], false],
      ['4', '5', ['E'], ['C'], false],
      ['5', '6', ['B'], ['E'], false],
      ['6', '7', ['E'], ['A'], false],
      ['7', '8', ['C'], ['E'], false],
    ],
  ],
]

describe('shift handovers (application charts)', () => {
  for (const [box, shifts] of UPSHIFTS) {
    describe(box.name, () => {
      for (const [from, to, releasing, applying, selfTimed] of shifts) {
        it(`${from} → ${to}: ${releasing} releases, ${applying} applies, ${selfTimed ? 'self-timed' : 'timed'}`, () => {
          expect(findHandover(box, box.gears[from], box.gears[to])).toEqual({ releasing, applying, selfTimed })
        })
      }
    })
  }

  it('a downshift is the same handover the other way round: in 2 → 1 the lo/roller takes hold by itself', () => {
    expect(findHandover(gm4l60e, gm4l60e.gears['2'], gm4l60e.gears['1'])).toEqual({
      releasing: ['band24'],
      applying: ['loRoller'],
      selfTimed: true,
    })
  })
})

describe('slow motion', () => {
  const inputs = (over: Partial<DriveInputs> = {}): DriveInputs => ({ throttle: 0.25, brake: 0, selector: 'D', lockup: 'auto', ...over })

  /** Drive for `seconds` of real time, recording how long each slowed stretch lasted. */
  function drive(seconds: number, slowMotion: boolean, start: DriveState = initialState(c1500), over: Partial<DriveInputs> = {}) {
    let s = start
    let left = 0
    const slowed: number[] = []
    let run = 0
    for (let t = 0; t < seconds; t += 1 / 60) {
      const step = stepWithSlowMotion(s, inputs(over), 1 / 60, c1500, left, slowMotion)
      s = step.state
      left = step.handoverLeft
      if (step.timeScale < 1) run += 1 / 60
      else if (run > 0) {
        slowed.push(run)
        run = 0
      }
    }
    return { state: s, slowed }
  }

  it('stretches each gear change to about 3 s of real time', () => {
    const { slowed } = drive(60, true)
    expect(slowed.length).toBeGreaterThanOrEqual(3) // 1-2, 2-3, 3-4
    for (const s of slowed) expect(s).toBeCloseTo(HANDOVER_S / SLOW_MOTION, 0)
  })

  it('does nothing while switched off', () => {
    expect(drive(60, false).slowed).toEqual([])
  })

  it('leaves lever moves alone: D to 3 in 3rd adds the overrun clutch but changes no gear', () => {
    let cruising = initialState(c1500)
    while (cruising.gear < 3) cruising = stepWithSlowMotion(cruising, inputs(), 1 / 60, c1500, 0, false).state
    cruising = drive(1, false, cruising).state // settle past the shift
    expect(cruising.gear).toBe(3)
    const { slowed } = drive(1, true, cruising, { selector: '3' })
    expect(slowed).toEqual([])
  })
})
