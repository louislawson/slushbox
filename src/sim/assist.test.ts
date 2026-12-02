import { describe, expect, it } from 'vitest'
import { HOLD_MAX_THROTTLE, startHold, stepAssist, takesOver } from './assist'
import type { Assist } from './assist'
import { initialState, simulate } from './drivetrain'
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

  it('the throttle, brake and lever take over; lock-up and faults do not', () => {
    expect(takesOver('throttle')).toBe(true)
    expect(takesOver('brake')).toBe(true)
    expect(takesOver('selector')).toBe(true)
    expect(takesOver('lockup')).toBe(false)
    expect(takesOver('fault')).toBe(false)
  })
})
