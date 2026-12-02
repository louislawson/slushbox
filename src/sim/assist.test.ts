import { describe, expect, it } from 'vitest'
import { HOLD_MAX_THROTTLE, LIFT_OFF_THROTTLE, startHold, startLiftOff, stepAssist, takesOver } from './assist'
import type { Assist } from './assist'
import { initialState, readout, simulate } from './drivetrain'
import type { DriveInputs } from './drivetrain'
import type { Truck } from './truck'
import { bmw545i } from './trucks/bmw545i'
import { c10 } from './trucks/c10'
import { c1500 } from './trucks/c1500'
import { ram1500 } from './trucks/ram1500'

const inputs: DriveInputs = { throttle: 0, brake: 0, selector: 'D', lockup: 'auto' }

/** Hold `kmh` from rest for `seconds`, recording speed and throttle once settled (the last 10 s). */
function hold(truck: Truck, kmh: number, seconds = 90) {
  let s = initialState(truck)
  let a: Assist = startHold(kmh, 0)
  const speeds: number[] = []
  let maxThrottle = 0
  for (let t = 0; t < seconds; t += 1 / 60) {
    const step = stepAssist(a, s.speed * 3.6, 1 / 60)
    if (!step.assist) throw new Error('Hold never finishes by itself')
    a = step.assist
    maxThrottle = Math.max(maxThrottle, step.throttle)
    s = simulate(s, { ...inputs, throttle: step.throttle }, 1 / 60, truck)
    if (t > seconds - 10) speeds.push(s.speed * 3.6)
  }
  return { state: s, speeds, maxThrottle }
}

describe('Hold (a simple cruise control)', () => {
  for (const truck of [c10, c1500, bmw545i, ram1500]) {
    it(`${truck.name} holds 100 km/h within 2 km/h`, () => {
      const { speeds } = hold(truck, 100)
      expect(Math.min(...speeds)).toBeGreaterThan(98)
      expect(Math.max(...speeds)).toBeLessThan(102)
    })
  }

  it('never presses past 60%, so it shifts up on the way instead of kicking down', () => {
    expect(hold(c1500, 100).maxThrottle).toBeLessThanOrEqual(HOLD_MAX_THROTTLE)
  })

  it('cruising at 70 km/h on the 4-speed, the lock-up clutch applies', () => {
    expect(hold(c1500, 70, 60).state.lockupEngaged).toBe(true)
  })

  it('starts from the throttle you were on, so taking over at cruise is smooth', () => {
    expect(stepAssist(startHold(100, 0.25), 100, 1 / 60).throttle).toBeCloseTo(0.25, 6)
  })

  it('Lift off accelerates until its speed, then closes the throttle and finishes', () => {
    expect(stepAssist(startLiftOff(30), 20, 1 / 60)).toEqual({ assist: startLiftOff(30), throttle: LIFT_OFF_THROTTLE })
    expect(stepAssist(startLiftOff(30), 30, 1 / 60)).toEqual({ assist: null, throttle: 0 })
  })

  it('a lift-off at 30 km/h in D on the 4-speed lets go at 30 and freewheels; in 1 it engine-brakes', () => {
    for (const [selector, coasting] of [['D', 'freewheeling'], ['1', 'engineBraking']] as const) {
      const inp: DriveInputs = { ...inputs, selector }
      let s = initialState(c1500)
      let a: Assist | null = startLiftOff(30)
      let peak = 0
      for (let t = 0; t < 12; t += 1 / 60) {
        const step: { assist: Assist | null; throttle: number } = a ? stepAssist(a, s.speed * 3.6, 1 / 60) : { assist: null, throttle: 0 }
        a = step.assist
        s = simulate(s, { ...inp, throttle: step.throttle }, 1 / 60, c1500)
        peak = Math.max(peak, s.speed * 3.6)
      }
      expect(a).toBeNull()
      expect(peak).toBeGreaterThanOrEqual(30)
      expect(peak).toBeLessThan(33)
      expect(readout(s, inp, c1500).coasting).toBe(coasting)
    }
  })

  it('the throttle, brake and lever take over; lock-up and faults do not', () => {
    expect(takesOver('throttle')).toBe(true)
    expect(takesOver('brake')).toBe(true)
    expect(takesOver('selector')).toBe(true)
    expect(takesOver('lockup')).toBe(false)
    expect(takesOver('fault')).toBe(false)
  })
})
