import type { TransmissionConfig } from '../types'

/**
 * GM 4L60-E: two simple planetary gearsets (input, reaction).
 * Source and verification: docs/TRANSMISSION_DATA.md section 2
 * (layout and application chart from the ATSG THM 4L60-E manual).
 *
 * v1 simplifications (shifts are instant, no coasting):
 * - The forward clutch and forward sprag act in series, so they are one element.
 *   In 4th the chart still shows the forward clutch applied, but the sprag
 *   overruns, so it is left out of gear 4.
 * - One-way clutches (lo/roller) are brakes in the gears where the chart says "Holding".
 * - The 2-4 band is a brake.
 */
export const gm4l60e: TransmissionConfig = {
  id: 'gm-4l60e',
  name: 'GM 4L60-E',
  gearsets: [
    { id: 'input', sun: 34, ring: 70 },
    { id: 'reaction', sun: 34, ring: 78 },
  ],
  shafts: {
    input: [],
    Si: ['input.sun'],
    Rc: ['input.ring', 'reaction.carrier'],
    Sr: ['reaction.sun'],
    output: ['input.carrier', 'reaction.ring'],
  },
  input: 'input',
  output: 'output',
  elements: {
    forward: { kind: 'clutch', name: 'Forward clutch + forward sprag', display: 'clutch', shafts: ['Si', 'input'], oneWay: true },
    // Bypasses the forward sprag in 3, 2 and 1 so the sun is driven both ways (engine braking).
    overrun: { kind: 'clutch', name: 'Overrun clutch', display: 'clutch', shafts: ['Si', 'input'] },
    clutch34: { kind: 'clutch', name: '3-4 clutch', display: 'clutch', shafts: ['Rc', 'input'] },
    reverseInput: { kind: 'clutch', name: 'Reverse input clutch', display: 'clutch', shafts: ['Sr', 'input'] },
    band24: { kind: 'brake', name: '2-4 band', display: 'band', shaft: 'Sr' },
    loRoller: { kind: 'brake', name: 'Lo/roller clutch', display: 'oneWay', shaft: 'Rc', oneWay: true },
    loRev: { kind: 'brake', name: 'Lo/reverse clutch', display: 'brake', shaft: 'Rc' },
  },
  gears: {
    '1': ['forward', 'loRoller'],
    '2': ['forward', 'band24'],
    '3': ['forward', 'clutch34'],
    '4': ['clutch34', 'band24'],
    R: ['reverseInput', 'loRev'],
  },
}
