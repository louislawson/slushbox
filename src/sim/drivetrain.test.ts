import { describe, expect, it } from 'vitest'
import { startHold, stepAssist } from './assist'
import type { Assist } from './assist'
import { downshiftSpeed, initialState, readout, simulate, upshiftSpeed } from './drivetrain'
import type { DriveInputs, DriveState } from './drivetrain'
import type { Truck } from './truck'
import { bmw545i } from './trucks/bmw545i'
import { c10 } from './trucks/c10'
import { c1500 } from './trucks/c1500'
import { ram1500 } from './trucks/ram1500'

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

/** Hold a steady speed with the site's own Hold helper (the "Try it" cruise control), then report the readout. */
function cruise(kmh: number, lockup: DriveInputs['lockup'] = 'auto', truck: Truck = c1500) {
  let s = initialState(truck)
  let assist: Assist = startHold(kmh, 0)
  let throttle = 0
  for (let t = 0; t < 120; t += 1 / 60) {
    const step = stepAssist(assist, s.speed * 3.6, 1 / 60)
    if (step.assist) assist = step.assist // Hold never finishes by itself
    throttle = step.throttle
    s = simulate(s, inputs({ throttle, lockup }), 1 / 60, truck)
  }
  return { state: s, readout: readout(s, inputs({ throttle, lockup }), truck) }
}

describe('fuel (Willans line, representative)', () => {
  it('idles at about 2 litres an hour, shown per hour when standing still', () => {
    const { final } = run(5, inputs({ selector: 'N' }))
    const r = readout(final, inputs({ selector: 'N' }))
    expect(r.fuelLph).toBeGreaterThan(1.5)
    expect(r.fuelLph).toBeLessThan(3)
    expect(r.fuelL100km).toBeNull()
  })

  it('a steady 100 km/h is within about 10% of the EPA highway figure (17 US mpg)', () => {
    const { state, readout: r } = cruise(100)
    expect(r.speedKmh).toBeCloseTo(100, 0)
    expect(state.gear).toBe(4)
    expect(state.lockupEngaged).toBe(true)
    expect(r.fuelMpgUs!).toBeGreaterThan(17 * 0.9)
    expect(r.fuelMpgUs!).toBeLessThan(17 * 1.1)
  })

  it('switching lock-up off at cruise costs fuel', () => {
    const on = cruise(100).readout
    const off = cruise(100, 'off').readout
    expect(off.fuelL100km!).toBeGreaterThan(on.fuelL100km! * 1.1)
  })

  it('a stall test burns far more than idling', () => {
    const inp = inputs({ brake: 1, throttle: 1 })
    expect(readout(run(4, inp).final, inp).fuelLph).toBeGreaterThan(15)
  })
})

describe('2013 Ram 1500 (Hemi, ZF 8HP70; shift chart and fuel representative)', () => {
  /** Like run(), but for the Ram. */
  function drive(seconds: number, inp: DriveInputs, start: DriveState = initialState(ram1500)) {
    const history: DriveState[] = []
    let s = start
    for (let t = 0; t < seconds; t += 1 / 60) {
      s = simulate(s, inp, 1 / 60, ram1500)
      history.push(s)
    }
    return { final: s, history }
  }

  it('gentle throttle climbs 1 to 8 in order, then locks up', () => {
    const { final, history } = drive(90, inputs({ throttle: 0.25 }))
    const gears = history.map((s) => s.gear)
    const changes = gears.filter((g, i) => i > 0 && g !== gears[i - 1])
    expect(changes).toEqual([2, 3, 4, 5, 6, 7, 8])
    expect(final.lockupEngaged).toBe(true)
  })

  it('locks up early, well before the 1993 truck would (from 2nd gear at low speed)', () => {
    const { history } = drive(30, inputs({ throttle: 0.25 }))
    const first = history.find((s) => s.lockupEngaged)!
    expect(first.gear).toBeLessThanOrEqual(4)
    expect(first.speed * 3.6).toBeLessThan(45)
  })

  it('flooring it from a 100 km/h cruise kicks straight down several gears', () => {
    const { state } = cruise(100, 'auto', ram1500)
    expect(state.gear).toBe(8)
    const after = simulate(state, inputs({ throttle: 1 }), 1 / 60, ram1500)
    expect(after.gear).toBeLessThanOrEqual(5)
    expect(after.engineRpm).toBeLessThan(ram1500.revLimitRpm)
  })

  it('a steady 100 km/h runs at low revs in 8th, within about 10% of the EPA highway figure (21 US mpg)', () => {
    const { state, readout: r } = cruise(100, 'auto', ram1500)
    expect(r.engineRpm).toBeGreaterThan(1300)
    expect(r.engineRpm).toBeLessThan(1550)
    expect(r.fuelMpgUs!).toBeGreaterThan(21 * 0.9)
    expect(r.fuelMpgUs!).toBeLessThan(21 * 1.1)
    expect(r.fuelMpgUs!).toBeGreaterThan(cruise(100).readout.fuelMpgUs!) // better than the 1993 truck
    expect(state.lockupEngaged).toBe(true)
  })
})

