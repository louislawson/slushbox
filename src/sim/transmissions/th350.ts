import type { TransmissionConfig } from '../types'

/**
 * GM Turbo-Hydramatic 350: a Simpson gearset, two identical simple gearsets
 * sharing one sun. The forward clutch drives the front ring; the direct clutch
 * drives the shared sun; the front carrier and rear ring are the output; the
 * rear carrier is held for 1st and Reverse.
 * Source and verification: docs/TRANSMISSION_DATA.md section 6 (ratios from
 * Wikipedia and Diesel Hub, application chart from the TransGo THM 350
 * reference sheet).
 *
 * Simplifications, as for the 4L60-E:
 * - The intermediate clutch and the intermediate sprag act in series (the
 *   clutch holds the sprag's outer race to the case), so they are one element.
 *   In 3rd the chart shows the intermediate clutch still applied but the sprag
 *   overruns, so it is left out of gear 3.
 * - One-way clutches (the sprag, the low roller) are brakes in the gears where
 *   they hold. The intermediate overrun band is a brake.
 */
export const th350: TransmissionConfig = {
  id: 'gm-th350',
  name: 'GM TH350',
  gearsets: [
    { id: 'front', sun: 34, ring: 66 },
    { id: 'rear', sun: 34, ring: 66 },
  ],
  shafts: {
    input: [],
    ringF: ['front.ring'],
    sun: ['front.sun', 'rear.sun'],
    output: ['front.carrier', 'rear.ring'],
    carrierR: ['rear.carrier'],
  },
  input: 'input',
  output: 'output',
  elements: {
    forward: { kind: 'clutch', name: 'Forward clutch', display: 'clutch', shafts: ['ringF', 'input'] },
    direct: { kind: 'clutch', name: 'Direct clutch', display: 'clutch', shafts: ['sun', 'input'] },
    intermediate: { kind: 'brake', name: 'Intermediate clutch + sprag', display: 'oneWay', shaft: 'sun', oneWay: true },
    // Manual 2 only: holds the sun both ways, so 2nd can engine-brake.
    overrunBand: { kind: 'brake', name: 'Intermediate overrun band', display: 'band', shaft: 'sun' },
    lowRev: { kind: 'brake', name: 'Low and reverse clutch', display: 'brake', shaft: 'carrierR' },
    lowRoller: { kind: 'brake', name: 'Low roller clutch', display: 'oneWay', shaft: 'carrierR', oneWay: true },
  },
  gears: {
    '1': ['forward', 'lowRoller'],
    '2': ['forward', 'intermediate'],
    '3': ['forward', 'direct'],
    R: ['direct', 'lowRev'],
  },
}
