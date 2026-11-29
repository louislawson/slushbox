import { describe, expect, it } from 'vitest'
import { gearRatio, solveSpeeds, solveTorques } from './solver'
import { gm4l60e } from './transmissions/gm4l60e'
import { th350 } from './transmissions/th350'
import { zf6hp26 } from './transmissions/zf6hp26'
import { zf8hp45, zf8hp70 } from './transmissions/zf8hp'
import type { TransmissionConfig } from './types'

// Expected values come from docs/TRANSMISSION_DATA.md (published ratios).
const PUBLISHED: Array<[TransmissionConfig, Record<string, number>]> = [
  [
    zf8hp70,
    { '1': 4.696, '2': 3.13, '3': 2.104, '4': 1.667, '5': 1.285, '6': 1.0, '7': 0.839, '8': 0.667, R: -3.297 },
  ],
  [
    zf8hp45,
    { '1': 4.714, '2': 3.143, '3': 2.106, '4': 1.667, '5': 1.285, '6': 1.0, '7': 0.839, '8': 0.667, R: -3.295 },
  ],
  [gm4l60e, { '1': 3.059, '2': 1.625, '3': 1.0, '4': 0.696, R: -2.294 }],
  // ATSG ZF6HP26 application chart ratios.
  [zf6hp26, { '1': 4.171, '2': 2.34, '3': 1.521, '4': 1.143, '5': 0.867, '6': 0.691, R: -3.403 }],
  // Published 2.52 / 1.52 / 1.00; the 34/66 tooth counts give these exactly (reverse 66/34).
  [th350, { '1': 2.515, '2': 1.515, '3': 1.0, R: -1.941 }],
]

describe('published gear ratios', () => {
  for (const [config, ratios] of PUBLISHED) {
    describe(config.name, () => {
      for (const [gear, expected] of Object.entries(ratios)) {
        it(`gear ${gear} = ${expected}`, () => {
          expect(gearRatio(config, gear)).toBeCloseTo(expected, 3)
        })
      }
    })
  }
})

describe('shaft speeds (input = 1)', () => {
  it('4L60-E matches the TRANSMISSION_DATA table', () => {
    const table: Record<string, Record<string, number>> = {
      '1': { Si: 1.0, Rc: 0.0, Sr: -0.75, output: 0.327 },
      '2': { Si: 1.0, Rc: 0.429, Sr: 0.0, output: 0.615 },
      '3': { Si: 1.0, Rc: 1.0, Sr: 1.0, output: 1.0 },
      '4': { Si: 2.333, Rc: 1.0, Sr: 0.0, output: 1.436 },
      R: { Si: -1.333, Rc: 0.0, Sr: 1.0, output: -0.436 },
    }
    for (const [gear, speeds] of Object.entries(table)) {
      const result = solveSpeeds(gm4l60e, gm4l60e.gears[gear])
      for (const [shaft, expected] of Object.entries(speeds)) {
        expect(result.shafts[shaft], `gear ${gear}, shaft ${shaft}`).toBeCloseTo(expected, 3)
      }
    }
  })

  it('8HP70 5th gear matches the TRANSMISSION_DATA table', () => {
    const { shafts } = solveSpeeds(zf8hp70, zf8hp70.gears['5'])
    expect(shafts.S12).toBeCloseTo(2.156, 3)
    expect(shafts.R1).toBeCloseTo(0, 3)
    expect(shafts.C1R4).toBeCloseTo(0.719, 3)
    expect(shafts.R2S3).toBeCloseTo(0.422, 3)
    expect(shafts.R3S4).toBeCloseTo(1.0, 3)
    expect(shafts.C3).toBeCloseTo(0.778, 3)
    expect(shafts.output).toBeCloseTo(0.778, 3)
  })

  it('scales with input speed', () => {
    const { shafts } = solveSpeeds(gm4l60e, gm4l60e.gears['1'], 2000)
    expect(shafts.output).toBeCloseTo(2000 / 3.059, 0)
  })
})

