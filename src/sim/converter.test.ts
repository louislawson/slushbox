import { describe, expect, it } from 'vitest'
import { REPRESENTATIVE_CONVERTER, converterState } from './converter'

const params = REPRESENTATIVE_CONVERTER

describe('torque converter (representative curves)', () => {
  it('multiplies torque most at stall', () => {
    const s = converterState(2000, 0, params)
    expect(s.speedRatio).toBe(0)
    expect(s.torqueRatio).toBeCloseTo(params.stallTorqueRatio, 6)
    expect(s.turbineTorque).toBeCloseTo(s.pumpTorque * params.stallTorqueRatio, 6)
    expect(s.statorLocked).toBe(true)
  })

  it('stall torque ratio sits inside the documented 1.5–2.5 range', () => {
    expect(params.stallTorqueRatio).toBeGreaterThanOrEqual(1.5)
    expect(params.stallTorqueRatio).toBeLessThanOrEqual(2.5)
  })

  it('torque ratio falls steadily to 1.0 at the coupling point', () => {
    let previous = Infinity
    for (let sr = 0; sr <= params.couplingSpeedRatio; sr += 0.05) {
      const tr = converterState(2000, 2000 * sr, params).torqueRatio
      expect(tr).toBeLessThanOrEqual(previous)
      previous = tr
    }
    const atCoupling = converterState(2000, 2000 * params.couplingSpeedRatio, params)
    expect(atCoupling.torqueRatio).toBeCloseTo(1, 6)
  })

  it('above the coupling point it is a plain fluid coupling and the stator freewheels', () => {
    const s = converterState(2000, 1900, params)
    expect(s.torqueRatio).toBe(1)
    expect(s.statorLocked).toBe(false)
  })

  it('pump torque follows the K-factor: Tp = (Np / K)²', () => {
    const s = converterState(2000, 0, params)
    expect(s.pumpTorque).toBeCloseTo((2000 / params.kFactor) ** 2, 6)
  })

  it('capacity stays flat up to SR 0.6, then drops to zero at SR 1', () => {
    const flat = converterState(2000, 2000 * 0.6, params).pumpTorque
    expect(flat).toBeCloseTo((2000 / params.kFactor) ** 2, 6)
    expect(converterState(2000, 2000 * 0.8, params).pumpTorque).toBeLessThan(flat)
    expect(converterState(2000, 2000, params).pumpTorque).toBeCloseTo(0, 9)
  })

  it('efficiency = speed ratio × torque ratio', () => {
    const s = converterState(2000, 1000, params)
    expect(s.efficiency).toBeCloseTo(s.speedRatio * s.torqueRatio, 9)
  })

  it('handles a stopped engine', () => {
    expect(converterState(0, 0, params).pumpTorque).toBe(0)
  })

  it('when coasting (turbine outrunning the pump) the wheels drive the engine through the oil', () => {
    const overrun = converterState(1000, 1200, params)
    expect(overrun.pumpTorque).toBeLessThan(0) // the engine is being turned, not turning
    expect(overrun.turbineTorque).toBeLessThan(0) // the gearbox is being held back: engine braking
    expect(overrun.torqueRatio).toBe(1)
    // The closer the two speeds, the less torque passes, as in any fluid coupling.
    expect(Math.abs(converterState(1150, 1200, params).pumpTorque)).toBeLessThan(Math.abs(overrun.pumpTorque))
  })
})
