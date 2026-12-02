import { describe, expect, it } from 'vitest'
import { findHandover } from '../sim/handover'
import { gm4l60e } from '../sim/transmissions/gm4l60e'
import { th350 } from '../sim/transmissions/th350'
import { zf8hp70 } from '../sim/transmissions/zf8hp'
import type { TransmissionConfig } from '../sim/types'
import { eightSpeedElementLabels, elementLabels, shiftCaption, threeSpeedElementLabels } from './gearbox'

/** The caption for a shift between two gears, using a gearbox's own element names. */
function caption(box: TransmissionConfig, labels: Record<string, string>, from: number, to: number, extra: string[] = []) {
  const h = findHandover(box, [...box.gears[String(from)], ...extra], [...box.gears[String(to)], ...extra])
  return shiftCaption(from, to, h, (id) => labels[id], (id) => box.elements[id]?.oneWay === true)
}

describe('slow-motion shift captions', () => {
  it('a timed handover: one element releases as another applies', () => {
    expect(caption(gm4l60e, elementLabels, 2, 3)).toBe('2 → 3, timed: the 2-4 band releases as the 3-4 clutch applies')
    expect(caption(zf8hp70, eightSpeedElementLabels, 6, 7)).toBe('6 → 7, timed: clutch E releases as brake A applies')
  })

  it('a self-timed handover: the one-way clutch lets go or takes hold by itself', () => {
    expect(caption(gm4l60e, elementLabels, 1, 2)).toBe('1 → 2, self-timed: the 2-4 band applies and the lo/roller clutch lets go by itself')
    expect(caption(gm4l60e, elementLabels, 2, 1)).toBe('2 → 1, self-timed: the 2-4 band releases and the lo/roller clutch takes hold by itself')
    expect(caption(th350, threeSpeedElementLabels, 2, 3)).toBe(
      '2 → 3, self-timed: the direct clutch applies and the intermediate clutch + sprag lets go by itself',
    )
  })

  it('a kickdown that swaps two elements lists both', () => {
    expect(caption(zf8hp70, eightSpeedElementLabels, 8, 3)).toBe(
      '8 → 3, timed: brake A and clutch D release as brake B and clutch C apply',
    )
  })
})
