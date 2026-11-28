import { describe, expect, it } from 'vitest'
import { forwardGears, ratioOf } from './truck'
import { gm4l60e } from './transmissions/gm4l60e'
import { zf8hp70 } from './transmissions/zf8hp'

describe('truck helpers', () => {
  it('counts forward gears from the transmission data', () => {
    expect(forwardGears(gm4l60e)).toBe(4)
    expect(forwardGears(zf8hp70)).toBe(8)
  })

  it('gives the published ratios, and the same answer when asked again', () => {
    expect(ratioOf(gm4l60e, '1')).toBeCloseTo(3.059, 3)
    expect(ratioOf(zf8hp70, '8')).toBeCloseTo(0.667, 3)
    expect(ratioOf(zf8hp70, 'R')).toBeCloseTo(-3.297, 3)
    expect(ratioOf(zf8hp70, '8')).toBe(ratioOf(zf8hp70, '8'))
  })
})