describe('converter faults (Phase 4; representative)', () => {
  /** Seconds from rest to 100 km/h at full throttle. */
  function zeroToHundred(fault: DriveInputs['fault']) {
    let s = initialState()
    let t = 0
    while (s.speed * 3.6 < 100 && t < 60) {
      s = simulate(s, inputs({ throttle: 1, fault }), 1 / 60)
      t += 1 / 60
    }
    return t
  }

  it('a freewheeling stator stalls 300–500 rpm low, gives no multiplication and pulls away slower', () => {
    const healthy = inputs({ brake: 1, throttle: 1 })
    const broken = inputs({ brake: 1, throttle: 1, fault: 'statorFreewheel' })
    const good = run(4, healthy).final
    const bad = run(4, broken).final
    const drop = good.engineRpm - bad.engineRpm
    expect(drop).toBeGreaterThan(300)
    expect(drop).toBeLessThan(500)
    const r = readout(bad, broken)
    expect(r.converter.torqueRatio).toBeCloseTo(1, 6)
    expect(r.converter.statorLocked).toBe(false) // the stator spins with the oil
    expect(zeroToHundred('statorFreewheel')).toBeGreaterThan(zeroToHundred('none') + 0.5)
  })

  it('with lock-up broken it never locks, even with Lock-up set to On', () => {
    const { history } = run(60, inputs({ throttle: 0.25, lockup: 'on', fault: 'lockupDead' }))
    expect(history.some((s) => s.lockupEngaged)).toBe(false)
  })
})

describe('manual ranges and engine braking (ATSG application chart)', () => {
  /** Accelerate at full throttle in `selector` until `kmh`, then lift off for `seconds`. */
  function liftOff(selector: DriveInputs['selector'], kmh: number, seconds: number, truck: Truck = c1500) {
    let s = initialState(truck)
    while (s.speed * 3.6 < kmh) s = simulate(s, inputs({ throttle: 1, selector }), 1 / 60, truck)
    for (let t = 0; t < seconds; t += 1 / 60) s = simulate(s, inputs({ selector }), 1 / 60, truck)
    return { state: s, readout: readout(s, inputs({ selector }), truck) }
  }

  it('in D, lifting off in 1st freewheels: the engine drops to idle and the truck rolls on', () => {
    const { state, readout: r } = liftOff('D', 15, 2)
    expect(state.gear).toBe(1)
    expect(r.coasting).toBe('freewheeling')
    expect(state.engineRpm).toBeLessThan(800)
    expect(r.engaged).not.toContain('loRoller') // it's overrunning, not holding
  })

  it('in 1, lifting off engine-brakes: the revs stay up and the truck slows faster', () => {
    const d = liftOff('D', 15, 2)
    const one = liftOff('1', 15, 2)
    expect(one.readout.coasting).toBe('engineBraking')
    expect(one.state.engineRpm).toBeGreaterThan(900) // held well above the 650 idle
    expect(one.state.speed).toBeLessThan(d.state.speed - 0.3)
    expect(one.readout.engaged).toEqual(expect.arrayContaining(['overrun', 'loRev']))
  })

  it('engine-brakes in D 4th and in 3rd with the lever in 3', () => {
    let s = initialState()
    for (let t = 0; t < 60; t += 1 / 60) s = simulate(s, inputs({ throttle: 0.25 }), 1 / 60)
    expect(s.gear).toBe(4)
    s = simulate(s, inputs(), 1 / 60)
    expect(readout(s, inputs()).coasting).toBe('engineBraking')

    let three = initialState()
    for (let t = 0; t < 30; t += 1 / 60) three = simulate(three, inputs({ throttle: 0.3, selector: '3' }), 1 / 60)
    expect(three.gear).toBe(3)
    for (let t = 0; t < 1; t += 1 / 60) three = simulate(three, inputs({ selector: '3' }), 1 / 60)
    expect(readout(three, inputs({ selector: '3' })).coasting).toBe('engineBraking')
  })

  it('in 2 it pulls away in 2nd (1st is blocked)', () => {
    const { history } = run(5, inputs({ throttle: 0.4, selector: '2' }))
    expect(history.every((s) => s.gear === 2)).toBe(true)
  })

  it('the 8-speed has no one-way clutches, so it engine-brakes even in 1st', () => {
    const { state, readout: r } = liftOff('D', 9, 0.5, ram1500)
    expect(state.gear).toBe(1)
    expect(r.coasting).toBe('engineBraking')
    expect(state.freewheeling).toBe(false)
  })
})

