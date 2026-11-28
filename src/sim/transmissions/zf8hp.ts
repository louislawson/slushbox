import type { TransmissionConfig } from '../types'

/**
 * ZF 8HP: four simple planetary gearsets, five shift elements
 * (brakes A, B; clutches C, D, E). Three elements are engaged in every gear.
 * Source and verification: docs/TRANSMISSION_DATA.md section 1.
 */
function zf8hp(
  id: string,
  name: string,
  teeth: [[number, number], [number, number], [number, number], [number, number]],
): TransmissionConfig {
  return {
    id,
    name,
    gearsets: teeth.map(([sun, ring], i) => ({ id: `GS${i + 1}`, sun, ring })),
    shafts: {
      input: ['GS2.carrier'],
      output: ['GS4.carrier'],
      S12: ['GS1.sun', 'GS2.sun'],
      C1R4: ['GS1.carrier', 'GS4.ring'],
      R2S3: ['GS2.ring', 'GS3.sun'],
      R3S4: ['GS3.ring', 'GS4.sun'],
      R1: ['GS1.ring'],
      C3: ['GS3.carrier'],
    },
    input: 'input',
    output: 'output',
    elements: {
      A: { kind: 'brake', name: 'Brake A', display: 'brake', shaft: 'S12' },
      B: { kind: 'brake', name: 'Brake B', display: 'brake', shaft: 'R1' },
      C: { kind: 'clutch', name: 'Clutch C', display: 'clutch', shafts: ['R3S4', 'input'] },
      D: { kind: 'clutch', name: 'Clutch D', display: 'clutch', shafts: ['C3', 'output'] },
      E: { kind: 'clutch', name: 'Clutch E', display: 'clutch', shafts: ['R2S3', 'R3S4'] },
    },
    gears: {
      '1': ['A', 'B', 'C'],
      '2': ['A', 'B', 'E'],
      '3': ['B', 'C', 'E'],
      '4': ['B', 'D', 'E'],
      '5': ['B', 'C', 'D'],
      '6': ['C', 'D', 'E'],
      '7': ['A', 'C', 'D'],
      '8': ['A', 'D', 'E'],
      R: ['A', 'B', 'D'],
    },
  }
}

/** First-generation 8HP70 (2008 pilot series). */
export const zf8hp70 = zf8hp('zf-8hp70', 'ZF 8HP70', [
  [48, 96],
  [48, 96],
  [69, 111],
  [23, 85],
])

/** First-generation 8HP45 (2010). Same layout, different tooth counts. */
export const zf8hp45 = zf8hp('zf-8hp45', 'ZF 8HP45', [
  [48, 96],
  [48, 96],
  [60, 96],
  [28, 104],
])
