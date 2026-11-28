import { describe, expect, it } from 'vitest'
import { downshiftSpeed, initialState, readout, simulate, upshiftSpeed } from './drivetrain'
import type { DriveInputs, DriveState } from './drivetrain'

const inputs = (over: Partial<DriveInputs> = {}): DriveInputs => ({
  throttle: 0,
  brake: 0,
  selector: 'D',
  lockup: 'auto',
  ...over,
})

/** Run for `seconds`, recording every state so tests can look at the journey. */
function run(seconds: number, inp: DriveInputs, start: DriveState = initialState()) {
  const history: DriveState[] = []
  let s = start
  for (let t = 0; t < seconds; t += 1 / 60) {
    s = simulate(s, inp, 1 / 60)
    history.push(s)
  }
  return { final: s, history }
}

describe('shift table (ATSG 1993 chart, 5.7 L, C10, 3.42 axle; output shaft rpm)', () => {
  it('reads the chart at the listed throttle openings', () => {
    expect(upshiftSpeed(1, 30)).toBe(762)
    expect(upshiftSpeed(2, 10)).toBe(847)
    expect(upshiftSpeed(3, 20)).toBe(1567)
  })

  it('interpolates between columns and holds the end columns beyond them', () => {
    expect(upshiftSpeed(1, 45)).toBeCloseTo((889 + 953) / 2, 6)
    expect(upshiftSpeed(1, 0)).toBe(466)
    expect(upshiftSpeed(1, 100)).toBe(953)
  })

  it('has no 3-4 upshift at 40 % throttle and above (the chart marks it unavailable)', () => {
    expect(upshiftSpeed(3, 40)).toBe(Infinity)
  })

  it('uses the chart downshift speeds at light throttle, always below the upshift', () => {
    expect(downshiftSpeed(4, 5)).toBe(1122)
    expect(downshiftSpeed(3, 5)).toBe(762)
    expect(downshiftSpeed(2, 5)).toBe(381)
    for (const tps of [10, 20, 30]) {
      for (const gear of [2, 3, 4] as const) expect(downshiftSpeed(gear, tps)).toBeLessThan(upshiftSpeed((gear - 1) as 1 | 2 | 3, tps))
    }
  })
})

describe('standing still', () => {
  it('idles at about 650 rpm in neutral', () => {
    const { final } = run(5, inputs({ selector: 'N' }))
    expect(final.engineRpm).toBeGreaterThan(550)
    expect(final.engineRpm).toBeLessThan(750)
    expect(readout(final, inputs({ selector: 'N' })).phase).toBe('Idle')
  })

  it('in Drive with the brake on, the car stays put while the engine idles', () => {
    const { final } = run(5, inputs({ brake: 1 }))
    expect(final.speed).toBe(0)
    expect(final.engineRpm).toBeGreaterThan(450)
  })

  it('in Drive with the brake off, the car creeps forward on its own', () => {
    const { final } = run(6, inputs())
    const kmh = readout(final, inputs()).speedKmh
    expect(kmh).toBeGreaterThan(0.5)
    expect(kmh).toBeLessThan(15)
  })

  it('stall test: brake held, full throttle, the car stays still and the engine holds a stall speed', () => {
    const inp = inputs({ brake: 1, throttle: 1 })
    const { final } = run(4, inp)
    const r = readout(final, inp)
    expect(final.speed).toBe(0)
    expect(final.engineRpm).toBeGreaterThan(1700)
    expect(final.engineRpm).toBeLessThan(2500)
    expect(r.phase).toBe('Stall')
    expect(r.converter.torqueRatio).toBeCloseTo(2, 2)
    expect(r.heatKw).toBeGreaterThan(20) // all the engine's work goes into the oil
  })

  it('in Park the car cannot move, whatever the throttle', () => {
    const { final } = run(3, inputs({ selector: 'P', throttle: 1 }))
    expect(final.speed).toBe(0)
    expect(final.engineRpm).toBeLessThan(5400) // rev limiter
  })
})