describe('coasting from a locked-up cruise in D', () => {
  it('lifting off in a freewheeling gear releases lock-up, even with Lock-up forced On', () => {
    let s = initialState()
    while (s.speed * 3.6 < 40) s = simulate(s, inputs({ throttle: 0.3, lockup: 'on' }), 1 / 60)
    for (let t = 0; t < 2; t += 1 / 60) {
      s = simulate(s, inputs({ lockup: 'on' }), 1 / 60)
      expect(() => readout(s, inputs({ lockup: 'on' }))).not.toThrow()
    }
    expect(s.gear).toBeLessThan(4)
    expect(s.lockupEngaged).toBe(false)
    expect(readout(s, inputs({ lockup: 'on' })).coasting).toBe('freewheeling')
  })

  it('upshifting into 4th while coasting is fine, and 4th then engine-brakes', () => {
    let s = initialState()
    for (let t = 0; t < 40; t += 1 / 60) s = simulate(s, inputs({ throttle: 0.4, lockup: 'on' }), 1 / 60)
    for (let t = 0; t < 2; t += 1 / 60) {
      s = simulate(s, inputs(), 1 / 60)
      expect(() => readout(s, inputs())).not.toThrow()
    }
    expect(s.gear).toBe(4)
    expect(readout(s, inputs()).coasting).toBe('engineBraking')
  })
})

describe('2005 BMW 545i (N62 V8, ZF 6HP26; shift chart and fuel representative)', () => {
  it('gentle throttle climbs 1 to 6 in order, then locks up', () => {
    let s = initialState(bmw545i)
    const gears: number[] = []
    for (let t = 0; t < 90; t += 1 / 60) {
      s = simulate(s, inputs({ throttle: 0.25 }), 1 / 60, bmw545i)
      if (gears[gears.length - 1] !== s.gear) gears.push(s.gear)
    }
    expect(gears).toEqual([1, 2, 3, 4, 5, 6])
    expect(s.lockupEngaged).toBe(true)
  })

  it('a steady 100 km/h runs in 6th within about 10% of the EPA highway figure (22 US mpg)', () => {
    const { state, readout: r } = cruise(100, 'auto', bmw545i)
    expect(state.gear).toBe(6)
    expect(r.fuelMpgUs!).toBeGreaterThan(22 * 0.9)
    expect(r.fuelMpgUs!).toBeLessThan(22 * 1.1)
  })

  it('has no one-way clutches, so lifting off in 1st engine-brakes', () => {
    let s = initialState(bmw545i)
    while (s.speed * 3.6 < 10) s = simulate(s, inputs({ throttle: 1 }), 1 / 60, bmw545i)
    expect(s.gear).toBe(1)
    for (let t = 0; t < 0.5; t += 1 / 60) s = simulate(s, inputs(), 1 / 60, bmw545i)
    const r = readout(s, inputs(), bmw545i)
    expect(r.coasting).toBe('engineBraking')
    expect(r.engaged).toEqual(['A', 'D']) // the held front sun is never listed
  })
})

