import type { TransmissionConfig } from '../types'

/**
 * ZF 6HP26: a Lepelletier gear train. A simple front gearset with its sun held
 * by the case reduces the input speed for clutches A and B; a Ravigneaux set
 * does the rest. The Ravigneaux is modelled as two gearsets sharing one ring
 * and one carrier: a simple half (large sun, long pinions) and a double-pinion
 * half (small sun, short pinions meshing the long ones).
 * Clutch application: ATSG ZF6HP26 Technical Service Information (2008).
 * Tooth counts reproduce all seven published ratios (TRANSMISSION_DATA.md section 5).
 */
export const zf6hp26: TransmissionConfig = {
  id: 'zf-6hp26',
  name: 'ZF 6HP26',
  gearsets: [
    { id: 'front', sun: 37, ring: 71 },
    { id: 'ravLong', sun: 38, ring: 85 },
    { id: 'ravShort', sun: 31, ring: 85, kind: 'doublePinion' },
  ],
  shafts: {
    // The input drives the front ring (through the E clutch drum) and one side of clutch E.
    input: ['front.ring'],
    S1: ['front.sun'],
    // Front carrier: the A and B clutch drums, turning slower than the input.
    C1: ['front.carrier'],
    // Large sun (#2): long pinions. Small sun (#3): short pinions.
    S2: ['ravLong.sun'],
    S3: ['ravShort.sun'],
    // The Ravigneaux's one carrier and one ring.
    C2: ['ravLong.carrier', 'ravShort.carrier'],
    output: ['ravLong.ring', 'ravShort.ring'],
  },
  input: 'input',
  output: 'output',
  elements: {
    sunHold: { kind: 'brake', name: 'Front sun (held by the case)', display: 'brake', shaft: 'S1', permanent: true },
    A: { kind: 'clutch', name: 'Clutch A', display: 'clutch', shafts: ['C1', 'S3'] },
    B: { kind: 'clutch', name: 'Clutch B', display: 'clutch', shafts: ['C1', 'S2'] },
    E: { kind: 'clutch', name: 'Clutch E', display: 'clutch', shafts: ['input', 'C2'] },
    C: { kind: 'brake', name: 'Brake C', display: 'brake', shaft: 'S2' },
    D: { kind: 'brake', name: 'Brake D', display: 'brake', shaft: 'C2' },
  },
  // ATSG application chart: two elements in every gear.
  gears: {
    '1': ['A', 'D'],
    '2': ['A', 'C'],
    '3': ['A', 'B'],
    '4': ['A', 'E'],
    '5': ['B', 'E'],
    '6': ['C', 'E'],
    R: ['B', 'D'],
  },
}
