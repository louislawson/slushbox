import { describe, expect, it } from 'vitest'
import { PRESETS, describeRatio, planetCount, ringTeeth, solveSandbox } from './sandbox'
import type { Roles } from './sandbox'

const roles = (sun: Roles['sun'], carrier: Roles['carrier'], ring: Roles['ring']): Roles => ({ sun, carrier, ring })
const input = PRESETS.inputSet // 4L60-E input set: sun 34, planet 18, ring 70
const reaction = PRESETS.reactionSet // 4L60-E reaction set: sun 34, planet 22, ring 78

describe('teeth', () => {
  it('ring = sun + 2 × planet, so the gears always fit', () => {
    expect(ringTeeth(34, 18)).toBe(70)
    expect(ringTeeth(34, 22)).toBe(78)
  })

  it('presets match the 4L60-E gearsets', () => {
    expect(ringTeeth(input.sun, input.planet)).toBe(70)
    expect(ringTeeth(reaction.sun, reaction.planet)).toBe(78)
  })

  it('rejects tooth counts that are not whole numbers or are too small', () => {
    expect(() => solveSandbox({ sun: 34.5, planet: 18, roles: roles('drive', 'output', 'hold') })).toThrow()
    expect(() => solveSandbox({ sun: 4, planet: 18, roles: roles('drive', 'output', 'hold') })).toThrow()
  })
})

describe('ratios (input speed = 1)', () => {
  it('drive sun, hold ring, output carrier: 4L60-E 1st-gear reduction, 3.059', () => {
    const r = solveSandbox({ ...input, roles: roles('drive', 'output', 'hold') })
    expect(r.status).toBe('ok')
    expect(r.ratio).toBeCloseTo(3.059, 3)
  })

  it('drive sun, hold carrier, output ring: reverse, −2.294 (4L60-E reverse)', () => {
    const r = solveSandbox({ ...reaction, roles: roles('drive', 'hold', 'output') })
    expect(r.ratio).toBeCloseTo(-2.294, 3)
  })

  it('drive carrier, hold sun, output ring: overdrive, 0.696 (4L60-E 4th)', () => {
    const r = solveSandbox({ ...reaction, roles: roles('hold', 'drive', 'output') })
    expect(r.ratio).toBeCloseTo(0.696, 3)
  })

  it('drive any two parts and everything turns together: direct drive, 1.000', () => {
    const r = solveSandbox({ ...input, roles: roles('drive', 'drive', 'output') })
    expect(r.ratio).toBeCloseTo(1, 9)
    for (const m of ['sun', 'carrier', 'ring'] as const) expect(r.speeds?.[m]).toBeCloseTo(1, 9)
    expect(r.planetSpin).toBeCloseTo(0, 9)
  })

  it('reports speeds even when no output is chosen, but no ratio', () => {
    const r = solveSandbox({ ...input, roles: roles('drive', 'free', 'hold') })
    expect(r.status).toBe('ok')
    expect(r.speeds?.carrier).toBeCloseTo(1 / 3.059, 3)
    expect(r.ratio).toBeNull()
  })
})

describe('planet spin', () => {
  it('with the carrier held, planets spin backwards at sun × s/p', () => {
    const r = solveSandbox({ ...input, roles: roles('drive', 'hold', 'output') })
    expect(r.planetSpin).toBeCloseTo(-34 / 18, 9)
  })
})

describe('setups that do not make a gear', () => {
  it('nothing driven', () => {
    expect(solveSandbox({ ...input, roles: roles('hold', 'free', 'output') }).status).toBe('noDrive')
  })

  it('nothing held: no reaction, so the output just idles', () => {
    const r = solveSandbox({ ...input, roles: roles('drive', 'free', 'output') })
    expect(r.status).toBe('free')
    expect(r.speeds).toBeNull()
    expect(r.ratio).toBeNull()
  })

  it('one part driven and two held: locked solid', () => {
    expect(solveSandbox({ ...input, roles: roles('drive', 'hold', 'hold') }).status).toBe('locked')
  })
})

describe('describeRatio', () => {
  it('names each kind of ratio', () => {
    expect(describeRatio(3.059)).toBe('reduction')
    expect(describeRatio(0.696)).toBe('overdrive')
    expect(describeRatio(1)).toBe('direct')
    expect(describeRatio(-2.294)).toBe('reverse')
  })
})

describe('planetCount', () => {
  it('uses 4 planets when they fit evenly (both 4L60-E sets)', () => {
    expect(planetCount(34, 18)).toBe(4)
    expect(planetCount(34, 22)).toBe(4)
  })

  it('falls back to another count that divides sun + ring evenly', () => {
    // sun 30, planet 15: ring 60, sun + ring = 90, which 4 does not divide but 3 does.
    expect(planetCount(30, 15)).toBe(3)
  })

  it('never lets planets overlap', () => {
    // Huge planets around a small sun: only 3 can fit.
    expect(planetCount(12, 30)).toBe(3)
  })
})