describe('1973 Chevrolet C10 (350 V8, TH350; shift chart and fuel representative)', () => {
  /** Drive the C10 for `seconds`, recording the gears it passes through. */
  function drive(seconds: number, inp: DriveInputs, start: DriveState = initialState(c10)) {
    let s = start
    const gears: number[] = []
    let everLocked = false
    for (let t = 0; t < seconds; t += 1 / 60) {
      s = simulate(s, inp, 1 / 60, c10)
      if (gears[gears.length - 1] !== s.gear) gears.push(s.gear)
      everLocked ||= s.lockupEngaged
    }
    return { state: s, gears, everLocked }
  }

  /** Accelerate in `selector` until `kmh`, then lift off for `seconds`. */
  function liftOff(selector: DriveInputs['selector'], kmh: number, seconds: number, throttle = 1) {
    let s = initialState(c10)
    while (s.speed * 3.6 < kmh) s = simulate(s, inputs({ throttle, selector }), 1 / 60, c10)
    const gearAtLiftOff = s.gear
    for (let t = 0; t < seconds; t += 1 / 60) s = simulate(s, inputs({ selector }), 1 / 60, c10)
    return { state: s, gearAtLiftOff, readout: readout(s, inputs({ selector }), c10) }
  }

  it('climbs 1 to 3 in order, at full throttle and at gentle throttle', () => {
    expect(drive(30, inputs({ throttle: 1 })).gears).toEqual([1, 2, 3])
    expect(drive(60, inputs({ throttle: 0.25 })).gears).toEqual([1, 2, 3])
  })

  it('has no lock-up clutch: it never locks, even with Lock-up set to On', () => {
    const { state, everLocked } = drive(60, inputs({ throttle: 0.25, lockup: 'on' }))
    expect(state.gear).toBe(3)
    expect(everLocked).toBe(false)
    expect(readout(state, inputs({ throttle: 0.25, lockup: 'on' }), c10).heatKw).toBeGreaterThan(0)
  })

  it('in D, lifting off in 1st freewheels on the low roller', () => {
    const { state, readout: r } = liftOff('D', 15, 2)
    expect(state.gear).toBe(1)
    expect(r.coasting).toBe('freewheeling')
    expect(state.engineRpm).toBeLessThan(750)
    expect(r.engaged).toEqual(['forward'])
  })

  it('in 1, lifting off engine-brakes on the low and reverse clutch: the revs stay up and it slows faster', () => {
    const d = liftOff('D', 25, 1)
    const { state, readout: r } = liftOff('1', 25, 1)
    expect(state.gear).toBe(1)
    expect(r.coasting).toBe('engineBraking')
    expect(state.engineRpm).toBeGreaterThan(1000) // held well above the 600 idle
    expect(state.speed).toBeLessThan(d.state.speed - 0.2)
    expect(r.engaged).toEqual(['forward', 'lowRoller', 'lowRev'])
  })

  it('in D 2nd it freewheels on the sprag; in 2 the overrun band makes 2nd engine-brake', () => {
    const d = liftOff('D', 40, 1, 0.3)
    expect(d.gearAtLiftOff).toBe(2)
    expect(d.state.gear).toBe(2)
    expect(d.readout.coasting).toBe('freewheeling')
    expect(d.readout.engaged).toEqual(['forward'])

    const two = liftOff('2', 40, 1, 0.3)
    expect(two.state.gear).toBe(2)
    expect(two.readout.coasting).toBe('engineBraking')
    expect(two.readout.engaged).toEqual(['forward', 'intermediate', 'overrunBand'])
  })

  it('in 2 it starts in 1st and stops at 2nd', () => {
    const { gears } = drive(20, inputs({ throttle: 0.5, selector: '2' }))
    expect(gears).toEqual([1, 2])
  })

  it('reverse is 1.94 to 1: direct clutch and low and reverse clutch', () => {
    let s = initialState(c10)
    for (let t = 0; t < 3; t += 1 / 60) s = simulate(s, inputs({ throttle: 0.3, selector: 'R' }), 1 / 60, c10)
    const r = readout(s, inputs({ throttle: 0.3, selector: 'R' }), c10)
    expect(s.speed).toBeLessThan(0)
    expect(r.engaged).toEqual(['direct', 'lowRev'])
  })

  it('a steady 100 km/h in 3rd burns a representative 12–13 US mpg (no official figure exists)', () => {
    const { state, readout: r } = cruise(100, 'auto', c10)
    expect(state.gear).toBe(3)
    expect(state.lockupEngaged).toBe(false)
    expect(r.fuelMpgUs!).toBeGreaterThan(11.5)
    expect(r.fuelMpgUs!).toBeLessThan(13.5)
  })
})
