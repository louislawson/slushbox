import { describe, expect, it } from 'vitest'
import { gearRatio, solveTorques } from './solver'
import { gm4l60e } from './transmissions/gm4l60e'
import { zf8hp70 } from './transmissions/zf8hp'

describe('solveTorques', () => {
  it('output torque equals the gear ratio for every gear (input torque = 1, no losses)', () => {
    for (const config of [gm4l60e, zf8hp70]) {
      for (const [gear, engaged] of Object.entries(config.gears)) {
        const t = solveTorques(config, engaged)
        expect(t.determined, `${config.name} gear ${gear}`).toBe(true)
        expect(t.outputTorque, `${config.name} gear ${gear}`).toBeCloseTo(gearRatio(config, gear), 6)
      }
    }
  })

  it('knows which 4L60-E gearsets carry load in each gear', () => {
    const loaded = (gear: string) =>
      Object.entries(solveTorques(gm4l60e, gm4l60e.gears[gear]).gearsetLoad)
        .filter(([, v]) => Math.abs(v) > 1e-9)
        .map(([id]) => id)
    expect(loaded('1')).toEqual(['input']) // reaction sun is free, so the reaction set just idles
    expect(loaded('2')).toEqual(['input', 'reaction'])
    expect(loaded('3')).toEqual(['input']) // locked 1:1 through the input set
    expect(loaded('4')).toEqual(['reaction']) // forward sprag overruns, input set idles
    expect(loaded('R')).toEqual(['reaction'])
  })

  it('gives the torque each engaged element carries', () => {
    const t = solveTorques(gm4l60e, gm4l60e.gears['1'])
    // 1st: the lo/roller clutch holds the input ring back against (ratio − 1) of input torque.
    expect(Math.abs(t.elementTorque.loRoller)).toBeCloseTo(gearRatio(gm4l60e, '1') - 1, 6)
    expect(Math.abs(t.elementTorque.forward)).toBeCloseTo(1, 6)
  })

  it('reports an undetermined gearbox (neutral)', () => {
    expect(solveTorques(gm4l60e, []).determined).toBe(false)
  })
})