describe('slip across elements', () => {
  it('engaged elements have zero slip', () => {
    const { slip } = solveSpeeds(zf8hp70, zf8hp70.gears['4'])
    for (const id of zf8hp70.gears['4']) expect(slip[id]).toBeCloseTo(0, 9)
  })

  it('8HP70 open elements match the TRANSMISSION_DATA table', () => {
    expect(solveSpeeds(zf8hp70, zf8hp70.gears['1']).slip.D).toBeCloseTo(0.979, 3)
    expect(solveSpeeds(zf8hp70, zf8hp70.gears['4']).slip.C).toBeCloseTo(-0.4, 3)
    expect(solveSpeeds(zf8hp70, zf8hp70.gears.R).slip.E).toBeCloseTo(2.924, 3)
  })

  it('4L60-E one-way clutches would freewheel where the chart says they are not holding', () => {
    // 2nd: reaction carrier turns forwards, so the lo/roller clutch overruns.
    expect(solveSpeeds(gm4l60e, gm4l60e.gears['2']).shafts.Rc).toBeGreaterThan(0)
    // 4th: input sun outruns the input, so the forward sprag overruns.
    expect(solveSpeeds(gm4l60e, gm4l60e.gears['4']).shafts.Si).toBeGreaterThan(1)
  })
})

describe('validation', () => {
  it('reports a gear that does not fully constrain the gearbox', () => {
    expect(solveSpeeds(gm4l60e, []).determined).toBe(false)
  })

  it('throws for an unknown gear', () => {
    expect(() => gearRatio(gm4l60e, '9')).toThrow(/unknown gear/i)
  })

  it('rejects a config with a gearset member on no shaft', () => {
    const broken: TransmissionConfig = {
      ...gm4l60e,
      shafts: { ...gm4l60e.shafts, Sr: [] },
    }
    expect(() => solveSpeeds(broken, broken.gears['1'])).toThrow(/not on any shaft/i)
  })

  it('rejects a gearset whose teeth cannot mesh', () => {
    const broken: TransmissionConfig = {
      ...gm4l60e,
      gearsets: [{ id: 'input', sun: 70, ring: 34 }, gm4l60e.gearsets[1]],
    }
    expect(() => solveSpeeds(broken, broken.gears['1'])).toThrow(/ring must have more teeth/i)
  })
})

describe('ZF 6HP26 (Lepelletier)', () => {
  it('the front set always turns its carrier at 71/108 of input speed for clutches A and B', () => {
    for (const gear of ['1', '2', '3', '4', '5', 'R']) {
      const { shafts } = solveSpeeds(zf6hp26, zf6hp26.gears[gear])
      expect(shafts.S1).toBeCloseTo(0, 9) // the front sun is held by the case
      expect(shafts.C1).toBeCloseTo(71 / 108, 9)
    }
  })

  it('in 3rd both suns turn together, so the Ravigneaux turns as one block', () => {
    const { shafts } = solveSpeeds(zf6hp26, zf6hp26.gears['3'])
    expect(shafts.S2).toBeCloseTo(shafts.S3, 9)
    expect(shafts.C2).toBeCloseTo(shafts.output, 9)
  })

  it('in 6th the front set carries no load, while in 1st it does', () => {
    const sixth = solveTorques(zf6hp26, zf6hp26.gears['6'])
    expect(sixth.determined).toBe(true)
    expect(sixth.gearsetLoad.front).toBeCloseTo(0, 9)
    expect(sixth.outputTorque).toBeCloseTo(0.691, 3)
    const first = solveTorques(zf6hp26, zf6hp26.gears['1'])
    expect(Math.abs(first.gearsetLoad.front)).toBeGreaterThan(0.01)
    expect(first.outputTorque).toBeCloseTo(4.171, 3)
  })

  it('needs no permanent element listed in its gears: the held sun is added by itself', () => {
    for (const engaged of Object.values(zf6hp26.gears)) expect(engaged).toHaveLength(2)
  })
})