describe('driving', () => {
  it('full throttle from rest climbs through 1-2-3 in order, getting faster', () => {
    const { final, history } = run(25, inputs({ throttle: 1 }))
    const gears = history.map((s) => s.gear)
    const changes = gears.filter((g, i) => i > 0 && g !== gears[i - 1])
    expect(changes).toEqual([2, 3]) // no 3-4 at full throttle (chart)
    expect(readout(final, inputs({ throttle: 1 })).speedKmh).toBeGreaterThan(120)
  })

  it('the 1-2 shift at full throttle happens near the chart speed (953 output rpm)', () => {
    const inp = inputs({ throttle: 1 })
    const { history } = run(10, inp)
    const i = history.findIndex((s) => s.gear === 2)
    expect(readout(history[i - 1], inp).outputRpm).toBeGreaterThan(900)
    expect(readout(history[i - 1], inp).outputRpm).toBeLessThan(1050)
  })

  it('gentle throttle reaches 4th and the lock-up clutch engages at cruise', () => {
    const inp = inputs({ throttle: 0.25 })
    const { final } = run(60, inp)
    const r = readout(final, inp)
    expect(final.gear).toBe(4)
    expect(final.lockupEngaged).toBe(true)
    expect(r.phase).toBe('Locked')
    expect(final.engineRpm).toBeCloseTo(final.turbineRpm, 6)
    expect(r.heatKw).toBe(0) // locked: no slip, no heat in the oil
  })

  it('lock-up "off" keeps the converter slipping at cruise, so the engine runs faster', () => {
    const auto = run(60, inputs({ throttle: 0.25 })).final
    const off = run(60, inputs({ throttle: 0.25, lockup: 'off' })).final
    expect(off.lockupEngaged).toBe(false)
    expect(off.engineRpm).toBeGreaterThan(off.turbineRpm)
    expect(readout(off, inputs({ lockup: 'off' })).heatKw).toBeGreaterThan(0)
    expect(auto.engineRpm / auto.turbineRpm).toBeCloseTo(1, 6)
  })

  it('does not hunt between gears at a steady throttle', () => {
    const { history } = run(60, inputs({ throttle: 0.25 }))
    const shifts = history.filter((s, i) => i > 0 && s.gear !== history[i - 1].gear).length
    expect(shifts).toBe(3) // 1-2, 2-3, 3-4 and nothing else
  })

  it('reverse drives the car backwards', () => {
    const inp = inputs({ selector: 'R', throttle: 0.4 })
    const { final } = run(5, inp)
    expect(final.speed).toBeLessThan(0)
    expect(readout(final, inp).gearLabel).toBe('R')
  })

  it('refuses Reverse and Park while moving: it acts like Neutral until the car slows down', () => {
    const moving = run(10, inputs({ throttle: 0.6 })).final
    const reverse = simulate(moving, inputs({ selector: 'R' }), 1 / 60)
    expect(reverse.speed).toBeGreaterThan(5) // still rolling forwards, not slammed into reverse
    expect(readout(reverse, inputs({ selector: 'R' })).gearLabel).toBe('N')
    const park = simulate(moving, inputs({ selector: 'P' }), 1 / 60)
    expect(park.speed).toBeGreaterThan(5) // no parking-pawl crash stop
    const stopped = run(20, inputs({ selector: 'R', brake: 1 }), reverse).final
    expect(stopped.speed).toBe(0)
    expect(readout(stopped, inputs({ selector: 'R' })).gearLabel).toBe('R')
  })

  it('braking hard brings the car to a stop and it stays stopped', () => {
    const moving = run(15, inputs({ throttle: 0.6 })).final
    const { final } = run(15, inputs({ brake: 1 }), moving)
    expect(final.speed).toBe(0)
    expect(final.gear).toBe(1)
  })
})

describe('readout', () => {
  it('gives speed in km/h and mph', () => {
    const s: DriveState = { ...initialState(), speed: 100 / 3.6 }
    const r = readout(s, inputs())
    expect(r.speedKmh).toBeCloseTo(100, 6)
    expect(r.speedMph).toBeCloseTo(62.137, 2)
  })

  it('lists the engaged elements for the current gear (ATSG chart)', () => {
    const s: DriveState = { ...initialState(), gear: 2 }
    expect(readout(s, inputs()).engaged).toEqual(['forward', 'band24'])
    expect(readout(s, inputs({ selector: 'R' })).engaged).toEqual(['reverseInput', 'loRev'])
    expect(readout(s, inputs({ selector: 'N' })).engaged).toEqual([])
  })
})
